/** Server-side mail adapter; provider submission never means confirmed inbox delivery. */
import { GIFT_EMAIL } from "@/content/email";
export type MailStatus = "submitted" | "disabled" | "failed";
export async function submitGiftMail(input: {
  giftId: string;
  to: string;
  enabled: boolean;
}): Promise<MailStatus> {
  const key = process.env["RESEND_API_KEY"];
  const from = process.env["RESEND_FROM_EMAIL"];
  const origin = process.env["SITE_URL"];
  if (!input.enabled || !key || !from || !origin) return "disabled";
  let link: URL;
  try {
    link = new URL("/tree", origin);
    if (link.protocol !== "https:") return "disabled";
  } catch {
    return "disabled";
  }
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `gift-arrival/${input.giftId}`,
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: GIFT_EMAIL.subject,
        text: `${GIFT_EMAIL.text}\n\n${link.href}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!result.ok) return "failed";
    const body = (await result.json()) as { id?: unknown };
    return typeof body.id === "string" && body.id ? "submitted" : "failed";
  } catch {
    return "failed";
  }
}
