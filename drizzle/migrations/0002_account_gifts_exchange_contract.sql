-- Additive contract for connecting the approved designs to accounts.
-- Existing account, invitation, local demo and design data remain intact.
alter table public.profiles add column avatar_look jsonb;
alter table public.profiles add constraint profiles_avatar_look_object check (avatar_look is null or (jsonb_typeof(avatar_look) = 'object' and octet_length(avatar_look::text) <= 8192));
grant update (avatar_look) on public.profiles to authenticated;

create table public.account_collections (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 1000000),
  version bigint not null default 1 check (version > 0), updated_at timestamptz not null default now()
);
create table public.player_tastes (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  answers jsonb not null default '{}' check (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 8192),
  public_hints text[] not null default '{}' check (cardinality(public_hints) <= 5), updated_at timestamptz not null default now()
);
create table public.worldwide_entries (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  alias text not null check (char_length(btrim(alias)) between 2 and 32), available boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.exchange_assignments (
  id uuid primary key default gen_random_uuid(), round_id uuid not null,
  club_id uuid references public.clubs(id) on delete cascade,
  giver_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','sent','cancelled')),
  by_santa boolean not null default false, created_at timestamptz not null default now(), expires_at timestamptz,
  check (giver_id <> recipient_id), unique (round_id,giver_id), unique(round_id,recipient_id)
);
create index exchange_giver_status_idx on public.exchange_assignments(giver_id,status);
create index exchange_recipient_status_idx on public.exchange_assignments(recipient_id,status);
create index exchange_club_idx on public.exchange_assignments(club_id,created_at);
create unique index exchange_one_pending_worldwide on public.exchange_assignments(giver_id) where club_id is null and status='pending';
create table public.account_gifts (
  id uuid primary key default gen_random_uuid(), assignment_id uuid not null unique references public.exchange_assignments(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=8192),
  sender_name text not null check(char_length(sender_name) between 1 and 40), sender_look jsonb,
  reveal_sender text not null default 'secret' check(reveal_sender in ('secret','reveal_after','open')),
  created_at timestamptz not null default now(), opened_at timestamptz,
  reactions text[] not null default '{}' check(cardinality(reactions)<=4), thank_you text check(char_length(thank_you)<=200),
  check(sender_id<>recipient_id)
);
create index account_gifts_sender_idx on public.account_gifts(sender_id,created_at);
create index account_gifts_recipient_idx on public.account_gifts(recipient_id,created_at);
create table public.ai_suggestions (
  assignment_id uuid primary key references public.exchange_assignments(id) on delete cascade,
  giver_id uuid not null references public.profiles(id) on delete cascade,
  taste_updated_at timestamptz, ideas jsonb not null check(jsonb_typeof(ideas)='array' and octet_length(ideas::text)<=8192),
  created_at timestamptz not null default now()
);
-- Review addition: the only foreign key in the contract without an index.
create index ai_suggestions_giver_idx on public.ai_suggestions(giver_id);
create table public.ai_request_budget (
  user_id uuid not null references public.profiles(id) on delete cascade, day date not null, requests integer not null check(requests between 1 and 10), primary key(user_id,day)
);

-- Explicit grants and owner-only policies. Private exchange tables have no client-readable policies.
alter table public.account_collections enable row level security;
alter table public.player_tastes enable row level security;
alter table public.worldwide_entries enable row level security;
alter table public.exchange_assignments enable row level security;
alter table public.account_gifts enable row level security;
alter table public.ai_suggestions enable row level security;
alter table public.ai_request_budget enable row level security;
revoke all on public.account_collections,public.player_tastes,public.worldwide_entries,public.exchange_assignments,public.account_gifts,public.ai_suggestions,public.ai_request_budget from public,anon,authenticated;
grant all on public.account_collections,public.player_tastes,public.worldwide_entries,public.exchange_assignments,public.account_gifts,public.ai_suggestions,public.ai_request_budget to service_role;
grant select(user_id,state,version,updated_at),insert(user_id,state,version,updated_at),update(state,version,updated_at) on public.account_collections to authenticated;
create policy "Own collection reads" on public.account_collections for select to authenticated using(user_id=(select auth.uid()));
create policy "Own collection inserts" on public.account_collections for insert to authenticated with check(user_id=(select auth.uid()));
create policy "Own collection updates" on public.account_collections for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
grant select(user_id,answers,public_hints,updated_at) on public.player_tastes to authenticated;
create policy "Own private taste reads" on public.player_tastes for select to authenticated using(user_id=(select auth.uid()));
alter table public.notifications drop constraint notifications_type;
alter table public.notifications add constraint notifications_type check(type in ('invitation_received','invitation_accepted','member_joined','club_updated','welcome','gift_received','gift_opened','gift_reaction','gift_thanks'));

-- Serialize membership changes with drawing names: an in-flight join cannot slip into a drawn round.
create or replace function private.guard_drawn_membership() returns trigger language plpgsql security definer set search_path='' as $$
declare st text;
begin
  select status into st from public.clubs where id=NEW.club_id for update;
  if st in ('matched','completed') and (TG_OP='INSERT' or NEW.membership_status is distinct from OLD.membership_status or NEW.user_id is distinct from OLD.user_id or NEW.role is distinct from OLD.role) then
    raise exception 'forbidden: names already drawn';
  end if;
  return NEW;
end $$;
revoke all on function private.guard_drawn_membership() from public,anon,authenticated;
create trigger guard_drawn_membership before insert or update on public.club_members for each row execute function private.guard_drawn_membership();

create or replace function public.start_club_round(p_actor uuid,p_club uuid,p_pairs jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare c public.clubs%rowtype; r uuid; n integer;
begin
  select * into c from public.clubs where id=p_club for update;
  if not found or c.organizer_id<>p_actor then raise exception 'forbidden'; end if;
  if c.status in ('matched','completed') then select round_id into r from public.exchange_assignments where club_id=p_club limit 1; return r; end if;
  if c.status not in ('open','closed') then raise exception 'forbidden'; end if;
  select count(*) into n from public.club_members where club_id=p_club and membership_status='active';
  if n<2 or jsonb_typeof(p_pairs)<>'object' or (select count(*) from jsonb_object_keys(p_pairs))<>n then raise exception 'invalid members'; end if;
  if (select count(distinct value) from jsonb_each_text(p_pairs))<>n then raise exception 'invalid ring'; end if;
  if exists(select 1 from jsonb_each_text(p_pairs) p where p.key=p.value or not exists(select 1 from public.club_members m where m.club_id=p_club and m.membership_status='active' and m.user_id=p.key::uuid) or not exists(select 1 from public.club_members m where m.club_id=p_club and m.membership_status='active' and m.user_id=p.value::uuid)) then raise exception 'invalid ring'; end if;
  if n>=3 and exists(select 1 from jsonb_each_text(p_pairs) p where p_pairs->>p.value=p.key) then raise exception 'invalid reciprocal pair'; end if;
  r:=gen_random_uuid();
  insert into public.exchange_assignments(round_id,club_id,giver_id,recipient_id) select r,p_club,key::uuid,value::uuid from jsonb_each_text(p_pairs);
  update public.clubs set status='matched',updated_at=now() where id=p_club;
  insert into public.notifications(user_id,type,title,message,related_entity_id)
    select user_id,'club_updated','The names have been drawn','Your own secret recipient is waiting at the club desk.',p_club from public.club_members where club_id=p_club and membership_status='active';
  return r;
end $$;

create or replace function public.choose_worldwide_recipient(p_actor uuid,p_recipient uuid,p_santa boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare r uuid; n integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('choose:'||p_actor::text,0));
  if p_actor=p_recipient then raise exception 'forbidden'; end if;
  perform user_id from public.worldwide_entries where user_id in (p_actor,p_recipient) order by user_id for update;
  select count(*) into n from public.worldwide_entries where user_id in (p_actor,p_recipient) and available;
  if n<>2 then raise exception 'unavailable'; end if;
  if exists(select 1 from auth.users where id in (p_actor,p_recipient) and email_confirmed_at is null) then raise exception 'forbidden: verify email'; end if;
  select id into r from public.exchange_assignments where giver_id=p_actor and recipient_id=p_recipient and club_id is null and status='pending' and expires_at>now() limit 1;
  if r is not null then return r; end if;
  if (select count(*) from public.exchange_assignments where recipient_id=p_recipient and status='pending' and (expires_at is null or expires_at>now()))>=10 then raise exception 'unavailable'; end if;
  update public.exchange_assignments set status='cancelled' where giver_id=p_actor and club_id is null and status='pending';
  r:=gen_random_uuid();
  insert into public.exchange_assignments(id,round_id,giver_id,recipient_id,by_santa,expires_at) values(r,gen_random_uuid(),p_actor,p_recipient,p_santa,now()+interval '48 hours');
  return r;
end $$;

create or replace function public.send_account_gift(p_actor uuid,p_assignment uuid,p_payload jsonb,p_sender_name text,p_sender_look jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare a public.exchange_assignments%rowtype; g uuid; reveal text;
begin
  perform pg_advisory_xact_lock(hashtextextended('send:'||p_actor::text,0));
  select * into a from public.exchange_assignments where id=p_assignment for update;
  if not found or a.giver_id<>p_actor then raise exception 'forbidden'; end if;
  if a.status='sent' then select id into g from public.account_gifts where assignment_id=a.id; return g; end if;
  if a.status<>'pending' then raise exception 'unavailable'; end if;
  if a.expires_at is not null and a.expires_at<=now() then raise exception 'expired'; end if;
  if (select count(*) from public.account_gifts where sender_id=p_actor and created_at>=date_trunc('day',now()))>=10 then raise exception 'limit'; end if;
  if a.club_id is null then
    if not exists(select 1 from public.worldwide_entries where user_id=a.recipient_id and available) then raise exception 'unavailable'; end if;
    reveal:='reveal_after';
  else
    if (select count(*) from public.club_members where club_id=a.club_id and user_id in(a.giver_id,a.recipient_id) and membership_status='active')<>2 then raise exception 'unavailable'; end if;
    select coalesce(identity_settings->>'senders','secret') into reveal from public.clubs where id=a.club_id and status='matched';
    if reveal is null then raise exception 'unavailable'; end if;
  end if;
  if not coalesce(jsonb_typeof(p_payload)='object' and p_payload ?& array['message','card','paper','ribbon','bow','tag','seal','sprig']
    and char_length(btrim(p_payload->>'message')) between 1 and 300
    and p_payload->>'card' in ('folded','airmail','postcard')
    and p_payload->>'paper' in ('kraft','gingham','fairisle','holly','music','snowflake','starry','candy','pastel')
    and p_payload->>'ribbon' in ('satin','twine','string','velvet','gold')
    and p_payload->>'bow' in ('classic','knot','rosette','double')
    and p_payload->>'tag' in ('luggage','round','star')
    and p_payload->>'seal' in ('red','pine','gold','blue')
    and p_payload->>'sprig' in ('none','holly','pinecone','candycane','orange'),false) then raise exception 'invalid parcel'; end if;
  insert into public.account_gifts(assignment_id,sender_id,recipient_id,payload,sender_name,sender_look,reveal_sender)
    values(a.id,p_actor,a.recipient_id,p_payload,left(p_sender_name,40),p_sender_look,reveal) returning id into g;
  update public.exchange_assignments set status='sent' where id=a.id;
  insert into public.notifications(user_id,type,title,message,related_entity_id) values(a.recipient_id,'gift_received','A little Christmas magic has arrived','A real present is waiting under your tree. Open it whenever you are ready.',g);
  return g;
end $$;

create or replace function public.act_on_account_gift(p_actor uuid,p_gift uuid,p_action text,p_value text) returns uuid
language plpgsql security definer set search_path='' as $$
declare g public.account_gifts%rowtype; added boolean;
begin
  select * into g from public.account_gifts where id=p_gift for update;
  if not found or g.recipient_id<>p_actor then raise exception 'forbidden'; end if;
  if p_action='open' then
    if g.opened_at is null then
      update public.account_gifts set opened_at=now() where id=g.id;
      insert into public.notifications(user_id,type,title,message,related_entity_id) values(g.sender_id,'gift_opened','Your present has been unwrapped','A little Christmas magic reached its tree.',g.id);
    end if;
  elsif p_action='react' then
    if g.opened_at is null or p_value not in ('Made me smile','Laughed out loud','Keeping this forever','Delightfully strange') then raise exception 'forbidden'; end if;
    added:=not(p_value=any(g.reactions));
    update public.account_gifts set reactions=case when added then array_append(reactions,p_value) else array_remove(reactions,p_value) end where id=g.id;
    if added then insert into public.notifications(user_id,type,title,message,related_entity_id) values(g.sender_id,'gift_reaction','Your present made a little magic',p_value,g.id); end if;
  elsif p_action='thank' then
    if g.opened_at is null or char_length(btrim(p_value)) not between 1 and 200 then raise exception 'forbidden'; end if;
    if p_value is distinct from g.thank_you then
      update public.account_gifts set thank_you=p_value where id=g.id;
      insert into public.notifications(user_id,type,title,message,related_entity_id) values(g.sender_id,'gift_thanks','A thank-you letter for you',p_value,g.id);
    end if;
  else raise exception 'forbidden'; end if;
  return g.id;
end $$;

create or replace function public.claim_ai_request(p_actor uuid,p_assignment uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare n integer;
begin
  if not exists(select 1 from public.exchange_assignments where id=p_assignment and giver_id=p_actor and status='pending' and (expires_at is null or expires_at>now())) then raise exception 'forbidden'; end if;
  insert into public.ai_request_budget(user_id,day,requests) values(p_actor,(now() at time zone 'UTC')::date,1)
    on conflict(user_id,day) do update set requests=public.ai_request_budget.requests+1 where public.ai_request_budget.requests<10 returning requests into n;
  return n is not null;
end $$;

revoke all on function public.start_club_round(uuid,uuid,jsonb), public.choose_worldwide_recipient(uuid,uuid,boolean), public.send_account_gift(uuid,uuid,jsonb,text,jsonb), public.act_on_account_gift(uuid,uuid,text,text), public.claim_ai_request(uuid,uuid) from public,anon,authenticated;
grant execute on function public.start_club_round(uuid,uuid,jsonb), public.choose_worldwide_recipient(uuid,uuid,boolean), public.send_account_gift(uuid,uuid,jsonb,text,jsonb), public.act_on_account_gift(uuid,uuid,text,text), public.claim_ai_request(uuid,uuid) to service_role;