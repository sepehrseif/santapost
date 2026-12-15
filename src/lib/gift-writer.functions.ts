/** Authorized, cached AI suggestions. The creative writer never sees the private answers. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { classifyPrivateTaste, gatewayWriter } from "@/services/gateway-writer.server";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
import { tasteInput } from "./taste-rules";
import { accountOf } from "./clubs.server";
const ideasSchema = z.array(z.object({ title: z.string().max(40), message: z.string().max(300) })).min(1).max(3);
export const suggestAccountGift = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => z.strictObject({ assignmentId: z.uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    if (!(await accountOf(context.userId))?.confirmed) return { ok: false as const, code: "verified" };
    const { data: assignment, error } = await db.from("exchange_assignments").select("recipient_id, expires_at").eq("id", data.assignmentId).eq("giver_id", context.userId).eq("status", "pending").maybeSingle();
    if (error) return exchangeFailure(error);
    if (!assignment || (assignment.expires_at && Date.parse(assignment.expires_at) < Date.now())) return { ok: false as const, code: "unavailable" };
    const { data: taste } = await db.from("player_tastes").select("answers, public_hints, updated_at").eq("user_id", assignment.recipient_id).maybeSingle();
    const { data: cached } = await db.from("ai_suggestions").select("ideas, taste_updated_at").eq("assignment_id", data.assignmentId).eq("giver_id", context.userId).maybeSingle();
    const cache = ideasSchema.safeParse(cached?.ideas);
    if (cache.success && cached?.taste_updated_at === (taste?.updated_at ?? null)) return { ok: true as const, ideas: cache.data };
    const budget = await db.rpc("claim_ai_request", { p_actor: context.userId, p_assignment: data.assignmentId });
    if (budget.error) return exchangeFailure(budget.error);
    if (!budget.data) return { ok: false as const, code: "limit" };
    try {
      const answers = tasteInput.parse(taste?.answers ?? {});
      const hints = Object.keys(answers).length ? await classifyPrivateTaste(answers) : [];
      const ideas = await gatewayWriter.suggest({ kind: "postcard", tone: "sweet", recipientName: "", hints });
      const parsed = ideasSchema.parse(ideas);
      const saved = await db.from("ai_suggestions").upsert({ assignment_id: data.assignmentId, giver_id: context.userId, taste_updated_at: taste?.updated_at ?? null, ideas: parsed as NonNullable<Json>, created_at: new Date().toISOString() });
      if (saved.error) return exchangeFailure(saved.error);
      return { ok: true as const, ideas: parsed };
    } catch { return { ok: false as const, code: "ai_unavailable" }; }
  });
