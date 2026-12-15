/** Collectible stamps are derived from real account events, not preview buttons or browser claims. */
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
import { parcelSchema } from "./exchange-rules";
export const earnedAlbum = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const actor = context.userId;
  const [gifts, assignments, membership] = await Promise.all([
    db.from("account_gifts").select("*").or(`sender_id.eq.${actor},recipient_id.eq.${actor}`).order("created_at"),
    db.from("exchange_assignments").select("id, by_santa, club_id, created_at").eq("giver_id", actor).order("created_at"),
    db.from("club_members").select("joined_at").eq("user_id", actor).eq("membership_status", "active").order("joined_at").limit(1),
  ]);
  if (gifts.error || assignments.error || membership.error) return exchangeFailure(gifts.error ?? assignments.error ?? membership.error);
  const rows = gifts.data ?? [];
  const sent = rows.filter((g) => g.sender_id === actor);
  const opened = rows.filter((g) => g.recipient_id === actor && g.opened_at);
  const earned: Record<string, string> = {};
  const add = (id: string, date?: string | null) => { if (date) earned[id] = date.slice(0, 10); };
  add("robin", opened[0]?.opened_at); add("postbox", sent[0]?.created_at); add("sleigh", sent[2]?.created_at);
  add("parcel", sent.find((g) => { const p = parcelSchema.safeParse(g.payload); return p.success && ["twine", "string"].includes(p.data.ribbon); })?.created_at);
  add("reindeer", membership.data?.[0]?.joined_at);
  add("star", assignments.data?.find((a) => !a.club_id && a.by_santa)?.created_at);
  add("fox", assignments.data?.find((a) => !a.club_id)?.created_at);
  add("cocoa", opened.find((g) => g.thank_you)?.opened_at); add("mittens", opened.find((g) => g.reactions.length)?.opened_at);
  add("candles", opened[4]?.opened_at); add("gingerbread", opened[0]?.opened_at);
  const clubAssignments = new Set((assignments.data ?? []).filter((a) => a.club_id).map((a) => a.id));
  // Incoming club gifts have assignments belonging to their sender; query only ids of gifts already owned.
  const incomingIds = opened.map((g) => g.assignment_id);
  if (incomingIds.length) {
    const { data: incoming } = await db.from("exchange_assignments").select("id, club_id").in("id", incomingIds);
    incoming?.filter((a) => a.club_id).forEach((a) => clubAssignments.add(a.id));
  }
  add("window", opened.find((g) => clubAssignments.has(g.assignment_id))?.opened_at);
  return { ok: true as const, earned };
});
