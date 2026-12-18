/** Real club matching runs only on the server and is committed atomically by the post office. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { matchRound } from "@/game/matching";
import { validClubPairs } from "./exchange-rules";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
import { accountOf } from "./clubs.server";
export const startClubMatching = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.strictObject({ clubId: z.uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const account = await accountOf(context.userId);
    if (!account?.confirmed) return { ok: false as const, code: "verified" };
    const { data: club } = await db
      .from("clubs")
      .select("organizer_id, status")
      .eq("id", data.clubId)
      .maybeSingle();
    if (!club || club.organizer_id !== context.userId)
      return { ok: false as const, code: "forbidden" };
    const { data: members, error } = await db
      .from("club_members")
      .select("user_id")
      .eq("club_id", data.clubId)
      .eq("membership_status", "active");
    if (error) return exchangeFailure(error);
    const ids = (members ?? []).map((m) => m.user_id);
    const pairs = matchRound(ids);
    if (!pairs || !validClubPairs(ids, pairs)) return { ok: false as const, code: "members" };
    const result = await db.rpc("start_club_round", {
      p_actor: context.userId,
      p_club: data.clubId,
      p_pairs: pairs as Json,
    });
    return result.error
      ? exchangeFailure(result.error)
      : { ok: true as const, roundId: result.data };
  });
/** Only the caller's outgoing assignments are returned; never the full ring. */
export const myAssignments = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await db
      .from("exchange_assignments")
      .select("id, club_id, recipient_id, expires_at")
      .eq("giver_id", context.userId)
      .eq("status", "pending");
    if (error) return exchangeFailure(error);
    const assignments = await Promise.all(
      (data ?? [])
        .filter((x) => !x.expires_at || Date.parse(x.expires_at) > Date.now())
        .map(async (row) => {
          const { data: taste } = await db
            .from("player_tastes")
            .select("public_hints")
            .eq("user_id", row.recipient_id)
            .maybeSingle();
          const { data: profile } = row.club_id
            ? await db
                .from("club_members")
                .select("display_name")
                .eq("club_id", row.club_id)
                .eq("user_id", row.recipient_id)
                .maybeSingle()
            : { data: null };
          const { data: world } = row.club_id
            ? { data: null }
            : await db
                .from("worldwide_entries")
                .select("alias")
                .eq("user_id", row.recipient_id)
                .maybeSingle();
          return {
            id: row.id,
            clubId: row.club_id,
            nickname: profile?.display_name ?? world?.alias ?? "A mystery Santa",
            hints: taste?.public_hints ?? [],
            expiresAt: row.expires_at,
          };
        }),
    );
    return { ok: true as const, assignments };
  });
