/** Defines the service contracts used by game features. */
/**
 * Typed service contracts. This first version implements them on this device
 * (src/game/store.ts, src/services/local-writer.ts). A server-backed version
 * (database with row-level policies, server-side matching, server-side AI) can
 * replace each one without touching the screens.
 */
import type {
  CardDesign,
  Club,
  Gift,
  GiftKind,
  Notice,
  Player,
  Recipient,
  Tone,
  Wrap,
} from "@/game/types";
import type { Assignments } from "@/game/matching";

export interface AuthService {
  currentUserId(): Promise<string | null>;
  signIn(email: string): Promise<void>;
  signOut(): Promise<void>;
}
export interface ProfileService {
  get(): Promise<Player | null>;
  save(profile: Pick<Player, "name" | "avatar">): Promise<void>;
}
/** Raw answers go in; only public-safe hints ever come out. */
export interface PersonalizationService {
  saveAnswers(answers: Record<string, string>): Promise<void>;
  hintsFor(recipientId: string): Promise<string[]>;
}
export interface ClubService {
  create(name: string, emblem: string): Promise<Club>;
  join(code: string): Promise<Club | null>;
  list(): Promise<Club[]>;
}
export interface MatchingService {
  /** Must run on the server in production; assignments stay private to each giver. */
  startRound(scopeId: string): Promise<Assignments | null>;
  myRecipient(scopeId: string): Promise<Recipient | null>;
  recoverAbandoned(scopeId: string): Promise<void>;
}
export interface ExchangeRoundService {
  joinWorldwide(): Promise<"waiting" | "matched">;
  leaveWorldwide(): Promise<void>;
}
export interface GiftDraft {
  kind: GiftKind;
  tone: Tone;
  title: string;
  message: string;
  design: CardDesign;
  wrap: Wrap;
}
export interface GiftService {
  /** Idempotent per assignment so a gift can never be sent twice. */
  send(assignmentId: string, draft: GiftDraft): Promise<Gift>;
  received(): Promise<Gift[]>;
  sent(): Promise<Gift[]>;
  open(giftId: string): Promise<void>;
}
export interface ReactionService {
  react(giftId: string, reaction: string): Promise<void>;
  thank(giftId: string, note: string): Promise<void>;
}
export interface NotificationService {
  list(): Promise<Notice[]>;
  markRead(): Promise<void>;
  setEmailAlerts(enabled: boolean): Promise<void>;
}
export interface AchievementService {
  earned(): Promise<Record<string, string>>;
}
/** AI provider boundary: swap the implementation (for example a server-side Gemini call) freely. */
export interface GiftWriter {
  suggest(input: {
    kind: GiftKind;
    tone: Tone;
    recipientName: string;
    hints: string[];
  }): Promise<{ title: string; message: string }[]>;
  restyle(message: string, style: "funnier" | "sweeter"): Promise<string>;
}

/** Structured concepts remain behind a server-only writer boundary. */
export interface GiftConceptWriter {
  concepts(input: {
    hints: string[];
    mood: import("@/lib/gift-concepts").GiftMood;
  }): Promise<import("@/lib/gift-concepts").GiftConcept[]>;
}
