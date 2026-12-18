/** Prices and balances are authoritative in purchase_postage, never taken from the browser. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
import { MARKET_STAMPS } from "@/content/market";
export const myWallet = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const balance = await db.rpc("purchase_postage", { p_actor: context.userId });
    if (balance.error) return exchangeFailure(balance.error);
    const owned = await db.from("market_purchases").select("item_id").eq("user_id", context.userId);
    return owned.error
      ? exchangeFailure(owned.error)
      : { ok: true as const, coins: balance.data, owned: (owned.data ?? []).map((r) => r.item_id) };
  });
export const buyPostage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .strictObject({ itemId: z.string().refine((id) => MARKET_STAMPS.some((s) => s.id === id)) })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const result = await db.rpc("purchase_postage", {
      p_actor: context.userId,
      p_item: data.itemId,
    });
    return result.error
      ? {
          ok: false as const,
          code: result.error.message.includes("insufficient")
            ? "insufficient"
            : exchangeFailure(result.error).code,
        }
      : { ok: true as const, coins: result.data };
  });
