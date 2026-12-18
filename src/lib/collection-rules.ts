/** Bounded, versioned personal collections. Exchanged gifts will remain server-authoritative. */
import { parcelSchema } from "./exchange-rules";
import { z } from "zod";
import type { GameState } from "@/game/types";
const text = z.string().max(2000);
const id = z.string().max(128);
// PostgreSQL returns UTC timestamps with +00:00; exchanged gifts must survive a save.
const date = z.iso.datetime({ offset: true });
const design = z.object({
  template: id,
  paper: id,
  font: z.enum(["hand", "type"]),
  stamp: id,
  stickers: z.array(id).max(4),
  border: id,
});
const wrap = z.object({
  paper: id,
  ribbon: id,
  tag: z.string().max(80),
  seal: id,
  sticker: id.nullable(),
});
const gift = z.object({
  id,
  kind: z.enum(["postcard", "letter", "award", "fortune", "encouragement", "surprise"]),
  tone: z.enum(["sweet", "funny", "chaotic", "wholesome", "mysterious", "dramatic"]),
  title: z.string().max(120),
  message: text,
  design,
  wrap,
  fromName: z.string().max(80),
  toName: z.string().max(80),
  direction: z.enum(["in", "out"]),
  source: z.enum(["welcome", "demo", "club"]),
  simulated: z.boolean(),
  createdAt: date,
  number: z.number().int().nonnegative(),
  ornament: id,
  openedAt: date.nullable(),
  pos: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).nullable(),
  reactions: z.array(z.string().max(80)).max(12),
  thankYou: z.string().max(1000).nullable(),
});
const notice = z.object({
  id,
  kind: z.enum(["gift", "thanks", "reaction", "invite", "match", "stamp"]),
  text,
  at: date,
  read: z.boolean(),
});
const recipient = z.object({
  id,
  name: z.string().max(80),
  avatar: id,
  hints: z.array(z.string().max(200)).max(12),
  demo: z.boolean(),
  clubId: id.nullable(),
});
const member = z.object({
  id,
  name: z.string().max(80),
  avatar: id,
  ready: z.boolean(),
  demo: z.boolean(),
});
export const collectionSchema = z
  .object({
    albumSeen: z.array(z.string().max(40)).max(30).optional(),
    parcelDrafts: z
      .record(z.uuid(), parcelSchema.extend({ message: z.string().max(300) }))
      .optional(),
    mode: z.enum(["none", "demo", "player"]),
    player: z
      .object({
        name: z.string().max(80),
        avatar: id,
        answers: z
          .record(z.string().max(80), z.string().max(1000))
          .refine((x) => Object.keys(x).length <= 30),
      })
      .nullable(),
    welcomeSeen: z.boolean(),
    welcomeClaimed: z.boolean(),
    gifts: z.array(gift).max(1000),
    notices: z.array(notice).max(2000),
    clubs: z
      .array(
        z.object({
          id,
          code: id,
          name: z.string().max(80),
          emblem: id,
          members: z.array(member).max(50),
          round: z.number().int().nonnegative(),
          assignments: z.record(id, id).nullable(),
          history: z.record(id, z.array(id).max(50)),
          sent: z.array(id).max(50),
          guessing: z.boolean(),
        }),
      )
      .max(50),
    stamps: z.record(id, date),
    settings: z.object({
      sound: z.boolean(),
      music: z.boolean(),
      sfx: z.boolean(),
      musicVolume: z.number().min(0).max(1),
      sfxVolume: z.number().min(0).max(1),
      calm: z.boolean(),
      emailAlerts: z.boolean(),
    }),
    exchange: z.enum(["idle", "waiting"]),
    assignment: recipient.nullable(),
    pending: z
      .array(
        z.object({
          at: z.number().nonnegative(),
          gift: gift.nullable(),
          notice,
          reactTo: id.nullable(),
          reaction: z.string().max(80).nullable(),
        }),
      )
      .max(100),
    counter: z.number().int().nonnegative(),
    challenges: z.record(z.string().max(80), z.boolean()),
    justHung: id.nullable(),
  })
  .refine((s) => JSON.stringify(s).length <= 750_000, "Collection is too large");
export const collectionSaveInput = z.strictObject({
  version: z.number().int().nonnegative(),
  state: collectionSchema,
});
export function readCollection(value: unknown): GameState | null {
  const parsed = collectionSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
