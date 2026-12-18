/** Gift wrapping preview: every card, paper, ribbon, bow, tag, seal and sprig option, plus copy (design preview). */

export type WrapLook = {
  title?: string | undefined;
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
