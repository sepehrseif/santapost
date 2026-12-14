/** Checks and performs invitation changes on the server. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { INVITE_TTL_DAYS, MAX_PENDING_INVITES, emailMatches, inviteState, maskEmail } from "./club-rules";
import { inviteInput, tokenInput } from "./club-schemas";
import { NOTICES, accountOf, addMember, clubById, fail, findInvitation, memberName, notify, optionalAccount, supabaseAdmin, userIdByEmail } from "./clubs.server";
import { hashToken, newToken } from "./invite-token";

const expiry = () => new Date(Date.now() + INVITE_TTL_DAYS * 86_400_000).toISOString();

/** Organizer writes a personal letter. The secret link is returned once and stored only as a hash. */
export const createInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => inviteInput.parse(d))
  .handler(async ({ data, context }) => {
    const club = await clubById(data.clubId);
    if (!club || club.organizer_id !== context.userId) return fail("organizer");
    if (club.status !== "open") return fail("closed");
    const { count } = await supabaseAdmin.from("invitations").select("id", { count: "exact", head: true }).eq("club_id", club.id).eq("status", "pending");
    if ((count ?? 0) >= MAX_PENDING_INVITES) return fail("too-many");

    let existingUser: string | null = null;
    if (data.recipientEmail) {
      existingUser = await userIdByEmail(data.recipientEmail);
      if (existingUser === context.userId) return fail("self");
      if (existingUser) {
        const { data: member } = await supabaseAdmin.from("club_members").select("id").eq("club_id", club.id).eq("user_id", existingUser).eq("membership_status", "active").maybeSingle();
        if (member) return fail("member");
      }
    }
    const token = newToken();
    const { data: row, error } = await supabaseAdmin
      .from("invitations")
      .insert({
        club_id: club.id, sender_id: context.userId, recipient_name: data.recipientName, recipient_email: data.recipientEmail,
        personal_message: data.message, signature: data.signature, stationery_settings: data.stationery, token_hash: await hashToken(token), expires_at: expiry(),
      })
      .select("id")
      .single();
    if (error || !row) {
      if (error?.code === "23505") return fail("duplicate");
      console.error("createInvitation", error?.message);
      return fail("error");
    }
    if (existingUser) await notify([{ user_id: existingUser, type: "invitation_received", ...NOTICES.invited(data.signature, club.name), related_entity_id: row.id }]);
    return { ok: true as const, id: row.id, token };
  });

/** A fresh link for a letter still waiting; the old link stops working. */
export const refreshInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const token = newToken();
    const { data: row, error } = await supabaseAdmin.from("invitations").update({ token_hash: await hashToken(token), expires_at: expiry() }).eq("id", data.id).eq("sender_id", context.userId).eq("status", "pending").select("id").maybeSingle();
    if (error) return fail("error");
    return row ? { ok: true as const, token } : fail("accepted");
  });

export const revokeInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await supabaseAdmin.from("invitations").update({ status: "revoked", responded_at: new Date().toISOString() }).eq("id", data.id).eq("sender_id", context.userId).eq("status", "pending").select("id").maybeSingle();
    if (error) return fail("error");
    return row ? { ok: true as const } : fail("accepted");
  });

/** Public: anyone holding the link may read the letter. Reading never answers it. */
export const viewInvitation = createServerFn({ method: "POST" })
  .inputValidator((d) => tokenInput.parse(d))
  .handler(async ({ data }) => {
    const viewer = await optionalAccount();
    const inv = await findInvitation(data.token, viewer);
    if (!inv) return { kind: "invalid" as const };
    const state = inviteState(inv.status, inv.expires_at, new Date());
    if (state === "revoked" || state === "expired") return { kind: state };
    const club = await clubById(inv.club_id);
    if (!club) return { kind: "invalid" as const };
    const s = (inv.stationery_settings ?? {}) as Record<string, unknown>;
    const pick = (key: string, fallback: string) => (typeof s[key] === "string" ? (s[key] as string) : fallback);
    return {
      kind: "letter" as const,
      state,
      recipientName: inv.recipient_name,
      message: inv.personal_message,
      signature: inv.signature,
      stationery: { paper: pick("paper", "cream"), stamp: pick("stamp", "st-helper"), seal: pick("seal", "red") },
      addressedTo: inv.recipient_email ? maskEmail(inv.recipient_email) : null,
      club: {
        id: club.id, name: club.name, emblem: club.emblem, organizer: await memberName(club.id, club.organizer_id), giftType: club.gift_type,
        budget: club.budget, currency: club.currency, joinDeadline: club.join_deadline, exchangeDate: club.exchange_date, timezone: club.timezone,
      },
    };
  });

/** Public: records that the envelope was opened (a deliberate tap, not a link preview). */
export const openInvitation = createServerFn({ method: "POST" })
  .inputValidator((d) => tokenInput.parse(d))
  .handler(async ({ data }) => {
    const inv = await findInvitation(data.token, await optionalAccount());
    if (inv && inv.status === "pending" && !inv.opened_at) await supabaseAdmin.from("invitations").update({ opened_at: new Date().toISOString() }).eq("id", inv.id);
    return { ok: true as const };
  });

/** Public: declining needs no account, only the link and an explicit confirmation in the page. */
export const declineInvitation = createServerFn({ method: "POST" })
  .inputValidator((d) => tokenInput.parse(d))
  .handler(async ({ data }) => {
    const inv = await findInvitation(data.token, await optionalAccount());
    if (!inv) return fail("invalid");
    const state = inviteState(inv.status, inv.expires_at, new Date());
    if (state === "declined") return { ok: true as const };
    if (state !== "open") return fail(state);
    const { error } = await supabaseAdmin.from("invitations").update({ status: "declined", responded_at: new Date().toISOString() }).eq("id", inv.id).eq("status", "pending");
    return error ? fail("error") : { ok: true as const };
  });

export const acceptInvitation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => tokenInput.parse(d))
  .handler(async ({ data, context }) => {
    const account = await accountOf(context.userId);
    if (!account) return fail("error");
    const inv = await findInvitation(data.token, account);
    if (!inv) return fail("invalid");
    const club = await clubById(inv.club_id);
    if (!club) return fail("invalid");
    const done = { ok: true as const, clubId: club.id, clubName: club.name };
    const state = inviteState(inv.status, inv.expires_at, new Date());
    if (state === "accepted" && inv.accepted_by === context.userId) return done;
    if (state !== "open") return fail(state);
    if (inv.sender_id === context.userId) return fail("self");
    if (inv.recipient_email && !account.confirmed) return fail("unverified");
    if (!emailMatches(inv.recipient_email, account.email, account.confirmed)) return fail("email");

    const added = await addMember(club, context.userId);
    if (!added.ok) return added;
    // Only one request can move the letter out of "pending", so a link cannot be used twice.
    const { data: claimed } = await supabaseAdmin.from("invitations").update({ status: "accepted", responded_at: new Date().toISOString(), accepted_by: context.userId }).eq("id", inv.id).eq("status", "pending").select("id").maybeSingle();
    if (!claimed) return added.already ? done : fail("accepted");
    if (!added.already) {
      const who = await memberName(club.id, context.userId);
      await notify([
        { user_id: inv.sender_id, type: "invitation_accepted", ...NOTICES.accepted(who, club.name), related_entity_id: club.id },
        { user_id: context.userId, type: "welcome", ...NOTICES.welcome(club.name), related_entity_id: club.id },
      ]);
    }
    return done;
  });
