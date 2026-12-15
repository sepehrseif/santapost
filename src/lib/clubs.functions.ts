/** Validates authenticated club changes before writing them on the server. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isEditable, normaliseCode } from "./club-rules";
import { clubInput } from "./club-schemas";
import { NOTICES, ensurePublicProfileName, addMember, clubById, fail, memberName, notify, supabaseAdmin } from "./clubs.server";

const columns = (d: z.output<typeof clubInput>) => ({
  name: d.name,
  description: d.description,
  emblem: d.emblem,
  gift_type: d.giftType,
  budget: d.budget,
  currency: d.currency,
  join_deadline: d.joinDeadline,
  exchange_date: d.exchangeDate,
  timezone: d.timezone,
  invitation_letter: d.invitationLetter,
  identity_settings: { senders: d.senders, guessing: d.guessing },
});

/** Creates a club; the organizer becomes its first participant. */
export const createClub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => clubInput.parse(d))
  .handler(async ({ data, context }) => {
    const publicName = await ensurePublicProfileName(context.userId, data.organizerName);
    if (!publicName.ok) return publicName;
    const { data: club, error } = await context.supabase.from("clubs").insert({ ...columns(data), organizer_id: context.userId }).select("id").single();
    if (error || !club) {
      console.error("createClub", error?.message);
      return fail("error");
    }
    const { error: memberError } = await supabaseAdmin.from("club_members").insert({ club_id: club.id, user_id: context.userId, role: "organizer", display_name: publicName.name });
    if (memberError) {
      console.error("createClub member", memberError.message);
      await supabaseAdmin.from("clubs").delete().eq("id", club.id);
      return fail("error");
    }
    return { ok: true as const, clubId: club.id };
  });

/** Organizer only, and only before matching: row-level security refuses everyone else. */
export const updateClub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ clubId: z.uuid(), club: clubInput }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: club, error } = await context.supabase.from("clubs").update(columns(data.club)).eq("id", data.clubId).select("id, name").maybeSingle();
    if (error) {
      console.error("updateClub", error.message);
      return fail("error");
    }
    if (!club) return fail("locked");
    await supabaseAdmin.from("club_members").update({ display_name: data.club.organizerName }).eq("club_id", club.id).eq("user_id", context.userId);
    const { data: members } = await supabaseAdmin.from("club_members").select("user_id").eq("club_id", club.id).eq("membership_status", "active").neq("user_id", context.userId);
    await notify((members ?? []).map((m) => ({ user_id: m.user_id, type: "club_updated" as const, ...NOTICES.updated(club.name), related_entity_id: club.id })));
    return { ok: true as const };
  });

export const setRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ clubId: z.uuid(), open: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: club, error } = await context.supabase.from("clubs").update({ status: data.open ? "open" : "closed" }).eq("id", data.clubId).select("id").maybeSingle();
    if (error) return fail("error");
    return club ? { ok: true as const } : fail("locked");
  });

export const joinClub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ code: z.string().max(20) }).parse(d))
  .handler(async ({ data, context }) => {
    const code = normaliseCode(data.code);
    if (code.length !== 6) return fail("code");
    const { data: club } = await supabaseAdmin.from("clubs").select("id, name, organizer_id, status, join_deadline").eq("join_code", code).maybeSingle();
    if (!club) return fail("code");
    const added = await addMember(club, context.userId);
    if (!added.ok) return added;
    if (!added.already) {
      const who = await memberName(club.id, context.userId);
      await notify([
        { user_id: club.organizer_id, type: "member_joined", ...NOTICES.joined(who, club.name), related_entity_id: club.id },
        { user_id: context.userId, type: "welcome", ...NOTICES.welcome(club.name), related_entity_id: club.id },
      ]);
    }
    return { ok: true as const, clubId: club.id, already: added.already };
  });

export const leaveClub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ clubId: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const club = await clubById(data.clubId);
    if (!club) return fail("error");
    if (club.organizer_id === context.userId) return fail("organizer-stays");
    if (!isEditable(club.status)) return fail("locked");
    const { error } = await supabaseAdmin.from("club_members").update({ membership_status: "left" }).eq("club_id", club.id).eq("user_id", context.userId).eq("role", "member").eq("membership_status", "active");
    return error ? fail("error") : { ok: true as const };
  });

export const removeMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ clubId: z.uuid(), memberId: z.uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const club = await clubById(data.clubId);
    if (!club || club.organizer_id !== context.userId) return fail("organizer");
    if (!isEditable(club.status)) return fail("locked");
    const { error } = await supabaseAdmin.from("club_members").update({ membership_status: "removed" }).eq("id", data.memberId).eq("club_id", club.id).eq("role", "member");
    return error ? fail("error") : { ok: true as const };
  });

/** A member's own name inside one club. */
export const renameSelf = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ clubId: z.uuid(), displayName: z.string().trim().min(1).max(40) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await supabaseAdmin.from("club_members").update({ display_name: data.displayName }).eq("club_id", data.clubId).eq("user_id", context.userId).eq("membership_status", "active");
    return error ? fail("error") : { ok: true as const };
  });
