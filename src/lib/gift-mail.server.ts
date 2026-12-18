/** The already-persisted gift is the durable outbox key. Email never rolls back a gift. */
import { exchangeDb as db } from "./exchange.server";
import { accountOf } from "./clubs.server";
import { submitGiftMail } from "@/services/gift-mail.server";
export async function deliverGiftEmail(actor: string, giftId: string) {
  const claim = await db.rpc("claim_gift_email", { p_actor: actor, p_gift: giftId });
  if (claim.error) return "failed" as const;
  if (!claim.data) {
    const current = await db
      .from("gift_email_outbox")
      .select("status")
      .eq("gift_id", giftId)
      .maybeSingle();
    return current.data?.status ?? "pending";
  }
  const gift = await db
    .from("account_gifts")
    .select("recipient_id")
    .eq("id", giftId)
    .eq("sender_id", actor)
    .single();
  let status: "submitted" | "disabled" | "failed" = "failed";
  if (gift.data) {
    const [recipient, prefs] = await Promise.all([
      accountOf(gift.data.recipient_id),
      db
        .from("user_preferences")
        .select("email_notifications")
        .eq("user_id", gift.data.recipient_id)
        .maybeSingle(),
    ]);
    // Fail closed on preference errors or missing recipient identity.
    if (!prefs.error && recipient?.confirmed && recipient.email)
      status = await submitGiftMail({
        giftId,
        to: recipient.email,
        enabled: prefs.data?.email_notifications ?? true,
      });
  }
  const stored = await db
    .from("gift_email_outbox")
    .update({ status })
    .eq("gift_id", giftId)
    .eq("status", "sending");
  return stored.error ? ("failed" as const) : status;
}
