/** Real gift contents and reactions always come from account_gifts, never a browser snapshot. */
import { freeSlot } from "@/game/tree-slots";
import type { GameState, Gift } from "@/game/types";
export const authoritative = (gift: Gift) => gift.source === "club" && !gift.simulated;
export function stripAuthoritativeGifts(state: GameState): GameState {
  // Retain only layout stubs for real gifts; server projection replaces every other field on load.
  return { ...state, gifts: state.gifts.map((g) => authoritative(g) ? { ...g, message: "", fromName: "", toName: "", reactions: [], thankYou: null } : g) };
}
export function mergeOwnedGifts(state: GameState, remote: Gift[]): GameState {
  const positions = new Map(state.gifts.map((g) => [g.id, g.pos]));
  const locals = state.gifts.filter((g) => !authoritative(g));
  const occupied = [...locals, ...remote.map((g) => ({ ...g, pos: positions.get(g.id) ?? null }))].filter((g) => g.pos);
  const gifts = remote.map((g) => {
    const pos = g.direction === "in" && g.openedAt ? positions.get(g.id) ?? freeSlot(occupied) : null;
    const gift = { ...g, pos }; if (pos && !positions.get(g.id)) occupied.push(gift); return gift;
  });
  return { ...state, gifts: [...gifts, ...locals] };
}
