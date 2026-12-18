/** All requests identify a gift or conversation, never a caller-selected target account. */
import { z } from "zod";
import { cleanText } from "./club-rules";
const body = (max: number) =>
  z
    .string()
    .max(max * 2)
    .transform(cleanText)
    .pipe(z.string().trim().min(1).max(max));
export const friendActionInput = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("request"), giftId: z.uuid(), consent: z.literal(true) }),
  z.strictObject({ action: z.literal("accept"), threadId: z.uuid() }),
  z.strictObject({ action: z.literal("block"), threadId: z.uuid() }),
  z.strictObject({ action: z.literal("read"), threadId: z.uuid() }),
  z.strictObject({ action: z.literal("report"), threadId: z.uuid(), body: body(500) }),
  z.strictObject({
    action: z.literal("send"),
    threadId: z.uuid(),
    messageId: z.uuid(),
    body: body(1000),
  }),
]);
export type FriendAction = z.input<typeof friendActionInput>;
