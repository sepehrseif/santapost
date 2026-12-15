/** Stable tree positions shared by local and account-owned ornaments. */
import type { Gift } from "./types";
export const SLOTS: [number, number][] = [
  [50, 21], [39, 33], [61, 35], [33, 46], [53, 47], [68, 49], [28, 58], [46, 60],
  [64, 62], [76, 64], [23, 70], [40, 72], [58, 73], [75, 75], [50, 80],
];
export function freeSlot(gifts: Gift[]): { x: number; y: number } {
  const used = gifts.filter((g) => g.pos).length;
  const [x, y] = SLOTS[used % SLOTS.length] as [number, number];
  return { x, y };
}

