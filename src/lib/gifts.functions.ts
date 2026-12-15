/** Real sends and reactions are authenticated, validated and atomically persisted by database RPCs. */
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { accountOf } from "./clubs.server";
import { giftActionInput, sendInput } from "./exchange-rules";
import { exchangeDb as db, exchangeFailure, projectGift, senderSnapshot } from "./exchange.server";
export const sendAccountGift = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => sendInput.parse(input))
  .handler(async ({ data, context }) => {
    const account = await accountOf(context.userId);
    if (!account?.confirmed) return { ok: false as const, code: "verified" };
    const sender = await senderSnapshot(context.userId, account.email);
    const { data: id, error } = await db.rpc("send_account_gift", { p_actor: context.userId, p_assignment: data.assignmentId, p_payload: data.parcel as Json, p_sender_name: sender.name, p_sender_look: sender.look as Json | null });
    if (error) return exchangeFailure(error);
    const receipt = await db.from("account_gifts").select("*").eq("id", id).eq("sender_id", context.userId).single();
    return receipt.error || !receipt.data ? exchangeFailure(receipt.error) : { ok: true as const, giftId: id, gift: projectGift(receipt.data, context.userId) };
  });
export const actOnAccountGift = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input) => giftActionInput.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await db.rpc("act_on_account_gift", { p_actor: context.userId, p_gift: data.giftId, p_action: data.action, p_value: "value" in data ? data.value : "" });
    return error ? exchangeFailure(error) : { ok: true as const };
  });
