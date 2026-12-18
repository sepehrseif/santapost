/** Private answers never become another player's response payload. */
import { z } from "zod";
import { QUESTIONS } from "@/content/christmas";
import { ANSWER_HINTS, PUBLIC_TASTE_TAGS } from "@/content/taste";
import { cleanText } from "./club-rules";
export const tasteInput = z
  .record(
    z.string().refine((id) => QUESTIONS.some((q) => q.id === id)),
    z.string().max(600).transform(cleanText).pipe(z.string().max(300)),
  )
  .refine((a) => Object.keys(a).length <= QUESTIONS.length);
/** Free text stays in the private drawer; only recognized multiple-choice options get coarse tags. */
export function publicTasteHints(answers: Record<string, string>): string[] {
  return [
    ...new Set(
      QUESTIONS.flatMap((q) =>
        q.options.includes(answers[q.id] ?? "") ? (ANSWER_HINTS[answers[q.id] ?? ""] ?? []) : [],
      ),
    ),
  ].slice(0, 5);
}

/** The owner explicitly approves this public summary; raw answers never supply prose to discovery. */
export const approvedTasteInput = z.strictObject({
  answers: tasteInput,
  publicHints: z
    .array(z.enum(PUBLIC_TASTE_TAGS))
    .max(5)
    .transform((tags) => [...new Set(tags)]),
});
