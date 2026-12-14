/** Stores clearly labelled demonstration recipients and replies. */
/**
 * Demo-only sample data. Nothing here is a real player; every use is labelled
 * as a demo in the interface. Production services must never import this file.
 */
import type { Recipient } from "@/game/types";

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
