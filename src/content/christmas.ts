/** Stores seasonal text, choices and artwork names used by game screens. */
/**
 * Everything seasonal lives here (copy, artwork names, options) so the club can
 * later host other celebrations by swapping this file and the palette in styles.css.
 */
import type { GiftKind, Tone } from "@/game/types";

export const BRAND = {
  name: "Santa’s Surprise Club",
  tagline: ["Give a little mystery.", "Unwrap a little magic."],
  welcome: "No friends to invite? No problem. There’s always room under our Christmas tree.",
};

export const SANTA_LETTER = [
  "Dear friend,",
  "Well, this is a little embarrassing.",
  "While cleaning my workshop, the elves discovered a present hidden behind a rather enormous sack of Christmas cookies.",
  "Apparently, it has been sitting there since last Christmas.",
  "And according to its little golden tag...",
  "It belongs to you.",
  "Better late than never, right?",
];

export const AVATARS = [
  { id: "av-fox", label: "Fox in a scarf" },
  { id: "av-snowman", label: "Snowman with earmuffs" },
  { id: "av-bear", label: "Bear in a bobble hat" },
  { id: "av-penguin", label: "Penguin with a bow tie" },
  { id: "av-owl", label: "Sleepy owl" },
  { id: "av-gingerbread", label: "Surprised gingerbread" },
  { id: "av-mouse", label: "Elf mouse" },
  { id: "av-moose", label: "Moose with baubles" },
];

export const QUESTIONS = [
  {
    id: "evening",
    text: "What does your perfect winter evening look like?",
    options: [
      "Reading with hot chocolate",
      "Gaming until midnight",
      "Cooking something delicious",
      "Exploring somewhere new",
      "Hanging out with friends",
      "Doing absolutely nothing",
    ],
  },
  {
    id: "smile",
    text: "What kind of surprise would make you smile?",
    options: [
      "Something hilarious",
      "Something meaningful",
      "Something creative",
      "Something strange",
      "Something completely unexpected",
    ],
  },
  {
    id: "decoration",
    text: "If you were a Christmas decoration, what would you be?",
    options: [
      "A mysterious golden star",
      "A chaotic string of lights",
      "A cozy candle",
      "A ridiculous dancing reindeer",
    ],
  },
  {
    id: "snack",
    text: "Which snack would you leave out for Santa?",
    options: [
      "Classic cookies and milk",
      "Something suspiciously spicy",
      "A cheese board, obviously",
      "Whatever is left in the cupboard",
    ],
  },
  {
    id: "talent",
    text: "What is your secret winter talent?",
    options: [
      "Wrapping gifts beautifully",
      "Wrapping gifts terribly",
      "Finding the best blanket",
      "Starting snowball diplomacy",
    ],
  },
  {
    id: "song",
    text: "A carol comes on. What do you do?",
    options: [
      "Sing every word, loudly",
      "Hum and pretend I know it",
      "Start an unplanned dance",
      "Quietly leave the room",
    ],
  },
];

export const KINDS: { id: GiftKind; label: string; art: string; blurb: string }[] = [
  {
    id: "postcard",
    label: "Funny Christmas postcard",
    art: "orn-gingerbread",
    blurb: "A grin in the post.",
  },
  { id: "letter", label: "Heartfelt letter", art: "orn-envelope", blurb: "A few honest words." },
  {
    id: "award",
    label: "Personalized award",
    art: "orn-star",
    blurb: "For outstanding something.",
  },
  {
    id: "fortune",
    label: "Mysterious fortune",
    art: "orn-candle",
    blurb: "The year ahead, roughly.",
  },
  {
    id: "encouragement",
    label: "Magical encouragement",
    art: "orn-mitten",
    blurb: "A tiny push forward.",
  },
  { id: "surprise", label: "Random surprise", art: "orn-bauble", blurb: "Let the elves decide." },
];

/** Starting illustrations for each gift; players can override these at the postcard desk. */
export const GIFT_PREVIEW = {
  postcard: { template: "house", title: "Greetings from the Snowbank" },
  letter: { template: "santa", title: "A Few Warm Words" },
  award: { template: "tree", title: "The Golden Mitten Award" },
  fortune: { template: "reindeer", title: "A Small Winter Fortune" },
  encouragement: { template: "animals", title: "A Tiny Push Forward" },
  surprise: { template: "debugger", title: "An Unexpected Parcel" },
} satisfies Record<GiftKind, { template: string; title: string }>;

export const WORKSHOP_PREVIEW_COPY = {
  practiceTitle: (name: string) => `A practice gift for ${name}`,
  practiceNote: (name: string) => `Practice mode · ${name} is a sample character, not a real recipient. Gifts made here stay on this device.`,
  emptyMessage: "Choose a gift type, then write your own message in step 3.",
  customization: "Change the illustration in step 4. Your own message and design choices are kept.",
};

export const TONES: { id: Tone; label: string }[] = [
  { id: "sweet", label: "Sweet" },
  { id: "funny", label: "Funny" },
  { id: "chaotic", label: "Chaotic" },
  { id: "wholesome", label: "Wholesome" },
  { id: "mysterious", label: "Mysterious" },
  { id: "dramatic", label: "Dramatic" },
];

export const TEMPLATES = [
  {
    id: "house",
    label: "Snowy Christmas house",
    art: "card-house",
    ornament: "orn-cabin",
    unlock: null,
  },
  {
    id: "tree",
    label: "Dancing Christmas tree",
    art: "card-tree",
    ornament: "orn-bauble",
    unlock: null,
  },
  {
    id: "santa",
    label: "Santa enjoying coffee",
    art: "card-santa",
    ornament: "orn-coffee",
    unlock: null,
  },
  {
    id: "animals",
    label: "Funny Christmas animals",
    art: "card-animals",
    ornament: "orn-cat",
    unlock: null,
  },
  {
    id: "aurora",
    label: "Northern lights",
    art: "card-aurora",
    ornament: "orn-star",
    unlock: "first-gift",
  },
  {
    id: "reindeer",
    label: "A confused reindeer",
    art: "card-reindeer",
    ornament: "orn-gingerbread",
    unlock: null,
  },
  {
    id: "debugger",
    label: "Christmas developer humor",
    art: "card-debugger",
    ornament: "orn-laptop",
    unlock: null,
  },
  {
    id: "postal",
    label: "Vintage postal illustrations",
    art: "card-postal",
    ornament: "orn-bird",
    unlock: "helper",
  },
  { id: "fox-library", label: "The Fox’s Christmas Book Club", art: "card-fox-library", ornament: "orn-book", unlock: null },
  { id: "penguin-post", label: "Penguin Post", art: "card-penguin-post", ornament: "orn-bird", unlock: null },
  { id: "cookie-bakery", label: "The Cookie & Cocoa Club", art: "card-cookie-bakery", ornament: "orn-gingerbread", unlock: null },
];

export const PAPERS = [
  { id: "frost", label: "Dusty blue", bg: "var(--frost)", fg: "var(--background)" },
  { id: "cream", label: "Aged parchment", bg: "var(--parchment)", fg: "var(--ink)" },
  { id: "forest", label: "Forest green", bg: "var(--forest)", fg: "var(--background)" },
  { id: "butter", label: "Butter yellow", bg: "var(--butter)", fg: "var(--ink)" },
  {
    id: "rose",
    label: "Faded coral",
    bg: "color-mix(in oklab, var(--coral) 45%, var(--background))",
    fg: "var(--ink)",
  },
];

export const BORDERS = [
  { id: "none", label: "No border" },
  { id: "airmail", label: "Airmail stripes" },
  { id: "double", label: "Double rule" },
  { id: "dots", label: "Dotted edge" },
];

export const POSTAGE = [
  { id: "st-collector", label: "Fir tree stamp" },
  { id: "st-helper", label: "Elf hat stamp" },
  { id: "st-midnight", label: "Candle stamp" },
];

export const STICKERS = [
  { id: "dec-bow", label: "Red bow" },
  { id: "dec-holly", label: "Holly" },
  { id: "dec-stars", label: "Stars" },
  { id: "dec-candycane", label: "Candy cane" },
  { id: "dec-snowflake", label: "Snowflake" },
  { id: "dec-sweet", label: "Sweet" },
  { id: "dec-wreath", label: "Wreath" },
];

export const WRAP_PAPERS = [
  { id: "stripes", label: "Candy stripes", unlock: null },
  { id: "red", label: "Christmas red", unlock: null },
  { id: "dots", label: "Snow dots", unlock: null },
  { id: "forest", label: "Forest green", unlock: null },
  { id: "stars", label: "Butter stars", unlock: "mystery" },
];
export const RIBBONS = [
  { id: "red", label: "Red", color: "var(--primary)" },
  { id: "cream", label: "Cream", color: "var(--background)" },
  { id: "butter", label: "Butter", color: "var(--butter)" },
  { id: "forest", label: "Forest", color: "var(--forest)" },
];
export const SEALS = [
  { id: "red", label: "Red wax", color: "var(--primary)" },
  { id: "green", label: "Pine wax", color: "var(--pine)" },
  { id: "gold", label: "Golden wax", color: "var(--butter)" },
];

export const ORNAMENT_LABELS: Record<string, string> = {
  "orn-coffee": "Tiny coffee cup",
  "orn-book": "Miniature book",
  "orn-cat": "Little Christmas cat",
  "orn-star": "Shooting star",
  "orn-laptop": "Miniature computer",
  "orn-gingerbread": "Gingerbread dancer",
  "orn-cabin": "Snow-covered cabin",
  "orn-envelope": "Walking envelope",
  "orn-bird": "Small red bird",
  "orn-mitten": "Cheerful mitten",
  "orn-candle": "Cosy candle",
  "orn-bauble": "Zigzag bauble",
};

export const REACTIONS = [
  "Made me smile",
  "Laughed out loud",
  "Keeping this forever",
  "Delightfully strange",
];

export const ACHIEVEMENTS = [
  {
    id: "first-gift",
    name: "First Gift",
    art: "st-first-gift",
    how: "Unwrap your first present.",
    unlocks: "Northern lights postcard",
  },
  {
    id: "helper",
    name: "Santa’s Little Helper",
    art: "st-helper",
    how: "Send your first gift.",
    unlocks: "Vintage postal postcard",
  },
  {
    id: "mystery",
    name: "Mystery Maker",
    art: "st-mystery",
    how: "Send something mysterious.",
    unlocks: "Butter stars wrapping paper",
  },
  {
    id: "midnight",
    name: "Midnight Gift Maker",
    art: "st-midnight",
    how: "Send a gift after ten at night.",
    unlocks: null,
  },
  {
    id: "smiles",
    name: "Five Smiles Delivered",
    art: "st-smiles",
    how: "Send five gifts.",
    unlocks: null,
  },
  {
    id: "collector",
    name: "Christmas Collector",
    art: "st-collector",
    how: "Hang five ornaments on your tree.",
    unlocks: null,
  },
  {
    id: "elf",
    name: "The Thoughtful Elf",
    art: "st-elf",
    how: "Write a thank-you note.",
    unlocks: null,
  },
];

export const CHALLENGES = [
  "Make someone laugh today.",
  "Send a little encouragement.",
  "Create the strangest Christmas postcard imaginable.",
  "Write a thank-you note you have been putting off.",
  "Give an award for something nobody gives awards for.",
];

/** Santa's forgotten gift, picked from the player's first answer (kept on this device). */
export const WELCOME_GIFTS: {
  match: string;
  title: string;
  message: string;
  template: string;
  paper: string;
}[] = [
  {
    match: "",
    title: "The Midnight Debugger",
    message:
      "For the person who says just one more little fix and suddenly discovers it is three in the morning.\n\nMay your bugs be few, your ideas be endless, and your coffee always be warm.",
    template: "debugger",
    paper: "frost",
  },
  {
    match: "Reading",
    title: "The Last Chapter Club",
    message:
      "For the person who says just one more chapter and means four.\n\nMay your blanket be heavy, your mug be full, and your bookmark never fall out.",
    template: "house",
    paper: "frost",
  },
  {
    match: "Cooking",
    title: "The Midnight Taste Tester",
    message:
      "For the cook who tastes the sauce nine times to be sure.\n\nMay every recipe forgive you and every kitchen smell like cinnamon.",
    template: "santa",
    paper: "cream",
  },
  {
    match: "Exploring",
    title: "The Wrong Turn Award",
    message:
      "For the explorer whose best stories begin with a wrong turn.\n\nMay the next one lead somewhere with lights in the sky.",
    template: "aurora",
    paper: "forest",
  },
  {
    match: "Hanging",
    title: "The Loudest Carol",
    message:
      "For the friend who turns any room into a party of at least three.\n\nMay your choir always be slightly out of tune and entirely happy.",
    template: "animals",
    paper: "butter",
  },
  {
    match: "Doing",
    title: "The Gentle Art of Nothing",
    message:
      "For the brave soul who knows that doing nothing is a skill.\n\nMay nobody untangle you before you are ready.",
    template: "reindeer",
    paper: "rose",
  },
];

/** Copy and stamp artwork for the mailbox, one entry per kind of post. */
export const MAILBOX = {
  title: "Mailbox",
  lead: "Everything the Post Bird has carried to your door.",
  empty: "No post yet. The Post Bird is stretching her wings.",
  emptyHint: "Send a gift from the workshop and something may come back.",
  fresh: "Just in",
  earlier: "Earlier post",
  emailNote: "Email alerts are off. The club does not send its own emails yet.",
  sceneAlt:
    "A hedgehog standing on a goose posts a letter into a snowy red post box while a robin watches",
  kinds: {
    gift: { label: "Incoming gift", stamp: "st-first-gift" },
    thanks: { label: "Thank-you note", stamp: "st-elf" },
    reaction: { label: "Reaction", stamp: "st-smiles" },
    invite: { label: "Invitation", stamp: "st-mystery" },
    match: { label: "Match", stamp: "st-helper" },
    stamp: { label: "New stamp", stamp: "st-collector" },
  },
} as const;

/** Short progress messages keep players informed while scenes change. */
export const TRANSITION_COPY = {
  find: "Find My Missing Gift",
  finding: "Finding your present…",
  retry: "Your present is safe. Please try opening your tree again.",
  unwrapping: "A little Christmas magic is on its way…",
};

export const SOUND_MUTED_COPY = "Everything is quiet. Turn sound on whenever you like.";
