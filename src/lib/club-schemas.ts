/** Defines the allowed input shapes for club and invitation actions. */
import { z } from "zod";
import { cleanText } from "./club-rules";

export const CURRENCIES = ["EUR", "USD", "GBP", "SEK", "NOK", "DKK", "CHF", "CAD", "AUD", "JPY"] as const;
export const SENDER_RULES = ["secret", "reveal_after", "open"] as const;

const text = (min: number, max: number) => z.string().transform(cleanText).pipe(z.string().min(min).max(max));
const artId = z.string().regex(/^[a-z0-9-]{2,40}$/);

export const clubInput = z.object({
  name: text(1, 40),
  description: text(0, 300),
  emblem: artId,
  organizerName: text(1, 40),
  giftType: z.enum(["digital", "physical"]),
  budget: z.number().min(0).max(100000).nullable(),
  currency: z.enum(CURRENCIES),
  joinDeadline: z.iso.datetime().nullable(),
  exchangeDate: z.iso.datetime().nullable(),
  timezone: z.string().min(1).max(64),
  invitationLetter: text(0, 1200),
  senders: z.enum(SENDER_RULES),
  guessing: z.boolean(),
});
export type ClubInput = z.input<typeof clubInput>;

export const stationery = z.object({ paper: artId, stamp: artId, seal: artId });
export type Stationery = z.infer<typeof stationery>;

export const inviteInput = z.object({
  clubId: z.uuid(),
  recipientName: text(1, 40),
  recipientEmail: z.string().trim().toLowerCase().pipe(z.email().max(254)).nullable(),
  message: text(1, 1200),
  signature: text(1, 40),
  stationery,
});
export type InviteInput = z.input<typeof inviteInput>;

export const tokenInput = z.object({ token: z.string().min(16).max(128).regex(/^[A-Za-z0-9_-]+$/) });
