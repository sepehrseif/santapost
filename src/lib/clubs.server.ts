/** Shares server helpers for club access and membership checks. */
/**
 * Server-only helpers for clubs and invitations. These use the privileged client, so every
 * caller must have checked who is asking before calling in.
 */
import { getRequestHeader } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { AUTH_COPY, NOTICES } from "@/content/club";
import { MAX_MEMBERS, canJoin, publicProfileName } from "./club-rules";
import { hashToken, isUuid } from "./invite-token";

export type Fail = { ok: false; code: string };
export const fail = (code: string): Fail => ({ ok: false, code });

export interface Account {
  id: string;
  email: string | null;
  confirmed: boolean;
}
export async function accountOf(userId: string): Promise<Account | null> {
  const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null, confirmed: !!data.user.email_confirmed_at };
}
/** The signed-in caller of a public server function, or null for a visitor. */
export async function optionalAccount(): Promise<Account | null> {
  const header = getRequestHeader("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const { data, error } = await supabaseAdmin.auth.getUser(header.slice(7));
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null, confirmed: !!data.user.email_confirmed_at };
}

type NoticeType = "invitation_received" | "invitation_accepted" | "member_joined" | "club_updated" | "welcome";
export async function notify(rows: { user_id: string; type: NoticeType; title: string; message: string; related_entity_id: string }[]) {
  if (!rows.length) return;
  const { error } = await supabaseAdmin.from("notifications").insert(rows.map((r) => ({ ...r, title: r.title.slice(0, 120), message: r.message.slice(0, 400) })));
  if (error) console.error("notify failed", error.message);
}

export async function clubById(id: string) {
  const { data } = await supabaseAdmin.from("clubs").select("id, name, organizer_id, status, join_deadline, exchange_date, gift_type, budget, currency, timezone, emblem").eq("id", id).maybeSingle();
  return data;
}

/**
 * Finds an invitation by its secret link. A signed-in player whose verified email is the one the
 * letter was addressed to may also open it by its id (that is how the in-app notification links to it).
 */
export async function findInvitation(token: string, viewer: Account | null) {
  const hash = await hashToken(token);
  const { data } = await supabaseAdmin.from("invitations").select("*").eq("token_hash", hash).maybeSingle();
  if (data) return data;
  if (!isUuid(token) || !viewer?.confirmed || !viewer.email) return null;
  const { data: mine } = await supabaseAdmin.from("invitations").select("*").eq("id", token).maybeSingle();
  if (!mine?.recipient_email || mine.recipient_email.toLowerCase() !== viewer.email.toLowerCase()) return null;
  return mine;
}

/** Remove an email-derived default before club membership makes a profile readable to friends. */
export async function ensurePublicProfileName(userId: string, clubName?: string): Promise<{ ok: true; name: string } | Fail> {
  const [account, profile] = await Promise.all([
    accountOf(userId),
    supabaseAdmin.from("profiles").select("display_name").eq("id", userId).maybeSingle(),
  ]);
  if (!account || profile.error || !profile.data) return fail("error");
  const oldName = profile.data.display_name;
  const name = publicProfileName(oldName, account.email, AUTH_COPY.publicName);
  if (name !== oldName) {
    const members = await supabaseAdmin.from("club_members").update({ display_name: name }).eq("user_id", userId).eq("display_name", oldName);
    if (members.error) return fail("error");
    const updated = await supabaseAdmin.from("profiles").update({ display_name: name }).eq("id", userId).eq("display_name", oldName).select("id").maybeSingle();
    if (updated.error || !updated.data) return fail("error");
  }
  return { ok: true, name: clubName === undefined ? name : publicProfileName(clubName, account.email, AUTH_COPY.publicName) };
}

/** Adds a player to a club, or tells why not. Never creates a second membership. */
export async function addMember(club: { id: string; status: string; join_deadline: string | null }, userId: string): Promise<{ ok: true; already: boolean } | Fail> {
  const publicName = await ensurePublicProfileName(userId);
  if (!publicName.ok) return publicName;
  const { data: existing } = await supabaseAdmin.from("club_members").select("id, membership_status").eq("club_id", club.id).eq("user_id", userId).maybeSingle();
  if (existing?.membership_status === "active") return { ok: true, already: true };
  if (existing?.membership_status === "removed") return fail("removed");
  const open = canJoin(club, new Date());
  if (open !== "ok") return fail(open);
  const { count } = await supabaseAdmin.from("club_members").select("id", { count: "exact", head: true }).eq("club_id", club.id).eq("membership_status", "active");
  if ((count ?? 0) >= MAX_MEMBERS) return fail("full");
  if (existing) {
    const { error } = await supabaseAdmin.from("club_members").update({ membership_status: "active", joined_at: new Date().toISOString() }).eq("id", existing.id);
    return error ? fail("error") : { ok: true, already: false };
  }
  const { error } = await supabaseAdmin.from("club_members").insert({ club_id: club.id, user_id: userId, role: "member", display_name: publicName.name });
  // 23505: a second request won the race; the membership exists, which is what was asked for.
  if (error && error.code !== "23505") return fail("error");
  return { ok: true, already: !!error };
}

export async function memberName(clubId: string, userId: string): Promise<string> {
  const { data } = await supabaseAdmin.from("club_members").select("display_name").eq("club_id", clubId).eq("user_id", userId).maybeSingle();
  return data?.display_name ?? "A friend";
}

export async function userIdByEmail(email: string): Promise<string | null> {
  const { data } = await supabaseAdmin.rpc("user_id_by_email", { _email: email });
  return data ?? null;
}

export { NOTICES, supabaseAdmin };
