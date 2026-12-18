/** Gift ideas reference actual free ornament ids; model output never grants shop ownership. */
import { z } from "zod";
import { GIFT_ORNAMENTS } from "@/content/journey";
import { PUBLIC_TASTE_TAGS } from "@/content/taste";
export const ornamentId = z.string().refine((id) => GIFT_ORNAMENTS.some((o) => o.id === id));
export const giftConcept = z.object({
  title: z.string().min(1).max(40),
  message: z.string().min(1).max(300),
  ornament: ornamentId,
  reason: z.string().min(1).max(200),
});
export type GiftConcept = z.infer<typeof giftConcept>;
export const giftConcepts = z
  .array(giftConcept)
  .length(3)
  .refine(
    (ideas) =>
      new Set(ideas.map((idea) => idea.title.trim().toLowerCase())).size === 3 &&
      new Set(ideas.map((idea) => idea.message.trim())).size === 3,
    "Offer three distinct letters",
  );
export const giftMood = z.enum(["cosy", "playful", "heartfelt"]);
export type GiftMood = z.infer<typeof giftMood>;
export function approvedHints(hints: string[]) {
  return [
    ...new Set(hints.filter((h) => (PUBLIC_TASTE_TAGS as readonly string[]).includes(h))),
  ].slice(0, 5);
}
