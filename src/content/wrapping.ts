import { TEMPLATES, PAPERS, BORDERS } from "@/content/christmas";
/** Gift wrapping preview: every card, paper, ribbon, bow, tag, seal and sprig option, plus copy (design preview). */

export type WrapLook = {
  title?: string | undefined;
  /** Painted postcard scene; missing on older saved parcels. */
  illustration?: string | undefined;
  cardBackground?: string | undefined;
  cardPattern?: string | undefined;
  cardBorder?: string | undefined;
  /** Optional for parcels saved before letter-and-ornament gifting. */
  ornament?: string | undefined;
  postage?: string | undefined;
  card: string;
  message: string;
  paper: string;
  ribbon: string;
  bow: string;
  tag: string;
  seal: string;
  sprig: string;
};

export const CARD_STYLES = [
  { id: "folded", label: "Folded card", art: "sv-candles" },
  { id: "airmail", label: "Airmail letter", art: "sv-postbox" },
  { id: "postcard", label: "Picture postcard", art: "sv-window" },
];

/** Wrapping papers. `pattern` names the drawing in Parcel.tsx. */
export const PAPER_STYLES = [
  { id: "kraft", label: "Brown kraft" },
  { id: "gingham", label: "Red gingham" },
  { id: "fairisle", label: "Fair Isle knit" },
  { id: "holly", label: "Holly sprigs" },
  { id: "music", label: "Carol sheet music" },
  { id: "snowflake", label: "Blue snowflakes" },
  { id: "starry", label: "Gold stars on pine" },
  { id: "candy", label: "Candy stripe" },
  { id: "pastel", label: "Pastel ink bows" },
];

export const RIBBON_STYLES = [
  { id: "satin", label: "Red satin" },
  { id: "twine", label: "Baker's twine" },
  { id: "string", label: "Plain string" },
  { id: "velvet", label: "Green velvet" },
  { id: "gold", label: "Gold ribbon" },
];

export const BOW_STYLES = [
  { id: "classic", label: "Classic bow" },
  { id: "knot", label: "String knot" },
  { id: "rosette", label: "Rosette" },
  { id: "double", label: "Double loop" },
];

export const TAG_STYLES = [
  { id: "luggage", label: "Luggage tag" },
  { id: "round", label: "Round tag" },
  { id: "star", label: "Star tag" },
];

export const SEAL_STYLES = [
  { id: "red", label: "Red wax · star" },
  { id: "pine", label: "Pine wax · tree" },
  { id: "gold", label: "Gold wax · holly" },
  { id: "blue", label: "Frost wax · snowflake" },
];

export const SPRIGS = [
  { id: "none", label: "Nothing tucked in" },
  { id: "holly", label: "Holly" },
  { id: "pinecone", label: "Pine cone" },
  { id: "candycane", label: "Candy cane" },
  { id: "orange", label: "Orange and cinnamon" },
];

export const DEFAULT_WRAP: WrapLook = {
  card: "folded",
  message: "A little something for the coldest week of the year. Open it with a warm drink.",
  paper: "kraft",
  ribbon: "twine",
  bow: "classic",
  tag: "luggage",
  seal: "red",
  sprig: "holly",
};

export const WRAP_STEPS = [
  { id: "card", label: "1 · Card" },
  { id: "paper", label: "2 · Paper" },
  { id: "ribbon", label: "3 · Ribbon & bow" },
  { id: "tag", label: "4 · Tag & seal" },
] as const;

export const WRAPPING_COPY = {
  banner: "Design preview for review. Nothing is saved or sent from this page.",
  kicker: "The wrapping table",
  title: "Wrap it like you mean it",
  lead: "Write a card, choose the paper and tie it up with string. Your recipient sees all of it before they open the present.",
  message: "Your message",
  messageHint: "Up to 300 characters. Your name is never added; you stay a secret Santa.",
  cardPreview: "Inside the card",
  to: "To",
  toName: "someone lovely",
  from: "From",
  fromName: "a secret Santa",
  wrap: "Wrap it up",
  wrapping: [
    "Folding the paper…",
    "Tying the string…",
    "Making the bow…",
    "Hanging the tag…",
    "Pressing the seal…",
  ],
  wrapped: "Wrapped and sealed. In this preview it goes nowhere.",
  again: "Unwrap and change it",
  bare: "An unwrapped box, waiting",
  next: "Next",
  back: "Back",
};

/** Real gifts start with the actual ornament, before their letter and wrapping. */
export const GIFT_WRAP_STEPS = [
  { id: "gift", label: "Choose a gift" },
  { id: "picture", label: "Pick a postcard picture" },
  { id: "background", label: "Make the card yours" },
  { id: "letter", label: "Write your letter" },
  { id: "paper", label: "Choose wrapping paper" },
  { id: "ribbon", label: "Tie a ribbon and bow" },
  { id: "tag", label: "Add a tag and seal" },
  { id: "review", label: "Check and send your gift" },
] as const;
export const CARD_BACKGROUNDS = PAPERS;
export const CARD_BORDERS = BORDERS;
export const CARD_PATTERNS = [
  { id: "plain", label: "Plain paper" },
  { id: "snow", label: "Falling snow" },
  { id: "stars", label: "Little stars" },
  { id: "bows", label: "Tiny bows" },
];
export const GIFT_PREVIEW_COPY = {
  step: (current: number, total: number) => `Step ${current} of ${total}`,
  guideLead: "Start with a little gift. We’ll take it one step at a time.",
  nextReview: "Review my gift",
  previewReview: "Check your gift",
  background: "Background colour",
  pattern: "Background design",
  border: "Card edge",
  backgroundLead: "Choose a colour, a little pattern and an edge for your postcard.",
  letterLead: "Write a little Christmas wish. You can ask for ideas, then make the words your own.",
  reviewLead: "Check your ornament and both sides of your card. Wrap them up when you are happy.",
  giftTitle: "A little gift for their tree",
  giftLead:
    "Choose an ornament they can hang on their Christmas tree. Your personal letter goes inside the same present.",
  selected: "Inside your present",
  seePreview: "See my present",
  includes: "A tree ornament and your personal letter",
  change: "Change the ornament",
  illustration: "Choose your postcard picture",
  illustrationLead:
    "The same painted Christmas cards you know from the Workshop, plus new little stories.",
  cardPreview: "Your postcard",
  previewTitle: "A little Christmas wish",
  previewFrom: "A secret Santa",
  previewTo: "Someone lovely",
  format: "Card style",
};

export const POSTCARD_PICTURES = TEMPLATES;

/** Old parcels keep their format, but now receive a full painted scene too. */
export function postcardPicture(look: Pick<WrapLook, "card" | "illustration">) {
  const fallback = look.card === "airmail" ? "postal" : look.card === "postcard" ? "house" : "tree";
  return (
    POSTCARD_PICTURES.find((picture) => picture.id === (look.illustration ?? fallback)) ??
    POSTCARD_PICTURES[0]!
  );
}
