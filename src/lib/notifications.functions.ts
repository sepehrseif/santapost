/** A reader can acknowledge only one of their own notices. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
export const readAccountNotice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.strictObject({ noticeId: z.uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const result = await db
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", data.noticeId)
      .eq("user_id", context.userId)
      .select("id")
      .maybeSingle();
    return result.error
      ? exchangeFailure(result.error)
      : result.data
        ? { ok: true as const }
        : { ok: false as const, code: "unavailable" };
  });
