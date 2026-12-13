import { describe, expect, it } from "vitest";
import { matchRound } from "@/game/matching";
import { earnedStamps, initialState } from "@/game/store";
import type { Gift } from "@/game/types";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

describe("Secret Santa matching", () => {
  it("needs at least two players", () => {
    expect(matchRound(["a"])).toBeNull();
  });
  it.each([2, 3, 4, 5, 8, 11])("gives every one of %i players exactly one recipient and one incoming gift, never themselves", (n) => {
    for (let run = 0; run < 40; run++) {
      const m = matchRound(ids(n))!;
      expect(Object.keys(m).sort()).toEqual(ids(n).sort());
      expect(Object.values(m).sort()).toEqual(ids(n).sort());
      for (const [giver, to] of Object.entries(m)) expect(to).not.toBe(giver);
    }
  });
  it("avoids reciprocal pairs when at least three players exist", () => {
    for (let run = 0; run < 60; run++) {
      const m = matchRound(ids(5))!;
      for (const [giver, to] of Object.entries(m)) expect(m[to]).not.toBe(giver);
    }
  });
  it("avoids recent repeat assignments when possible", () => {
    const first = matchRound(ids(6))!;
    const recent = Object.fromEntries(Object.entries(first).map(([g, r]) => [g, [r]]));
    const second = matchRound(ids(6), recent)!;
    for (const [giver, to] of Object.entries(second)) expect(to).not.toBe(first[giver]);
  });
});

const gift = (g: Partial<Gift>): Gift => ({
  id: "g", title: "", message: "", kind: "postcard", tone: "sweet",
  design: { template: "house", paper: "frost", font: "hand", stamp: "st-collector", stickers: [], border: "none" },
  wrap: { paper: "red", ribbon: "red", tag: "", seal: "red", sticker: null },
  fromName: "", toName: "", direction: "in", source: "demo", simulated: true, createdAt: "2026-12-12T12:00:00", number: 1,
  ornament: "orn-star", openedAt: null, pos: null, reactions: [], thankYou: null, ...g,
});

describe("Collectible stamps", () => {
  it("awards nothing to a new player", () => {
    expect(earnedStamps(initialState)).toEqual([]);
  });
  it("awards First Gift only once a present is unwrapped", () => {
    expect(earnedStamps({ ...initialState, gifts: [gift({})] })).not.toContain("first-gift");
    expect(earnedStamps({ ...initialState, gifts: [gift({ openedAt: "x" })] })).toContain("first-gift");
  });
  it("awards helper, mystery and midnight stamps for sent gifts", () => {
    const s = { ...initialState, gifts: [gift({ direction: "out", tone: "mysterious", createdAt: "2026-12-12T23:30:00" })] };
    expect(earnedStamps(s)).toEqual(expect.arrayContaining(["helper", "mystery", "midnight"]));
  });
  it("awards Five Smiles Delivered at five sent gifts and The Thoughtful Elf for a thank-you note", () => {
    const four = Array.from({ length: 4 }, () => gift({ direction: "out" }));
    expect(earnedStamps({ ...initialState, gifts: four })).not.toContain("smiles");
    expect(earnedStamps({ ...initialState, gifts: [...four, gift({ direction: "out" })] })).toContain("smiles");
    expect(earnedStamps({ ...initialState, gifts: [gift({ thankYou: "Thanks!" })] })).toContain("elf");
  });
});
