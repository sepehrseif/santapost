/** Keeps local demo progress, saves it, and notifies screens when it changes. */
import { useSyncExternalStore } from "react";
import { ACHIEVEMENTS, TEMPLATES, WELCOME_GIFTS } from "@/content/christmas";
import { ACCOUNT_WELCOME, WELCOME_NOTICE } from "@/content/welcome";
import { DEMO_MEMBERS, DEMO_RECIPIENTS, DEMO_REPLIES } from "@/content/samples";
import { freeSlot } from "./tree-slots";
import { matchRound } from "./matching";
import type { CardDesign, Club, GameState, Gift, Notice, Player, Recipient, Wrap } from "./types";
import type { GiftDraft } from "@/services/interfaces";

const KEY = "santas-surprise-club.v1";

export const initialState: GameState = {
  mode: "none",
  player: null,
  welcomeSeen: false,
  welcomeClaimed: false,
  gifts: [],
  notices: [],
  clubs: [],
  stamps: {},
  // New visitors hear the club after their first gesture; saved mute choices override this.
  settings: { sound: true, music: true, sfx: true, musicVolume: 0.4, sfxVolume: 0.7, calm: false, emailAlerts: false },
  exchange: "idle",
  assignment: null,
  pending: [],
  counter: 0,
  challenges: {},
  justHung: null,
};

let state = initialState;
let loaded = false;
let account: { userId: string; state: GameState } | null = null;
const accountListeners = new Set<(state: GameState) => void>();
/** The guest remains untouched when an account is opened or closed. */
export function connectAccount(userId: string, value: GameState) {
  account = { userId, state: value };
  listeners.forEach((l) => l());
}
export function disconnectAccount() {
  account = null; remoteIds.clear(); remoteHandler = null; accountRefresh = null;
  listeners.forEach((l) => l());
}
export function onAccountChange(listener: (state: GameState) => void) {
  accountListeners.add(listener);
  return () => { accountListeners.delete(listener); };
}
export type RemoteGiftAction = { giftId: string; action: "open" } | { giftId: string; action: "react" | "thank"; value: string };
let remoteIds = new Set<string>();
let remoteHandler: ((action: RemoteGiftAction) => Promise<void>) | null = null;
export function connectRemoteGifts(ids: string[], handler: (action: RemoteGiftAction) => Promise<void>) { remoteIds = new Set(ids); remoteHandler = handler; }
let accountRefresh: (() => Promise<void>) | null = null;
export function registerAccountRefresh(refresh: () => Promise<void>) { accountRefresh = refresh; }
export async function refreshAccountCollection() { await accountRefresh?.(); }
export function isAccountActive() { return account !== null; }

const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<GameState>;
      // Settings merge key by key so progress saved before a setting existed still gets its default.
      state = { ...initialState, ...saved, settings: { ...initialState.settings, ...saved.settings } };
    }
  } catch {
    state = initialState;
  }
}
function set(fn: (s: GameState) => GameState) {
  load();
  if (account) {
    const next = award(fn(account.state));
    if (next === account.state) return;
    account = { ...account, state: next };
    // Account edits have their own recovery copy, never the guest's storage key.
    try { window.localStorage.setItem(`${KEY}.account.${account.userId}`, JSON.stringify(next)); } catch { /* keep in memory */ }
    listeners.forEach((l) => l());
    accountListeners.forEach((l) => l(next));
    return;
  }
  state = award(fn(state));
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep playing in memory */
  }
  listeners.forEach((l) => l());
}
export function getState() {
  load();
  return account?.state ?? state;
}
export function useGame(): GameState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getState,
    () => initialState,
  );
}

const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const notice = (kind: Notice["kind"], text: string): Notice => ({ id: uid(), kind, text, at: now(), read: false });

export { SLOTS, freeSlot } from "./tree-slots";

/** Pure: which stamps the current state has earned. */
export function earnedStamps(s: GameState): string[] {
  const sent = s.gifts.filter((g) => g.direction === "out");
  const hung = s.gifts.filter((g) => g.direction === "in" && g.openedAt);
  const out: string[] = [];
  if (hung.length >= 1) out.push("first-gift");
  if (sent.length >= 1) out.push("helper");
  if (sent.some((g) => g.tone === "mysterious" || g.kind === "fortune")) out.push("mystery");
  if (sent.some((g) => { const h = new Date(g.createdAt).getHours(); return h >= 22 || h < 5; })) out.push("midnight");
  if (sent.length >= 5) out.push("smiles");
  if (hung.length >= 5) out.push("collector");
  if (s.gifts.some((g) => g.thankYou)) out.push("elf");
  return out;
}
function award(s: GameState): GameState {
  const fresh = earnedStamps(s).filter((id) => !s.stamps[id]);
  if (!fresh.length) return s;
  const stamps = { ...s.stamps };
  const notices = [...s.notices];
  for (const id of fresh) {
    stamps[id] = now();
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    notices.unshift(notice("stamp", `A new stamp for your collection: ${a?.name ?? id}.`));
  }
  return { ...s, stamps, notices };
}

const DEFAULT_WRAP: Wrap = { paper: "stripes", ribbon: "red", tag: "For you", seal: "red", sticker: null };
const design = (template: string, paper: string): CardDesign => ({ template, paper, font: "hand", stamp: "st-collector", stickers: [], border: "none" });

function makeGift(s: GameState, g: Partial<Gift> & Pick<Gift, "title" | "message" | "design" | "fromName" | "toName" | "direction" | "source" | "ornament">): Gift {
  return {
    id: uid(), kind: "postcard", tone: "sweet", wrap: DEFAULT_WRAP, simulated: g.source !== "welcome",
    createdAt: now(), number: 1225 + s.counter, openedAt: null, pos: null, reactions: [], thankYou: null, ...g,
  };
}

export const actions = {
  hingeAlbumStamp(id: string) { set((s) => ({ ...s, albumSeen: [...new Set([...(s.albumSeen ?? []), id])] })); },
  saveParcelDraft(assignmentId: string, look: import("@/content/wrapping").WrapLook | null) {
    set((s) => { const drafts = { ...s.parcelDrafts }; if (look) drafts[assignmentId] = look; else delete drafts[assignmentId]; return { ...s, parcelDrafts: drafts }; });
  },
  startDemo() {
    set((s) => (s.mode === "player" ? s : { ...s, mode: "demo", player: s.player ?? { name: "Guest", avatar: "av-fox", answers: {} }, assignment: s.assignment ?? (DEMO_RECIPIENTS[0] as Recipient) }));
  },
  startPlayer() {
    set((s) => ({ ...s, mode: "player" }));
  },
  savePlayer(p: Player) {
    set((s) => ({ ...s, mode: s.mode === "none" ? "player" : s.mode, player: p }));
  },
  seeWelcome() {
    set((s) => ({ ...s, welcomeSeen: true }));
  },
  /** Santa's one-time welcome gift. Separate from gifts exchanged with players. */
  claimWelcome() {
    set((s) => {
      if (s.welcomeClaimed) return s;
      if (s.gifts.some((g) => g.source === "welcome")) return { ...s, welcomeSeen: true, welcomeClaimed: true };
      const first = Object.values(s.player?.answers ?? {})[0] ?? "";
      const pick = account ? ACCOUNT_WELCOME : WELCOME_GIFTS.find((w) => w.match && first.startsWith(w.match)) ?? (WELCOME_GIFTS[0] as (typeof WELCOME_GIFTS)[number]);
      const t = TEMPLATES.find((x) => x.id === pick.template);
      const gift = makeGift(s, {
        ...(account ? { id: `santa-welcome-${account.userId}` } : {}),
        title: pick.title, message: pick.message, design: design(pick.template, pick.paper), fromName: "Santa",
        toName: s.player?.name ?? "Friend", direction: "in", source: "welcome", ornament: t?.ornament ?? "orn-bauble",
        wrap: { ...DEFAULT_WRAP, tag: "Found behind the cookies", seal: "gold" },
      });
      return { ...s, welcomeSeen: true, welcomeClaimed: true, counter: s.counter + 1, gifts: [gift, ...s.gifts], notices: [{ ...notice("gift", WELCOME_NOTICE), ...(account ? { id: `santa-welcome-notice-${account.userId}` } : {}) }, ...s.notices] };
    });
  },
  openGift(id: string) {
    if (remoteIds.has(id) && remoteHandler) return remoteHandler({ giftId: id, action: "open" });
    set((s) => ({ ...s, justHung: id, notices: s.gifts.some((g) => g.id === id && g.source === "welcome") ? s.notices.map((n) => n.id === `santa-welcome-notice-${account?.userId}` ? { ...n, read: true } : n) : s.notices, gifts: s.gifts.map((g) => (g.id === id && !g.openedAt ? { ...g, openedAt: now(), pos: freeSlot(s.gifts) } : g)) }));
    return undefined;
  },
  clearHung() {
    set((s) => (s.justHung ? { ...s, justHung: null } : s));
  },
  moveOrnament(id: string, pos: { x: number; y: number }) {
    set((s) => ({ ...s, gifts: s.gifts.map((g) => (g.id === id ? { ...g, pos } : g)) }));
  },
  react(id: string, reaction: string) {
    if (remoteIds.has(id) && remoteHandler) return remoteHandler({ giftId: id, action: "react", value: reaction });
    set((s) => ({ ...s, gifts: s.gifts.map((g) => (g.id === id ? { ...g, reactions: g.reactions.includes(reaction) ? g.reactions.filter((r) => r !== reaction) : [...g.reactions, reaction] } : g)) }));
    return undefined;
  },
  thank(id: string, note: string) {
    if (remoteIds.has(id) && remoteHandler) return remoteHandler({ giftId: id, action: "thank", value: note });
    set((s) => ({ ...s, gifts: s.gifts.map((g) => (g.id === id ? { ...g, thankYou: note.trim() || null } : g)) }));
    return undefined;
  },
  setAssignment(r: Recipient | null) {
    set((s) => ({ ...s, assignment: r }));
  },
  /** Sends once per assignment; the assignment is cleared so it cannot be sent twice. */
  sendGift(draft: GiftDraft): Gift | null {
    let made: Gift | null = null;
    set((s) => {
      const to = s.assignment;
      if (!to) return s;
      const t = TEMPLATES.find((x) => x.id === draft.design.template);
      const gift = makeGift(s, {
        ...draft, fromName: s.player?.name ?? "A mystery friend", toName: to.name, direction: "out",
        source: to.clubId ? "club" : "demo", ornament: t?.ornament ?? "orn-bauble", openedAt: now(),
      });
      made = gift;
      const reply = DEMO_REPLIES[s.counter % DEMO_REPLIES.length] as (typeof DEMO_REPLIES)[number];
      const incoming = makeGift({ ...s, counter: s.counter + 1 }, {
        title: reply.title, message: reply.message, design: { ...design(reply.template, reply.paper), stamp: "st-helper" },
        fromName: "A mystery sender", toName: s.player?.name ?? "Friend", direction: "in", source: to.clubId ? "club" : "demo", ornament: reply.ornament,
        wrap: { paper: "dots", ribbon: "butter", tag: "Demo delivery", seal: "green", sticker: null },
      });
      const clubs = to.clubId ? s.clubs.map((c) => (c.id === to.clubId ? { ...c, sent: [...c.sent, "me"] } : c)) : s.clubs;
      return {
        ...s, clubs, assignment: null, counter: s.counter + 2, gifts: [gift, ...s.gifts],
        pending: [
          ...s.pending,
          { at: Date.now() + 9000, gift: incoming, notice: notice("gift", "Psst... somebody left something under your tree. (Demo delivery)"), reactTo: null, reaction: null },
          { at: Date.now() + 16000, gift: null, notice: notice("reaction", `${to.name} (demo) reacted to your gift.`), reactTo: gift.id, reaction: "Made me smile" },
        ],
      };
    });
    return made;
  },
  /** Moves simulated deliveries whose time has come into the mailbox. */
  deliverDue() {
    const s = getState();
    if (!s.pending.some((p) => p.at <= Date.now())) return;
    set((st) => {
      const due = st.pending.filter((p) => p.at <= Date.now());
      let gifts = st.gifts;
      for (const p of due) {
        if (p.gift) gifts = [{ ...p.gift, createdAt: now() }, ...gifts];
        if (p.reactTo) gifts = gifts.map((g) => (g.id === p.reactTo && p.reaction ? { ...g, reactions: [...g.reactions, p.reaction] } : g));
      }
      return { ...st, gifts, notices: [...due.map((p) => ({ ...p.notice, at: now() })), ...st.notices], pending: st.pending.filter((p) => p.at > Date.now()) };
    });
  },
  readNotice(id: string) { set((s) => ({ ...s, notices: s.notices.map((n) => n.id === id ? { ...n, read: true } : n) })); },
  readNotices() {
    set((s) => (s.notices.some((n) => !n.read) ? { ...s, notices: s.notices.map((n) => ({ ...n, read: true })) } : s));
  },
  setSetting<K extends keyof GameState["settings"]>(key: K, value: GameState["settings"][K]) {
    set((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
  },
  setExchange(v: GameState["exchange"]) {
    set((s) => ({ ...s, exchange: v }));
  },
  doChallenge(day: string) {
    set((s) => ({ ...s, challenges: { ...s.challenges, [day]: true } }));
  },
  createClub(name: string, emblem: string): Club {
    const club: Club = {
      id: uid(), code: Math.random().toString(36).slice(2, 8).toUpperCase(), name: name.trim() || "The Cosy Cabin", emblem,
      members: [{ id: "me", name: getState().player?.name ?? "You", avatar: getState().player?.avatar ?? "av-fox", ready: true, demo: false }],
      round: 0, assignments: null, history: {}, sent: [], guessing: false,
    };
    set((s) => ({ ...s, clubs: [club, ...s.clubs] }));
    return club;
  },
  updateClub(id: string, fn: (c: Club) => Club) {
    set((s) => ({ ...s, clubs: s.clubs.map((c) => (c.id === id ? fn(c) : c)) }));
  },
  addDemoMember(id: string) {
    actions.updateClub(id, (c) => {
      const next = DEMO_MEMBERS.find((m) => !c.members.some((x) => x.name === m.name));
      return next ? { ...c, members: [...c.members, { id: uid(), name: next.name, avatar: next.avatar, ready: true, demo: true }] } : c;
    });
  },
  startRound(id: string) {
    set((s) => {
      const c = s.clubs.find((x) => x.id === id);
      if (!c) return s;
      const assignments = matchRound(c.members.map((m) => m.id), c.history);
      if (!assignments) return s;
      const history = { ...c.history };
      for (const [g, r] of Object.entries(assignments)) history[g] = [...(history[g] ?? []), r].slice(-3);
      // Demo members "send" straight away so the progress board is honest about being simulated.
      const sent = c.members.filter((m) => m.demo).map((m) => m.id);
      const mine = c.members.find((m) => m.id === assignments["me"]);
      const hints = DEMO_MEMBERS.find((m) => m.name === mine?.name)?.hints ?? [];
      const assignment: Recipient | null = mine ? { id: mine.id, name: mine.name, avatar: mine.avatar, hints, demo: mine.demo, clubId: c.id } : null;
      return {
        ...s, assignment,
        clubs: s.clubs.map((x) => (x.id === id ? { ...x, round: x.round + 1, assignments, history, sent } : x)),
        notices: [notice("match", `Round ${c.round + 1} has started in ${c.name}. Your recipient is waiting.`), ...s.notices],
      };
    });
  },
  removeClub(id: string) {
    set((s) => ({ ...s, clubs: s.clubs.filter((c) => c.id !== id), assignment: s.assignment?.clubId === id ? null : s.assignment }));
  },
  reset() {
    if (account) {
      // "Reset this device" clears only its guest visit, never the signed-in cloud collection.
      state = { ...initialState, settings: state.settings };
      try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* guest cache is optional */ }
      return;
    }
    set((s) => ({ ...initialState, settings: s.settings }));
  },
};
