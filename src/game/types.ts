export type Tone = "sweet" | "funny" | "chaotic" | "wholesome" | "mysterious" | "dramatic";
export type GiftKind = "postcard" | "letter" | "award" | "fortune" | "encouragement" | "surprise";

export interface CardDesign {
  template: string;
  paper: string;
  font: "hand" | "type";
  stamp: string;
  stickers: string[];
  border: string;
}
export interface Wrap {
  paper: string;
  ribbon: string;
  tag: string;
  seal: string;
  sticker: string | null;
}
export interface Gift {
  /** Authoritative receipt status for sent gifts; separate from the sender’s own preview. */
  recipientOpenedAt?: string | null;
  parcel?: import("@/content/wrapping").WrapLook;
  senderLook?: import("@/content/avatar").AvatarLook | null;
  id: string;
  title: string;
  message: string;
  kind: GiftKind;
  tone: Tone;
  design: CardDesign;
  wrap: Wrap;
  fromName: string;
  toName: string;
  direction: "in" | "out";
  /** welcome = Santa's one-time gift; everything else in this version is a labelled simulation. */
  source: "welcome" | "demo" | "club";
  simulated: boolean;
  createdAt: string;
  number: number;
  ornament: string;
  openedAt: string | null;
  pos: { x: number; y: number } | null;
  reactions: string[];
  thankYou: string | null;
}
export interface Notice {
  id: string;
  kind: "gift" | "thanks" | "reaction" | "invite" | "match" | "stamp";
  text: string;
  at: string;
  read: boolean;
}
export interface Member {
  id: string;
  name: string;
  avatar: string;
  ready: boolean;
  demo: boolean;
}
export interface Club {
  id: string;
  code: string;
  name: string;
  emblem: string;
  members: Member[];
  round: number;
  assignments: Record<string, string> | null;
  history: Record<string, string[]>;
  sent: string[];
  guessing: boolean;
}
export interface Player {
  name: string;
  avatar: string;
  /** Private: only ever handed to the personalization service, never shown to other players. */
  answers: Record<string, string>;
}
export interface Recipient {
  id: string;
  name: string;
  avatar: string;
  /** Public-safe hints derived by the personalization service; never raw answers. */
  hints: string[];
  demo: boolean;
  clubId: string | null;
}
export interface Pending {
  at: number;
  gift: Gift | null;
  notice: Notice;
  reactTo: string | null;
  reaction: string | null;
}
export interface GameState {
  albumSeen?: string[] | undefined;
  parcelDrafts?: Record<string, import("@/content/wrapping").WrapLook> | undefined;
  mode: "none" | "demo" | "player";
  player: Player | null;
  welcomeSeen: boolean;
  welcomeClaimed: boolean;
  gifts: Gift[];
  notices: Notice[];
  clubs: Club[];
  stamps: Record<string, string>;
  settings: {
    /** Master switch. Off until the player turns sound on. */
    sound: boolean;
    music: boolean;
    sfx: boolean;
    /** 0 to 1 */
    musicVolume: number;
    /** 0 to 1 */
    sfxVolume: number;
    calm: boolean;
    emailAlerts: boolean;
  };
  exchange: "idle" | "waiting";
  assignment: Recipient | null;
  pending: Pending[];
  counter: number;
  challenges: Record<string, boolean>;
  justHung: string | null;
}
