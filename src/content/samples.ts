/** Stores clearly labelled demonstration recipients and replies. */
/**
 * Demo-only sample data. Nothing here is a real player; every use is labelled
 * as a demo in the interface. Production services must never import this file.
 */
import type { Recipient } from "@/game/types";
import type { AvatarLook } from "./avatar";

export const DEMO_RECIPIENTS: Recipient[] = [
  { id: "demo-juniper", name: "Juniper", avatar: "av-owl", hints: ["cosy evenings with a book", "meaningful surprises"], demo: true, clubId: null },
  { id: "demo-otto", name: "Otto", avatar: "av-moose", hints: ["gaming until midnight", "hilarious surprises"], demo: true, clubId: null },
  { id: "demo-mabel", name: "Mabel", avatar: "av-fox", hints: ["cooking something delicious", "strange surprises"], demo: true, clubId: null },
];

export const DEMO_MEMBERS = [
  { name: "Juniper", avatar: "av-owl", hints: ["cosy evenings with a book"] },
  { name: "Otto", avatar: "av-moose", hints: ["gaming until midnight"] },
  { name: "Mabel", avatar: "av-fox", hints: ["cooking something delicious"] },
  { name: "Wren", avatar: "av-penguin", hints: ["unplanned dancing"] },
];

export const DEMO_REPLIES = [
  {
    title: "Certificate of Excellent Timing",
    message: "Awarded to you, for arriving in my mailbox on exactly the day I needed a small good thing.\n\nPlease display this somewhere mildly inconvenient.",
    template: "tree",
    paper: "butter",
    ornament: "orn-gingerbread",
  },
  {
    title: "A Small Winter Fortune",
    message: "The stars have been consulted.\n\nA warm drink, an unexpected laugh and one very good nap are heading your way.",
    template: "aurora",
    paper: "forest",
    ornament: "orn-star",
  },
  {
    title: "Greetings from the Mailbox",
    message: "I do not know you yet, mysterious friend, but your card made a bird in a hat very proud.\n\nThank you for the little magic.",
    template: "postal",
    paper: "cream",
    ornament: "orn-bird",
  },
];

/** Design preview only: three invented mystery recipients for the sorting-office screen. */
export const SAMPLE_MYSTERY_RECIPIENTS: { id: string; nickname: string; region: string; look: AvatarLook; likes: string[]; wish: string; avoid: string }[] = [
  { id: "sample-1", nickname: "The Cocoa Enthusiast", region: "Somewhere snowy", look: { skin: "s3", hair: "curls", hairColor: "chestnut", mood: "smile", jumper: "fairisle", hat: "none", glasses: "none", extras: [], backdrop: "plain" }, likes: ["long walks in the cold", "board games", "anything with cinnamon"], wish: "cosy", avoid: "glitter" },
  { id: "sample-2", nickname: "The Midnight Reader", region: "A city by the sea", look: { skin: "s5", hair: "long", hairColor: "ink", mood: "smile", jumper: "baubles", hat: "none", glasses: "none", extras: [], backdrop: "plain" }, likes: ["mystery novels", "houseplants", "terrible puns"], wish: "funny", avoid: "loud music" },
  { id: "sample-3", nickname: "The Tree Decorator", region: "Up in the mountains", look: { skin: "s1", hair: "crop", hairColor: "golden", mood: "smile", jumper: "reindeer", hat: "none", glasses: "none", extras: [], backdrop: "plain" }, likes: ["baking", "old films", "foxes"], wish: "handmade", avoid: "anything spicy" },
];

/** Design preview only: an invented, part-filled stamp album with the day each stamp arrived. */
export const SAMPLE_ALBUM: Record<string, string> = {
  robin: "2026-12-02",
  postbox: "2026-12-03",
  parcel: "2026-12-06",
  star: "2026-12-11",
  cocoa: "2026-12-04",
  fox: "2026-12-05",
  candles: "2026-12-09",
};
