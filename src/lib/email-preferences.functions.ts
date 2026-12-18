/** Email preference is account-scoped; readiness reveals only a boolean, never secrets. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
export const giftEmailReadiness = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async () => ({
    configured: !!(
      process.env["RESEND_API_KEY"] &&
      process.env["RESEND_FROM_EMAIL"] &&
      process.env["SITE_URL"]
    ),
  }));
export const setGiftEmailPreference = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.strictObject({ enabled: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const result = await db
      .from("user_preferences")
      .update({ email_notifications: data.enabled })
      .eq("user_id", context.userId)
      .select("user_id")
      .maybeSingle();
    return result.error
      ? exchangeFailure(result.error)
      : result.data
        ? { ok: true as const }
        : { ok: false as const, code: "unavailable" };
  });
