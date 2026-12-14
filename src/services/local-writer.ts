/** Provides offline message suggestions for the demo. */
import type { GiftKind, Tone } from "@/game/types";
import type { GiftWriter } from "./interfaces";

/** Built-in, offline suggestion writer. No credentials, no network. */
const LINES: Record<Tone, string[]> = {
  sweet: [
    "A little bird told me you love {hint}. I hope this winter hands you more of exactly that, plus one surprise you did not see coming.",
    "Somewhere out there is a quiet evening with your name on it. I hope it finds you soon, {name}.",
    "This card has travelled a long way just to say: you make the cold months warmer.",
  ],
  funny: [
    "Official notice: your dedication to {hint} has been observed by the North Pole. No action is required. We are simply impressed.",
    "Roses are red, the snow is quite deep, this card has no gift receipt, so it is yours to keep.",
    "I asked a reindeer what to write. He ate the pen. Merry Christmas anyway, {name}.",
  ],
  chaotic: [
    "URGENT. The gingerbread people have unionised. Their only demand is that you keep enjoying {hint}. Comply immediately.",
    "This postcard was delivered by a goose who refused to give his name. Do not ask follow-up questions.",
    "Congratulations! You have won one (1) imaginary sleigh. Parking is your problem.",
  ],
  wholesome: [
    "Whatever this year asked of you, you showed up. Go and enjoy some {hint}. You have earned it.",
    "May your socks be warm, your tea be hot and your to-do list be mysteriously shorter tomorrow.",
    "You do not know me, but I am cheering for you, {name}. Quietly, with mittens on.",
  ],
  mysterious: [
    "The snow knows something. It will not say what. But it involves you, {hint} and a very good day in January.",
    "Three things will find you before the new year: a warm light, a kind word and something you thought you had lost.",
    "Do not open the third door. The first two are fine. Merry Christmas.",
  ],
  dramatic: [
    "Across frozen seas and one extremely slow post office, this card has fought its way to you. It asks only that you enjoy {hint} with reckless joy.",
    "They said it could not be done. They said the card would never arrive. They were wrong, {name}. They were so wrong.",
    "Let it be written in the snow for all time: you are the main character of this winter.",
  ],
};
const TITLES: Record<GiftKind, string[]> = {
  postcard: ["Greetings from the Snowbank", "Wish You Were Sleigh"],
  letter: ["A Few Warm Words", "Written by Candlelight"],
  award: ["The Golden Mitten Award", "Certificate of Outstanding Cosiness"],
  fortune: ["A Small Winter Fortune", "What the Snow Knows"],
  encouragement: ["A Tiny Push Forward", "Keep Going, Snowflake"],
  surprise: ["An Unexpected Parcel", "Do Not Shake"],
};
const FUNNIER = [" P.S. A snowman helped me write this. He was no help at all.", " P.S. This card is not edible. I checked.", " P.S. Please tip your reindeer."];
const SWEETER = [" You deserve every good thing this season brings.", " I hope you feel as loved as you are.", " Thank you for being someone worth writing to."];

const at = <T,>(list: T[], i: number): T => list[i % list.length] as T;

export const localWriter: GiftWriter = {
  async suggest({ kind, tone, recipientName, hints }) {
    const start = Math.floor(Math.random() * 3);
    return [0, 1, 2].map((i) => ({
      title: at(TITLES[kind], start + i),
      message: at(LINES[tone], start + i)
        .replaceAll("{hint}", at(hints.length ? hints : ["small good things"], start + i))
        .replaceAll("{name}", recipientName),
    }));
  },
  async restyle(message, style) {
    const extra = style === "funnier" ? FUNNIER : SWEETER;
    return message.trimEnd() + at(extra, Math.floor(Math.random() * extra.length));
  },
};
