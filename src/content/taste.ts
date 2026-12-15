/** Private taste conversation, matching the game's existing handwritten questions. */
export const TASTE_COPY = {
  title: "A little chat with the elves", lead: "A few playful questions help the elves make your gifts feel like you. Skip any you like.",
  privacy: "These answers stay private. Other players see only broad interests, never your answers or personal stories.",
  save: "Seal my answers", saving: "Putting your answers in the private drawer…", saved: "Your answers are safely in the elves’ private drawer.",
  own: "Or tell the elves in your own words", hint: "Up to 300 characters. Please leave out contact details.",
  error: "The drawer would not close. Your answers are still here; try again.",
  setup: "The private drawer is waiting for its database setup. Nothing has been shared.",
  loading: "Finding your private answers…", signIn: "Your private drawer needs a passport", open: "My gift tastes", skip: "Leave this one unanswered",
};
/** Only these broad, pre-approved phrases may be shown to another player. */
export const PUBLIC_TASTE_TAGS = ["books", "cozy evenings", "gaming", "cooking", "exploring", "friends", "quiet time", "funny surprises", "heartfelt messages", "creative surprises", "unusual surprises", "Christmas lights", "music"] as const;
export const ANSWER_HINTS: Record<string, readonly string[]> = {
  "Reading with hot chocolate": ["books", "cozy evenings"], "Gaming until midnight": ["gaming"],
  "Cooking something delicious": ["cooking"], "Exploring somewhere new": ["exploring"],
  "Hanging out with friends": ["friends"], "Doing absolutely nothing": ["quiet time"],
  "Something hilarious": ["funny surprises"], "Something meaningful": ["heartfelt messages"],
  "Something creative": ["creative surprises"], "Something strange": ["unusual surprises"],
  "A chaotic string of lights": ["Christmas lights"], "A cozy candle": ["cozy evenings"],
  "Sing every word, loudly": ["music"], "Hum and pretend I know it": ["music"],
};
