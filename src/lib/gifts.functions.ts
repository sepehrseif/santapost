/** Real sends and reactions are authenticated, validated and atomically persisted by database RPCs. */
import { z } from "zod";
import { POSTAGE } from "@/content/christmas";
import { deliverGiftEmail } from "./gift-mail.server";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { accountOf } from "./clubs.server";
import { giftActionInput, sendInput } from "./exchange-rules";
import { exchangeDb as db, exchangeFailure, projectGift, senderSnapshot } from "./exchange.server";
export const sendAccountGift = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => sendInput.parse(input))
  .handler(async ({ data, context }) => {
    const account = await accountOf(context.userId);
    if (!account?.confirmed) return { ok: false as const, code: "verified" };
    if (data.parcel.postage && !POSTAGE.some((s) => s.id === data.parcel.postage)) {
      const owned = await db
        .from("market_purchases")
        .select("item_id")
        .eq("user_id", context.userId)
        .eq("item_id", data.parcel.postage)
        .maybeSingle();
      if (owned.error || !owned.data) return { ok: false as const, code: "forbidden" };
    }
    const sender = await senderSnapshot(context.userId, account.email);
    const { data: id, error } = await db.rpc("send_account_gift", {
      p_actor: context.userId,
      p_assignment: data.assignmentId,
      p_payload: data.parcel as Json,
      p_sender_name: sender.name,
      p_sender_look: sender.look as Json | null,
    });
    if (error) return exchangeFailure(error);
    const receipt = await db
      .from("account_gifts")
      .select("*")
      .eq("id", id)
      .eq("sender_id", context.userId)
      .single();
    if (receipt.error || !receipt.data) return exchangeFailure(receipt.error);
    let email = "failed";
    try {
      email = await deliverGiftEmail(context.userId, id);
    } catch {
      /* gift receipt remains authoritative */
    }
    return {
      ok: true as const,
      giftId: id,
      gift: projectGift(receipt.data, context.userId),
      email,
    };
  });
export const actOnAccountGift = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => giftActionInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await db.rpc("act_on_account_gift", {
      p_actor: context.userId,
      p_gift: data.giftId,
      p_action: data.action,
      p_value: "value" in data ? data.value : "",
    });
    if (error) return exchangeFailure(error);
    // Opening acknowledges this gift alone; unrelated invitations/news remain unread.
    if (data.action === "open")
      await db
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("user_id", context.userId)
        .eq("related_entity_id", data.giftId)
        .eq("type", "gift_received")
        .is("read_at", null);
    return { ok: true as const };
  });

/** Retrying mail never calls send_account_gift, so it cannot create another present. */
export const retryGiftEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.strictObject({ giftId: z.uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const gift = await db
      .from("account_gifts")
      .select("id")
      .eq("id", data.giftId)
      .eq("sender_id", context.userId)
      .maybeSingle();
    if (gift.error || !gift.data) return { ok: false as const, code: "forbidden" };
    return { ok: true as const, email: await deliverGiftEmail(context.userId, gift.data.id) };
  });

/** A sender can see only their own delivery status; no recipient address is returned. */
export const myGiftReceipts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const gifts = await db
      .from("account_gifts")
      .select("id, opened_at")
      .eq("sender_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(1000);
    if (gifts.error) return exchangeFailure(gifts.error);
    const ids = (gifts.data ?? []).map((g) => g.id);
    if (!ids.length) return { ok: true as const, receipts: [] };
    const mail = await db.from("gift_email_outbox").select("gift_id, status").in("gift_id", ids);
    if (mail.error) return exchangeFailure(mail.error);
    const statuses = new Map((mail.data ?? []).map((m) => [m.gift_id, m.status]));
    return {
      ok: true as const,
      receipts: (gifts.data ?? []).map((g) => ({
        giftId: g.id,
        openedAt: g.opened_at,
        email: statuses.get(g.id) ?? "not_requested",
      })),
    };
  });
