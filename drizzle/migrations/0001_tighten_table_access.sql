create schema if not exists private;
grant usage on schema private to authenticated, service_role;

create or replace function private.user_club_ids() returns setof uuid
language sql stable security definer set search_path = public as $$
  select club_id from public.club_members where user_id = auth.uid() and membership_status = 'active'
$$;
revoke execute on function private.user_club_ids() from public, anon;
grant execute on function private.user_club_ids() to authenticated, service_role;

drop policy "Members see their clubmates" on public.club_members;
drop policy "Own profile and clubmates" on public.profiles;
drop policy "Members see their clubs" on public.clubs;
create policy "Members see their clubmates" on public.club_members for select to authenticated
  using (user_id = (select auth.uid()) or club_id in (select private.user_club_ids()));
create policy "Own profile and clubmates" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or id in (select user_id from public.club_members where club_id in (select private.user_club_ids())));
create policy "Members see their clubs" on public.clubs for select to authenticated
  using (organizer_id = (select auth.uid()) or id in (select private.user_club_ids()));
drop function public.user_club_ids();

revoke all on public.profiles, public.user_preferences, public.clubs, public.club_members, public.invitations, public.notifications, public.email_delivery_logs from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (username, display_name, avatar_id, bio, preferred_language) on public.profiles to authenticated;
grant select on public.user_preferences to authenticated;
grant update (music_enabled, sound_effects_enabled, music_volume, effects_volume, email_notifications) on public.user_preferences to authenticated;
grant select on public.clubs to authenticated;
grant insert (organizer_id, name, description, emblem, gift_type, budget, currency, join_deadline, exchange_date, timezone, identity_settings, invitation_letter) on public.clubs to authenticated;
grant update (name, description, emblem, gift_type, budget, currency, join_deadline, exchange_date, timezone, status, identity_settings, invitation_letter) on public.clubs to authenticated;
grant select on public.club_members to authenticated;
grant select (id, club_id, sender_id, recipient_name, recipient_email, personal_message, signature, stationery_settings, status, expires_at, sent_at, opened_at, responded_at, accepted_by, created_at) on public.invitations to authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant select on public.email_delivery_logs to authenticated;