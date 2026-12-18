-- HISTORICAL PROPOSAL ONLY. Applied by Lovable as managed migration 0003.
-- Do not run this file again; use the managed migration as the source of truth.
-- Additive tables: no existing player data or gift records are changed.
create table public.player_wallets (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 coins integer not null default 100 check(coins>=0), granted_at timestamptz not null default now()
);
create table public.market_purchases (
 user_id uuid not null references public.profiles(id) on delete cascade,
 item_id text not null check(item_id in ('st-postmark','st-mystery')),
 cost integer not null check(cost=40), created_at timestamptz not null default now(), primary key(user_id,item_id)
);
create table public.gift_friendships (
 id uuid primary key default gen_random_uuid(),
 a uuid not null references public.profiles(id) on delete cascade,
 b uuid not null references public.profiles(id) on delete cascade,
 gift_id uuid not null references public.account_gifts(id) on delete cascade,
 requester uuid not null references public.profiles(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','accepted')),
 blocked_a boolean not null default false, blocked_b boolean not null default false,
 read_a timestamptz, read_b timestamptz, created_at timestamptz not null default now(),
 check(a<b), check(requester in(a,b)), unique(a,b)
);
create index gift_friendships_b_idx on public.gift_friendships(b);
create index gift_friendships_gift_idx on public.gift_friendships(gift_id);
create index gift_friendships_requester_idx on public.gift_friendships(requester);
create table public.gift_messages (
 id uuid primary key, friendship_id uuid not null references public.gift_friendships(id) on delete cascade,
 sender_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check(char_length(btrim(body)) between 1 and 1000), created_at timestamptz not null default now()
);
create index gift_messages_thread_idx on public.gift_messages(friendship_id,created_at);
create index gift_messages_sender_idx on public.gift_messages(sender_id,created_at);
create table public.gift_reports (
 id uuid primary key default gen_random_uuid(), reporter uuid not null references public.profiles(id) on delete cascade,
 friendship_id uuid not null references public.gift_friendships(id) on delete cascade,
 reason text not null check(char_length(btrim(reason)) between 1 and 500), created_at timestamptz not null default now(), unique(reporter,friendship_id)
);
create index gift_reports_thread_idx on public.gift_reports(friendship_id);
create table public.gift_email_outbox (
 gift_id uuid primary key references public.account_gifts(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','sending','submitted','failed','disabled')),
 attempts integer not null default 0 check(attempts between 0 and 5), attempted_at timestamptz
);
alter table public.player_wallets enable row level security;
alter table public.market_purchases enable row level security;
alter table public.gift_friendships enable row level security;
alter table public.gift_messages enable row level security;
alter table public.gift_reports enable row level security;
alter table public.gift_email_outbox enable row level security;
revoke all on public.player_wallets,public.market_purchases,public.gift_friendships,public.gift_messages,public.gift_reports,public.gift_email_outbox from public,anon,authenticated;
grant all on public.player_wallets,public.market_purchases,public.gift_friendships,public.gift_messages,public.gift_reports,public.gift_email_outbox to service_role;
-- All reads/writes go through checked, authenticated server functions. No browser grants.
create function public.purchase_postage(p_actor uuid,p_item text default null) returns integer
language plpgsql security definer set search_path='' as $$
declare balance integer;
begin
 if not exists(select 1 from auth.users where id=p_actor and email_confirmed_at is not null) then raise exception 'verified'; end if;
 insert into public.player_wallets(user_id) values(p_actor) on conflict do nothing;
 select coins into balance from public.player_wallets where user_id=p_actor for update;
 if p_item is null then return balance; end if;
 if p_item not in ('st-postmark','st-mystery') then raise exception 'unavailable'; end if;
 if exists(select 1 from public.market_purchases where user_id=p_actor and item_id=p_item) then return balance; end if;
 if balance<40 then raise exception 'insufficient'; end if;
 insert into public.market_purchases(user_id,item_id,cost) values(p_actor,p_item,40);
 update public.player_wallets set coins=coins-40 where user_id=p_actor returning coins into balance;
 return balance;
end $$;
create function public.gift_chat_action(p_actor uuid,p_action text,p_gift uuid default null,p_thread uuid default null,p_message uuid default null,p_body text default '') returns uuid
language plpgsql security definer set search_path='' as $$
declare g public.account_gifts%rowtype; f public.gift_friendships%rowtype; other uuid; result uuid;
begin
 if not exists(select 1 from auth.users where id=p_actor and email_confirmed_at is not null) then raise exception 'verified'; end if;
 if p_action='request' then
  select * into g from public.account_gifts where id=p_gift and p_actor in(sender_id,recipient_id) and opened_at is not null;
  if not found then raise exception 'forbidden'; end if;
  -- Secret senders initiate consent themselves; recipients cannot reveal their identity.
  if g.reveal_sender='secret' and p_actor=g.recipient_id then raise exception 'anonymous'; end if;
  insert into public.gift_friendships(a,b,gift_id,requester) values(least(g.sender_id,g.recipient_id),greatest(g.sender_id,g.recipient_id),g.id,p_actor) on conflict(a,b) do nothing;
  select * into f from public.gift_friendships where a=least(g.sender_id,g.recipient_id) and b=greatest(g.sender_id,g.recipient_id) for update;
 else
  select * into f from public.gift_friendships where id=p_thread and p_actor in(a,b) for update;
 end if;
 if f.id is null then raise exception 'forbidden'; end if;
 other:=case when p_actor=f.a then f.b else f.a end;
 if p_action='block' then
  update public.gift_friendships set blocked_a=case when p_actor=a then true else blocked_a end, blocked_b=case when p_actor=b then true else blocked_b end where id=f.id;
  return f.id;
 end if;
 if f.blocked_a or f.blocked_b then raise exception 'blocked'; end if;
 if p_action='accept' then
  if f.requester=p_actor then raise exception 'forbidden'; end if;
  update public.gift_friendships set status='accepted' where id=f.id;
 elsif p_action='send' then
  if f.status<>'accepted' or p_message is null or char_length(btrim(p_body)) not between 1 and 1000 then raise exception 'forbidden'; end if;
  if exists(select 1 from public.gift_messages where id=p_message and friendship_id=f.id and sender_id=p_actor) then return f.id; end if;
  if (select count(*) from public.gift_messages where sender_id=p_actor and created_at>now()-interval '1 minute')>=15 then raise exception 'limit'; end if;
  insert into public.gift_messages(id,friendship_id,sender_id,body) values(p_message,f.id,p_actor,btrim(p_body));
 elsif p_action='read' then
  update public.gift_friendships set read_a=case when p_actor=a then now() else read_a end, read_b=case when p_actor=b then now() else read_b end where id=f.id;
 elsif p_action='report' then
  insert into public.gift_reports(reporter,friendship_id,reason) values(p_actor,f.id,p_body) on conflict(reporter,friendship_id) do nothing;
 elsif p_action<>'request' then raise exception 'forbidden';
 end if;
 return f.id;
end $$;
create function public.claim_gift_email(p_actor uuid,p_gift uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare claimed uuid;
begin
 if not exists(select 1 from public.account_gifts where id=p_gift and sender_id=p_actor) then raise exception 'forbidden'; end if;
 insert into public.gift_email_outbox(gift_id) values(p_gift) on conflict do nothing;
 update public.gift_email_outbox set status='sending',attempts=attempts+1,attempted_at=now()
 where gift_id=p_gift and attempts<5 and (status in ('pending','failed','disabled') or (status='sending' and attempted_at<now()-interval '2 minutes'))
 -- Provider idempotency lasts 24 hours; never retry an old delivery beyond that window.
 and exists(select 1 from public.account_gifts where id=p_gift and created_at>now()-interval '23 hours') returning gift_id into claimed;
 return claimed is not null;
end $$;
revoke all on function public.purchase_postage(uuid,text),public.gift_chat_action(uuid,text,uuid,uuid,uuid,text),public.claim_gift_email(uuid,uuid) from public,anon,authenticated;
grant execute on function public.purchase_postage(uuid,text),public.gift_chat_action(uuid,text,uuid,uuid,uuid,text),public.claim_gift_email(uuid,uuid) to service_role;
