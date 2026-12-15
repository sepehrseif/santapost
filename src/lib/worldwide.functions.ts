/** Opt-in mystery discovery. Returns no private answers, emails, real names, faces or precise location. */
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { DEFAULT_LOOK } from "@/content/avatar";
import { PUBLIC_TASTE_TAGS } from "@/content/taste";
import { ONLINE_COPY } from "@/content/online";
import { chooseInput, worldInput } from "./exchange-rules";
import { accountOf } from "./clubs.server";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
import { avatarFromProfile } from "./avatar-rules";
export const worldStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await db.from("worldwide_entries").select("alias, available").eq("user_id", context.userId).maybeSingle();
  return error ? exchangeFailure(error) : { ok: true as const, alias: data?.alias ?? ONLINE_COPY.secret, available: data?.available ?? false };
});
export const setWorldStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => worldInput.parse(input)).handler(async ({ data, context }) => {
  if (!(await accountOf(context.userId))?.confirmed) return { ok: false as const, code: "verified" };
  const { error } = await db.from("worldwide_entries").upsert({ user_id: context.userId, alias: data.alias, available: data.available, updated_at: new Date().toISOString() });
  return error ? exchangeFailure(error) : { ok: true as const };
});
export const mysteryCandidates = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: mine } = await db.from("worldwide_entries").select("available").eq("user_id", context.userId).maybeSingle();
  if (!mine?.available) return { ok: true as const, people: [] };
  const { data, error } = await db.from("worldwide_entries").select("user_id, alias").eq("available", true).neq("user_id", context.userId).order("updated_at", { ascending: false }).limit(200);
  if (error) return exchangeFailure(error);
  const pool = [...(data ?? [])];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j]!, pool[i]!]; }
  const people = await Promise.all(pool.slice(0, 3).map(async (p) => {
    const [{ data: taste }, { data: profile }] = await Promise.all([
      db.from("player_tastes").select("public_hints").eq("user_id", p.user_id).maybeSingle(),
      db.from("profiles").select("*").eq("id", p.user_id).maybeSingle(),
    ]);
    // The full face and identity never leave the server during discovery.
    return { id: p.user_id, nickname: p.alias, region: ONLINE_COPY.region, look: { ...DEFAULT_LOOK, jumper: avatarFromProfile(profile)?.jumper ?? DEFAULT_LOOK.jumper }, likes: (taste?.public_hints ?? []).filter((x) => (PUBLIC_TASTE_TAGS as readonly string[]).includes(x)), wish: ONLINE_COPY.mysteryWish, avoid: ONLINE_COPY.mysteryAvoid };
  }));
  return { ok: true as const, people };
});
export const chooseMysteryRecipient = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => chooseInput.parse(input)).handler(async ({ data, context }) => {
  if (!(await accountOf(context.userId))?.confirmed) return { ok: false as const, code: "verified" };
  const { data: assignmentId, error } = await db.rpc("choose_worldwide_recipient", { p_actor: context.userId, p_recipient: data.recipientId, p_santa: data.bySanta });
  return error ? exchangeFailure(error) : { ok: true as const, assignmentId };
});
