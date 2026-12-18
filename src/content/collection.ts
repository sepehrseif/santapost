/** Stamp album preview: the collectible stamp series, ink postmarks and copy (design preview). */

export type CollectibleStamp = { id: string; name: string; art: string; value: string; how: string; story: string };

export const STAMP_SERIES: { id: string; name: string; note: string; stamps: CollectibleStamp[] }[] = [
  {
    id: "winter-post",
    name: "Winter Post series",
    note: "Stamps from the journey a present makes.",
    stamps: [
      { id: "robin", name: "The Early Robin", art: "sv-robin", value: "5", how: "Open your first present", story: "First bird at the window, first present of the year." },
      { id: "postbox", name: "Snowy Post Box", art: "sv-postbox", value: "10", how: "Send your first present", story: "Somewhere a letter is tumbling into the dark, on its way." },
      { id: "sleigh", name: "Overloaded Sleigh", art: "sv-sleigh", value: "25", how: "Wrap three presents", story: "Santa insists it is not too full. It is too full." },
      { id: "parcel", name: "String and Holly", art: "sv-parcel", value: "30", how: "Tie a present with string", story: "The best parcels look like someone's hands made them." },
      { id: "reindeer", name: "Jingling Reindeer", art: "sv-reindeer", value: "40", how: "Join a club", story: "Heard before seen, every single time." },
      { id: "star", name: "Shooting Star Mail", art: "sv-star", value: "50", how: "Let Santa choose for you", story: "Stella delivers the ones that cannot wait." },
    ],
  },
  {
    id: "cosy-cottage",
    name: "Cosy Cottage series",
    note: "Stamps for the warm, small things.",
    stamps: [
      { id: "cocoa", name: "Cocoa Break", art: "sv-cocoa", value: "5", how: "Write a thank-you note", story: "Two marshmallows is a minimum, not a maximum." },
      { id: "mittens", name: "Lost Mittens", art: "sv-mittens", value: "10", how: "Send a reaction to a present", story: "Found on the string, exactly where they always were." },
      { id: "fox", name: "Fox on an Errand", art: "sv-fox", value: "15", how: "Choose a mystery recipient", story: "He knows the way. He will not tell you the way." },
      { id: "candles", name: "Candle Tree", art: "sv-candles", value: "25", how: "Hang five ornaments", story: "Lit one by one, by someone with a steady hand." },
      { id: "gingerbread", name: "Gingerbread Lodge", art: "sv-gingerbread", value: "30", how: "Decorate your tree", story: "The roof has been nibbled. Nobody admits to it." },
      { id: "window", name: "Wreath in the Window", art: "sv-window", value: "50", how: "Unwrap a present from a club", story: "A warm room, a full table, a door left open." },
    ],
  },
];

/** Ink cancellation marks that land on letters; they are collected alongside the stamps. */
export const POSTMARKS = [
  { id: "north-pole", top: "NORTH POLE", center: "1 DEC", bottom: "SORTING OFFICE" },
  { id: "first-snow", top: "FIRST SNOW", center: "★", bottom: "WINTER POST" },
  { id: "sleigh-mail", top: "SLEIGH MAIL", center: "24 DEC", bottom: "PRIORITY" },
  { id: "club-post", top: "CLUB POST", center: "♥", bottom: "DELIVERED" },
];

export const ALBUM_COPY = {
  banner: "Design preview for review. The sample album shows invented progress; nothing is saved.",
  kicker: "Stamp album",
  title: "A stamp for every little magic",
  lead: "Every present you wrap, send or open leaves a stamp behind. There are no streaks to keep and nothing is ever taken away.",
  sample: "Sample album",
  empty: "Start empty",
  of: (n: number, total: number) => `${n} of ${total} collected`,
  howTo: "How to find it",
  collected: "Collected",
  newMark: "New",
  denomination: "North Pole",
  arriveTitle: "How a new stamp arrives",
  arriveLead: "A stamp travels in its own little envelope. You open it, read where it came from and hinge it into the album yourself.",
  arrive: "Show a stamp arriving",
  arriveDone: "Every stamp in this series is already here. Try the empty album.",
  open: "Open the envelope",
  hinge: "Hinge it into my album",
  envelopeFor: "For your album",
  postmarks: "Ink postmarks",
  postmarksLead: "Cancellation marks are collected too: each one lands on a letter you send or receive.",
  detailClose: "Back to the album",
  arrivedOn: "Arrived",
};

export const ACCOUNT_ALBUM_COPY = {
  banner: "These are the stamps you earn by sharing gifts with other Santas.",
  title: "Stamps you earn",
  lead: "A little thank-you for sharing gifts with other Santas. Tap an empty spot to see how to earn its stamp. Your bought stamps are kept above.",
  arrive: "Open a new stamp",
  arriveDone: "No new stamps yet. Make a little magic to earn your next one.",
  sample: "Sample print",
  postmarksLead: "Decorative ink samples from the North Pole post office. These are not earned awards.",
};
