/** Account-only portrait write; caller identity comes from the authenticated session. */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppDatabase } from "@/services/app-database";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { portraitInput } from "./avatar-rules";
export const savePortrait = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => portraitInput.parse(input))
  .handler(async ({ data, context }) => {
    const columns = { display_name: data.name, bio: data.bio, avatar_look: data.look };
    const { data: row, error } = await (context.supabase as unknown as SupabaseClient<AppDatabase>).from("profiles").update(columns).eq("id", context.userId).select("id").maybeSingle();
    if (error || !row) return { ok: false as const, code: error?.code === "PGRST204" || error?.code === "42703" ? "setup" : "error" };
    return { ok: true as const };
  });
