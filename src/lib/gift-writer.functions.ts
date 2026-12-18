/** Authorized, cached AI suggestions. The creative writer never sees the private answers. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { gatewayConceptWriter } from "@/services/gateway-writer.server";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
import { giftConcepts, giftMood, approvedHints } from "./gift-concepts";
import { accountOf } from "./clubs.server";
const cachedConcepts = z
  .array(
    z.object({
      mood: giftMood,
      title: z.string(),
      message: z.string(),
      ornament: z.string(),
      reason: z.string(),
    }),
  )
  .length(3);
export const suggestAccountGift = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.strictObject({ assignmentId: z.uuid(), mood: giftMood.default("cosy") }).parse(input),
  )
  .handler(async ({ data, context }) => {
    if (!(await accountOf(context.userId))?.confirmed)
      return { ok: false as const, code: "verified" };
    const { data: assignment, error } = await db
      .from("exchange_assignments")
      .select("recipient_id, expires_at")
      .eq("id", data.assignmentId)
      .eq("giver_id", context.userId)
      .eq("status", "pending")
      .maybeSingle();
    if (error) return exchangeFailure(error);
    if (!assignment || (assignment.expires_at && Date.parse(assignment.expires_at) < Date.now()))
      return { ok: false as const, code: "unavailable" };
    const { data: taste } = await db
      .from("player_tastes")
      .select("public_hints, updated_at")
      .eq("user_id", assignment.recipient_id)
      .maybeSingle();
    const { data: cached } = await db
      .from("ai_suggestions")
      .select("ideas, taste_updated_at")
      .eq("assignment_id", data.assignmentId)
      .eq("giver_id", context.userId)
      .maybeSingle();
    const cache = cachedConcepts.safeParse(cached?.ideas);
    if (
      cache.success &&
      cache.data.every((idea) => idea.mood === data.mood) &&
      giftConcepts.safeParse(cache.data).success &&
      cached?.taste_updated_at === (taste?.updated_at ?? null)
    )
      return { ok: true as const, ideas: giftConcepts.parse(cache.data) };
    const budget = await db.rpc("claim_ai_request", {
      p_actor: context.userId,
      p_assignment: data.assignmentId,
    });
    if (budget.error) return exchangeFailure(budget.error);
    if (!budget.data) return { ok: false as const, code: "limit" };
    try {
      const parsed = giftConcepts.parse(
        await gatewayConceptWriter.concepts({
          hints: approvedHints(taste?.public_hints ?? []),
          mood: data.mood,
        }),
      );
      const saved = await db.from("ai_suggestions").upsert({
        assignment_id: data.assignmentId,
        giver_id: context.userId,
        taste_updated_at: taste?.updated_at ?? null,
        ideas: parsed.map((idea) => ({ ...idea, mood: data.mood })) as NonNullable<Json>,
        created_at: new Date().toISOString(),
      });
      if (saved.error) return exchangeFailure(saved.error);
      return { ok: true as const, ideas: parsed };
    } catch {
      return { ok: false as const, code: "ai_unavailable" };
    }
  });
