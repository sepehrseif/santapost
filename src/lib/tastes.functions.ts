/** Authenticated private taste drawer. Never accepts a target user id or public hint text. */
import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppDatabase } from "@/services/app-database";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { approvedTasteInput, tasteInput } from "./taste-rules";
const db = supabaseAdmin as unknown as SupabaseClient<AppDatabase>;
const refusal = (code?: string) => ({
  ok: false as const,
  code: code === "42P01" || code === "PGRST205" ? "setup" : "error",
});
export const myTaste = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await db
      .from("player_tastes")
      .select("answers, public_hints")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) return refusal(error.code);
    return {
      ok: true as const,
      answers: tasteInput.parse(data?.answers ?? {}),
      publicHints: data?.public_hints ?? [],
    };
  });
export const saveTaste = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => approvedTasteInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await db.from("player_tastes").upsert({
      user_id: context.userId,
      answers: data.answers,
      public_hints: data.publicHints,
      updated_at: new Date().toISOString(),
    });
    return error ? refusal(error.code) : { ok: true as const };
  });
