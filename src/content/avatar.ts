/** Portrait studio content: every option, pigment and line of copy for the avatar builder (design preview). */

import { AVATARS } from "./christmas";

/** One player's portrait, as a plain record of option ids. This is the proposed saved shape. */
export type AvatarLook = {
  character?: string;
  skin: string;
  face?: string;
  hair: string;
  hairColor: string;
  mood: string;
  jumper: string;
  hat: string;
  glasses: string;
  extras: string[];
  backdrop: string;
};

/** Gouache pigments used by the portrait artwork. Kept here so a re-skin swaps one table. */
export const PIGMENT = {
  cream: "#F6ECDD", creamInk: "#B9A58A",
  red: "#C92B3C", redInk: "#8E1C2A",
  coral: "#E95D4E",
  forest: "#294D3B", forestInk: "#1B3327", pine: "#527058",
  blue: "#A9C4D4", blueInk: "#5F8296", navy: "#3F5F7A",
  pink: "#EFA9B4", pinkInk: "#C76B7C",
  gold: "#D9A441", goldInk: "#A9782A",
  butter: "#E9C681",
  brown: "#8A5A3A", brownInk: "#5E3B24",
  ginger: "#C98A4B",
  ink: "#302B27",
  sky: "#CFDFE6", night: "#243B4C", parchment: "#EADBC4",
};

export const SKINS = [
  { id: "s1", label: "Tone 1", fill: "#F7DCC8", ink: "#C48F78", cheek: "#EE9C9C" },
  { id: "s2", label: "Tone 2", fill: "#EFC6A4", ink: "#B8805E", cheek: "#E88C86" },
  { id: "s3", label: "Tone 3", fill: "#DDA87E", ink: "#A06A45", cheek: "#DD7B6E" },
  { id: "s4", label: "Tone 4", fill: "#BC8058", ink: "#7E4D30", cheek: "#C9604F" },
  { id: "s5", label: "Tone 5", fill: "#93603F", ink: "#5C3722", cheek: "#B85243" },
  { id: "s6", label: "Tone 6", fill: "#6A4330", ink: "#3A2318", cheek: "#A5463C" },
];

export const HAIR_COLORS = [
  { id: "ink", label: "Ink black", fill: "#35302E", ink: "#191615" },
  { id: "chestnut", label: "Chestnut", fill: "#74452D", ink: "#47281A" },
  { id: "copper", label: "Copper", fill: "#BC5A30", ink: "#84391B" },
  { id: "golden", label: "Golden", fill: "#DDAE4E", ink: "#A9782A" },
  { id: "silver", label: "Silver", fill: "#D2CEC6", ink: "#8F8A82" },
  { id: "candy", label: "Candy pink", fill: "#EC9FAC", ink: "#C06577" },
];

export const FACE_SHAPES = [
  { id: "soft", label: "Soft oval" },
  { id: "angular", label: "Defined jaw" },
  { id: "round", label: "Round face" },
];

export const FACIAL_HAIR = [
  { id: "none", label: "Clean shaven" },
  { id: "stubble", label: "Light stubble" },
  { id: "moustache", label: "Moustache" },
  { id: "beard", label: "Beard" },
];

export const CHARACTER_LOOKS = [
  ...AVATARS,
  { id: "av-rabbit", label: "Christmas bunny" },
  { id: "av-dragon", label: "Little dragon" },
  { id: "av-unicorn", label: "Holly unicorn" },
  { id: "av-cat", label: "Jingle-bell kitten" },
  { id: "av-deer-ink", label: "Doodle reindeer" },
  { id: "av-fairy-ink", label: "Snow fairy" },
  { id: "av-hare-ink", label: "Doodle bunny" },
  { id: "av-fairy-sketch", label: "Little fairy" },
  { id: "av-deer-sketch", label: "Jolly reindeer" },
  { id: "av-hare-sketch", label: "Elf bunny" },
];
export const CHARACTER_OPTIONS = [{ id: "person", label: "Person" }, ...CHARACTER_LOOKS];
export const STARTING_LOOKS: { id: string; label: string; patch: Partial<AvatarLook> }[] = [
  { id: "male", label: "Male look", patch: { character: "person", face: "angular", hair: "quiff", hat: "none", extras: [] } },
  { id: "female", label: "Female look", patch: { character: "person", face: "soft", hair: "bob", hat: "none", extras: [] } },
  { id: "characters", label: "Christmas characters", patch: { character: "av-mouse" } },
];

export const HAIRS = [
  { id: "quiff", label: "Short quiff" },
  { id: "buzz", label: "Buzz cut" },
  { id: "shortcurls", label: "Short curls" },
  { id: "sidepart", label: "Short side part" },
  { id: "bob", label: "Bob and fringe" },
  { id: "crop", label: "Side sweep" },
  { id: "curls", label: "Big curls" },
  { id: "long", label: "Long and loose" },
  { id: "bun", label: "Top knot" },
  { id: "braids", label: "Two braids" },
  { id: "puffs", label: "Puffs" },
  { id: "none", label: "No hair" },
];

export const MOODS = [
  { id: "smile", label: "Smile" },
  { id: "grin", label: "Big grin" },
  { id: "wink", label: "Wink" },
  { id: "wow", label: "Surprised" },
  { id: "cosy", label: "Cosy" },
];

export const JUMPERS = [
  { id: "fairisle", label: "Toasty Fair Isle" },
  { id: "tree", label: "Little tree" },
  { id: "baubles", label: "Bauble garland" },
  { id: "stripes", label: "Candy stripes" },
  { id: "snow", label: "First snow" },
  { id: "hearts", label: "Butter hearts" },
  { id: "ginger", label: "Gingerbread" },
  { id: "cardigan", label: "Granny cardigan" },
  { id: "reindeer", label: "Rudolph knit" },
  { id: "presents", label: "Pile of presents" },
];

export const HATS = [
  { id: "none", label: "No hat" },
  { id: "bobble", label: "Bobble hat" },
  { id: "santa", label: "Santa hat" },
  { id: "antlers", label: "Antlers" },
  { id: "earmuffs", label: "Earmuffs" },
  { id: "beret", label: "Beret" },
  { id: "crown", label: "Cracker crown" },
  { id: "elf", label: "Elf hat" },
  { id: "wreath", label: "Holly wreath" },
  { id: "pudding", label: "Pudding hat" },
];

export const GLASSES = [
  { id: "none", label: "No glasses" },
  { id: "round", label: "Round" },
  { id: "square", label: "Square" },
  { id: "cat", label: "Cat-eye" },
  { id: "half", label: "Half-moons" },
];

/** Extras combine freely; a player may wear several at once. */
export const EXTRAS = [
  { id: "scarf", label: "Knitted scarf" },
  { id: "bow", label: "Ribbon bow" },
  { id: "earrings", label: "Star earrings" },
  { id: "holly", label: "Holly pin" },
  { id: "freckles", label: "Freckles" },
  { id: "moustache", label: "Moustache" },
  { id: "beard", label: "Beard" },
  { id: "stubble", label: "Light stubble" },
  { id: "nose", label: "Rudolph nose" },
  { id: "bells", label: "Jingle bell collar" },
  { id: "tinsel", label: "Gold tinsel" },
  { id: "snowflakes", label: "Snow in your hair" },
  { id: "mistletoe", label: "Mistletoe" },
  { id: "cocoa", label: "Mug of cocoa" },
];

/** The painted scene behind the portrait inside its stamp. */
export const BACKDROPS = [
  { id: "plain", label: "Plain paper" },
  { id: "snow", label: "Falling snow" },
  { id: "wreath", label: "Front-door wreath" },
  { id: "lights", label: "Fairy lights" },
  { id: "pines", label: "Snowy pines" },
];

export const DEFAULT_LOOK: AvatarLook = { face: "soft", skin: "s2", hair: "bob", hairColor: "chestnut", mood: "smile", jumper: "fairisle", hat: "none", glasses: "none", extras: [], backdrop: "plain" };

/** Example portraits for the design review. Invented characters, never shown as real players. */
export const SAMPLE_LOOKS: { name: string; hello: string; look: AvatarLook }[] = [
  { name: "Juniper", hello: "Collects mugs. Owns one plant.", look: { skin: "s2", hair: "bob", hairColor: "copper", mood: "smile", jumper: "fairisle", hat: "none", glasses: "round", extras: ["freckles", "snowflakes"], backdrop: "snow" } },
  { name: "Otis", hello: "Will trade socks for biscuits.", look: { face: "angular", skin: "s5", hair: "quiff", hairColor: "ink", mood: "grin", jumper: "tree", hat: "none", glasses: "none", extras: ["scarf", "cocoa"], backdrop: "pines" } },
  { name: "Marlowe", hello: "", look: { skin: "s4", hair: "curls", hairColor: "ink", mood: "wink", jumper: "reindeer", hat: "none", glasses: "cat", extras: ["earrings", "tinsel"], backdrop: "lights" } },
  { name: "Greta", hello: "Knits faster than she talks.", look: { skin: "s1", hair: "bun", hairColor: "silver", mood: "cosy", jumper: "cardigan", hat: "none", glasses: "half", extras: ["bow", "mistletoe"], backdrop: "wreath" } },
  { name: "Bram", hello: "", look: { face: "angular", skin: "s3", hair: "none", hairColor: "chestnut", mood: "wow", jumper: "ginger", hat: "antlers", glasses: "square", extras: ["beard", "nose", "bells"], backdrop: "snow" } },
  { name: "Pixie", hello: "Still believes. Obviously.", look: { skin: "s6", hair: "puffs", hairColor: "candy", mood: "grin", jumper: "presents", hat: "elf", glasses: "none", extras: ["holly", "earrings"], backdrop: "lights" } },
];

export const STUDIO_COPY = {
  banner: "Design preview for review. Nothing on this page is saved to an account.",
  kicker: "North Pole portrait studio",
  title: "Draw yourself in",
  lead: "Pick a face, a jumper and anything silly you like. This is how other Santas will see you.",
  startingLooks: "Start with a look",
  startingNote: "Dress up a person, or pick a little Christmas friend.",
  characters: "Christmas characters",
  characterNote: "Painted friends and little ink doodles. Pick your favourite, then choose a background.",
  characterLabel: "Christmas friend",
  characterBackdrop: "Pick a background",
  faceShape: "Face shape",
  facialHair: "Facial hair",
  samples: "Sample looks",
  samplesNote: "Invented examples. Tap one to try it on.",
  shuffle: "Surprise me",
  stamp: "Stamp my passport",
  stamped: "Stamped. In this preview nothing is saved yet.",
  appears: "Where your portrait shows up",
  passport: "On your passport",
  gift: "Beside a gift",
  giftNote: "Your portrait stays hidden until the present is unwrapped.",
  small: "At small sizes",
  bio: "Add a little hello (optional)",
  bioHint: "One line, shown under your name. Leave it empty if you prefer.",
  noBio: "No hello yet, and that is fine.",
};

export const STUDIO_TABS = [
  { id: "skin", label: "Skin" },
  { id: "hair", label: "Hair" },
  { id: "mood", label: "Face" },
  { id: "jumper", label: "Jumper" },
  { id: "hat", label: "Hat" },
  { id: "glasses", label: "Glasses" },
  { id: "extras", label: "Extras" },
  { id: "backdrop", label: "Backdrop" },
] as const;

export const ACCOUNT_STUDIO_COPY = {
  banner: "Your account portrait. Stamp your passport to save it across devices.",
  stamped: "Saved and stamped. Your passport is up to date.",
  saving: "The elves are saving your portrait…",
  error: "Your portrait could not be saved. Your choices are still here; please try again.",
  setup: "The portrait desk is waiting for its database setup. Your choices are still here.",
  loading: "Finding your portrait…",
  signIn: "Sign in to keep your Christmas portrait",
  signInNote: "Your portrait is saved to your own account. The sample studio is still available to try.",
  open: "Customize my portrait",
  nameRequired: "Please add a name to your passport before stamping it.",
};
