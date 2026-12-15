/** Owner-scoped collection storage, using optimistic versions to prevent silent overwrites. */
import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Json } from "@/integrations/supabase/types";
import type { AppDatabase } from "@/services/app-database";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ownedGifts } from "./exchange.server";
import { stripAuthoritativeGifts } from "./gift-projection";
import { collectionSaveInput, readCollection } from "./collection-rules";
const missing = (code?: string) => code === "42P01" || code === "PGRST205" || code === "42703";
export const loadCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase as unknown as SupabaseClient<AppDatabase>;
  const { data, error } = await db.from("account_collections").select("state, version").eq("user_id", context.userId).maybeSingle();
  if (error) return { ok: false as const, code: missing(error.code) ? "setup" : "error" };
  const state = data ? readCollection(data.state) : null;
  if (data && !state) return { ok: false as const, code: "invalid_collection" };
  const remote = await ownedGifts(context.userId);
  if (remote.error) return { ok: false as const, code: missing(remote.error.code) ? "setup" : "error" };
  return { ok: true as const, state, remoteGifts: remote.gifts, version: data?.version ?? 0 };
});
export const saveCollection = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => collectionSaveInput.parse(input))
  .handler(async ({ data, context }) => {
    const db = context.supabase as unknown as SupabaseClient<AppDatabase>;
    const state = stripAuthoritativeGifts(data.state) as unknown as NonNullable<Json>;
    const columns = { state, version: data.version + 1, updated_at: new Date().toISOString() };
    const result = data.version === 0
      ? await db.from("account_collections").insert({ user_id: context.userId, ...columns }).select("version").maybeSingle()
      : await db.from("account_collections").update(columns).eq("user_id", context.userId).eq("version", data.version).select("version").maybeSingle();
    if (result.error || !result.data) return { ok: false as const, code: result.error?.code === "23505" || !result.error ? "conflict" : missing(result.error.code) ? "setup" : "error" };
    return { ok: true as const, version: result.data.version };
  });
