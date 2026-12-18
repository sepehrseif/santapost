/** Validate approved parcels and the few public fields allowed in mystery letters. */
import { z } from "zod";
import {
  BOW_STYLES,
  CARD_STYLES,
  CARD_BACKGROUNDS,
  CARD_PATTERNS,
  CARD_BORDERS,
  POSTCARD_PICTURES,
  PAPER_STYLES,
  RIBBON_STYLES,
  SEAL_STYLES,
  SPRIGS,
  TAG_STYLES,
} from "@/content/wrapping";
import { MARKET_STAMPS } from "@/content/market";
import { ornamentId } from "./gift-concepts";
import { REACTIONS, POSTAGE } from "@/content/christmas";
import { cleanText } from "./club-rules";
const pick = (list: { id: string }[]) =>
  z
    .string()
    .max(40)
    .refine((id) => list.some((x) => x.id === id));
export const parcelSchema = z.strictObject({
  illustration: pick(POSTCARD_PICTURES).optional(),
  cardBackground: pick(CARD_BACKGROUNDS).optional(),
  cardPattern: pick(CARD_PATTERNS).optional(),
  cardBorder: pick(CARD_BORDERS).optional(),
  title: z.string().max(80).transform(cleanText).pipe(z.string().max(40)).optional(),
  ornament: ornamentId.optional(),
  postage: pick([...POSTAGE, ...MARKET_STAMPS]).optional(),
  card: pick(CARD_STYLES),
  message: z.string().max(600).transform(cleanText).pipe(z.string().min(1).max(300)),
  paper: pick(PAPER_STYLES),
  ribbon: pick(RIBBON_STYLES),
  bow: pick(BOW_STYLES),
  tag: pick(TAG_STYLES),
  seal: pick(SEAL_STYLES),
  sprig: pick(SPRIGS),
});
export const sendInput = z.strictObject({
  assignmentId: z.uuid(),
  parcel: parcelSchema,
  approved: z.literal(true),
});
export const worldInput = z.strictObject({
  alias: z.string().max(80).transform(cleanText).pipe(z.string().min(2).max(32)),
  available: z.boolean(),
});
export const chooseInput = z.strictObject({ recipientId: z.uuid(), bySanta: z.boolean() });
export const giftActionInput = z.discriminatedUnion("action", [
  z.strictObject({ giftId: z.uuid(), action: z.literal("open") }),
  z.strictObject({
    giftId: z.uuid(),
    action: z.literal("react"),
    value: z.string().refine((v) => REACTIONS.includes(v)),
  }),
  z.strictObject({
    giftId: z.uuid(),
    action: z.literal("thank"),
    value: z.string().max(400).transform(cleanText).pipe(z.string().min(1).max(200)),
  }),
]);
export function validClubPairs(members: string[], pairs: Record<string, string>) {
  return (
    members.length >= 2 &&
    new Set(members).size === members.length &&
    Object.keys(pairs).length === members.length &&
    members.every((id) => members.includes(pairs[id] ?? "") && pairs[id] !== id) &&
    new Set(Object.values(pairs)).size === members.length
  );
}
