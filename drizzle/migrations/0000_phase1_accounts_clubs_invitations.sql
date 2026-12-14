create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  display_name text not null,
  avatar_id text not null default 'av-fox',
  bio text not null default '',
  preferred_language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,24}$'),
  constraint profiles_display_name_len check (char_length(btrim(display_name)) between 1 and 40),
  constraint profiles_bio_len check (char_length(bio) <= 240),
  constraint profiles_avatar_format check (avatar_id ~ '^[a-z0-9-]{2,40}$'),
  constraint profiles_language check (preferred_language ~ '^[a-z]{2}$')
);
create unique index profiles_username_key on public.profiles (username);
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

create table public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  music_enabled boolean not null default true,
  sound_effects_enabled boolean not null default true,
  music_volume numeric not null default 0.4 check (music_volume between 0 and 1),
  effects_volume numeric not null default 0.7 check (effects_volume between 0 and 1),
  email_notifications boolean not null default true,
  updated_at timestamptz not null default now()
);
create trigger user_preferences_updated_at before update on public.user_preferences for each row execute function public.set_updated_at();

create or replace function public.gen_join_code() returns text
language sql volatile set search_path = public as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '') from generate_series(1, 6)
$$;

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text not null default '',
  emblem text not null default 'dec-wreath',
  gift_type text not null default 'digital',
  budget numeric,
  currency text not null default 'EUR',
  join_deadline timestamptz,
  exchange_date timestamptz,
  timezone text not null default 'UTC',
  join_code text not null default public.gen_join_code(),
  status text not null default 'open',
  identity_settings jsonb not null default '{"senders":"secret","guessing":false}'::jsonb,
  invitation_letter text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clubs_name_len check (char_length(btrim(name)) between 1 and 40),
  constraint clubs_description_len check (char_length(description) <= 300),
  constraint clubs_emblem_format check (emblem ~ '^[a-z0-9-]{2,40}$'),
  constraint clubs_gift_type check (gift_type in ('digital', 'physical')),
  constraint clubs_budget_range check (budget is null or (budget >= 0 and budget <= 100000)),
  constraint clubs_currency check (currency in ('USD', 'EUR', 'GBP', 'SEK', 'NOK', 'DKK', 'CHF', 'CAD', 'AUD', 'JPY')),
  constraint clubs_status check (status in ('open', 'closed', 'matched', 'completed')),
  constraint clubs_timezone_len check (char_length(timezone) between 1 and 64),
  constraint clubs_letter_len check (char_length(invitation_letter) <= 1200),
  constraint clubs_join_code_format check (join_code ~ '^[A-Z0-9]{6}$')
);
create unique index clubs_join_code_key on public.clubs (join_code);
create index clubs_organizer_id_idx on public.clubs (organizer_id);
create trigger clubs_updated_at before update on public.clubs for each row execute function public.set_updated_at();

create table public.club_members (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member',
  membership_status text not null default 'active',
  display_name text not null,
  joined_at timestamptz not null default now(),
  constraint club_members_role check (role in ('organizer', 'member')),
  constraint club_members_status check (membership_status in ('active', 'left', 'removed')),
  constraint club_members_display_name_len check (char_length(btrim(display_name)) between 1 and 40),
  constraint club_members_unique unique (club_id, user_id)
);
create index club_members_user_club_idx on public.club_members (user_id, club_id);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_name text not null,
  recipient_email text,
  personal_message text not null,
  signature text not null,
  stationery_settings jsonb not null default '{}'::jsonb,
  token_hash text not null,
  status text not null default 'pending',
  expires_at timestamptz not null,
  sent_at timestamptz,
  opened_at timestamptz,
  responded_at timestamptz,
  accepted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint invitations_recipient_name_len check (char_length(btrim(recipient_name)) between 1 and 40),
  constraint invitations_email_format check (recipient_email is null or (char_length(recipient_email) <= 254 and recipient_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  constraint invitations_message_len check (char_length(btrim(personal_message)) between 1 and 1200),
  constraint invitations_signature_len check (char_length(btrim(signature)) between 1 and 40),
  constraint invitations_status check (status in ('pending', 'accepted', 'declined', 'revoked')),
  constraint invitations_token_hash_format check (token_hash ~ '^[0-9a-f]{64}$')
);
create unique index invitations_token_hash_key on public.invitations (token_hash);
create index invitations_club_id_idx on public.invitations (club_id, created_at desc);
create index invitations_sender_id_idx on public.invitations (sender_id, created_at desc);
create index invitations_accepted_by_idx on public.invitations (accepted_by);
create unique index invitations_one_pending_per_email on public.invitations (club_id, lower(recipient_email)) where status = 'pending' and recipient_email is not null;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null default '',
  related_entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint notifications_type check (type in ('invitation_received', 'invitation_accepted', 'member_joined', 'club_updated', 'welcome')),
  constraint notifications_title_len check (char_length(title) between 1 and 120),
  constraint notifications_message_len check (char_length(message) <= 400)
);
create index notifications_user_created_idx on public.notifications (user_id, created_at desc);

create table public.email_delivery_logs (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid references public.invitations(id) on delete cascade,
  provider_message_id text,
  delivery_status text not null,
  created_at timestamptz not null default now()
);
create index email_delivery_logs_invitation_idx on public.email_delivery_logs (invitation_id);

-- Helpers
create or replace function public.user_club_ids() returns setof uuid
language sql stable security definer set search_path = public as $$
  select club_id from public.club_members where user_id = auth.uid() and membership_status = 'active'
$$;
revoke execute on function public.user_club_ids() from public, anon;
grant execute on function public.user_club_ids() to authenticated, service_role;

create or replace function public.user_id_by_email(_email text) returns uuid
language sql stable security definer set search_path = public as $$
  select id from auth.users where lower(email) = lower(_email) limit 1
$$;
revoke execute on function public.user_id_by_email(text) from public, anon, authenticated;
grant execute on function public.user_id_by_email(text) to service_role;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare dn text;
begin
  dn := left(btrim(coalesce(
    nullif(new.raw_user_meta_data->>'display_name', ''),
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'name', ''),
    split_part(coalesce(new.email, ''), '@', 1))), 40);
  if dn is null or dn = '' then dn := 'Little Santa'; end if;
  insert into public.profiles (id, username, display_name, avatar_id)
  values (
    new.id,
    'elf_' || substr(replace(new.id::text, '-', ''), 1, 12),
    dn,
    case when new.raw_user_meta_data->>'avatar_id' ~ '^av-[a-z0-9-]{1,30}$' then new.raw_user_meta_data->>'avatar_id' else 'av-fox' end)
  on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Grants
grant select on public.profiles to authenticated;
grant update (username, display_name, avatar_id, bio, preferred_language) on public.profiles to authenticated;
grant all on public.profiles to service_role;

grant select on public.user_preferences to authenticated;
grant update (music_enabled, sound_effects_enabled, music_volume, effects_volume, email_notifications) on public.user_preferences to authenticated;
grant all on public.user_preferences to service_role;

grant select on public.clubs to authenticated;
grant insert (organizer_id, name, description, emblem, gift_type, budget, currency, join_deadline, exchange_date, timezone, identity_settings, invitation_letter) on public.clubs to authenticated;
grant update (name, description, emblem, gift_type, budget, currency, join_deadline, exchange_date, timezone, status, identity_settings, invitation_letter) on public.clubs to authenticated;
grant all on public.clubs to service_role;

grant select on public.club_members to authenticated;
grant all on public.club_members to service_role;

grant select (id, club_id, sender_id, recipient_name, recipient_email, personal_message, signature, stationery_settings, status, expires_at, sent_at, opened_at, responded_at, accepted_by, created_at) on public.invitations to authenticated;
grant all on public.invitations to service_role;

grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant all on public.notifications to service_role;

grant select on public.email_delivery_logs to authenticated;
grant all on public.email_delivery_logs to service_role;

-- Row level security
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.invitations enable row level security;
alter table public.notifications enable row level security;
alter table public.email_delivery_logs enable row level security;

create policy "Members see their clubmates" on public.club_members for select to authenticated
  using (user_id = (select auth.uid()) or club_id in (select public.user_club_ids()));

create policy "Own profile and clubmates" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or id in (select user_id from public.club_members where club_id in (select public.user_club_ids())));
create policy "Edit own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Read own preferences" on public.user_preferences for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Edit own preferences" on public.user_preferences for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "Members see their clubs" on public.clubs for select to authenticated
  using (organizer_id = (select auth.uid()) or id in (select public.user_club_ids()));
create policy "Players create their own clubs" on public.clubs for insert to authenticated
  with check (organizer_id = (select auth.uid()));
create policy "Organizers edit before matching" on public.clubs for update to authenticated
  using (organizer_id = (select auth.uid()) and status in ('open', 'closed'))
  with check (organizer_id = (select auth.uid()) and status in ('open', 'closed'));

create policy "Senders see their invitations" on public.invitations for select to authenticated
  using (sender_id = (select auth.uid()));

create policy "Read own notifications" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Mark own notifications read" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "Senders see delivery logs" on public.email_delivery_logs for select to authenticated
  using (invitation_id in (select id from public.invitations where sender_id = (select auth.uid())));