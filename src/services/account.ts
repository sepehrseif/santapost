/** Defines browser queries for account, club and notification data. */
/**
 * Reads for the signed-in player. Everything here runs in the browser under row-level
 * security, so a query can only ever return what this player is allowed to see.
 * Writes that need checks go through the server functions in src/lib/*.functions.ts.
 */
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

function must<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export const profileQuery = (userId: string) =>
  queryOptions({
    queryKey: ["profile", userId],
    queryFn: async () => must(await supabase.from("profiles").select("id, username, display_name, avatar_id, bio, preferred_language, created_at").eq("id", userId).maybeSingle()),
  });

export const preferencesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["preferences", userId],
    queryFn: async () => must(await supabase.from("user_preferences").select("music_enabled, sound_effects_enabled, music_volume, effects_volume, email_notifications").eq("user_id", userId).maybeSingle()),
  });

export const myClubsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["clubs", userId],
    queryFn: async () => must(await supabase.from("clubs").select("id, name, emblem, status, join_code, organizer_id, gift_type, exchange_date, timezone, club_members(user_id, membership_status)").order("created_at", { ascending: false })),
  });

export const clubQuery = (clubId: string) =>
  queryOptions({
    queryKey: ["club", clubId],
    queryFn: async () =>
      must(await supabase.from("clubs").select("*, club_members(id, user_id, role, membership_status, display_name, joined_at, profiles(avatar_id, username))").eq("id", clubId).maybeSingle()),
  });

export const invitationsQuery = (clubId: string) =>
  queryOptions({
    queryKey: ["invitations", clubId],
    queryFn: async () => must(await supabase.from("invitations").select("id, recipient_name, recipient_email, status, expires_at, opened_at, responded_at, created_at").eq("club_id", clubId).order("created_at", { ascending: false })),
  });

export const notificationsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["notifications", userId],
    queryFn: async () => must(await supabase.from("notifications").select("id, type, title, message, related_entity_id, read_at, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(40)),
    refetchInterval: 60_000,
  });

export async function markNotificationsRead(userId: string) {
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
}
