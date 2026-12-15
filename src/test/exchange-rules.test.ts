import { describe, expect, it } from "vitest";
import { DEFAULT_WRAP } from "@/content/wrapping";
import { giftActionInput, sendInput, validClubPairs } from "@/lib/exchange-rules";
import { publicTasteHints, tasteInput } from "@/lib/taste-rules";
const assignmentId = "e3a8eea3-e0dc-4a56-a840-1f91a01b6bc9";
describe("private taste boundaries", () => {
  it("never copies a free-text story into public hints", () => {
    const privateText = "My name is Ada and my email is ada@example.invalid";
    const hints = publicTasteHints({ evening: privateText, smile: "Something meaningful" });
    expect(hints).toEqual(["heartfelt messages"]);
    expect(JSON.stringify(hints)).not.toContain("Ada");
  });
  it("does not accept an unrelated field or a public-hints injection", () => {
    expect(tasteInput.safeParse({ userId: "another-account" }).success).toBe(false);
    expect(tasteInput.safeParse({ evening: "x".repeat(301) }).success).toBe(false);
  });
});
describe("real gifts", () => {
  it("requires explicit sender approval and known wrapping choices", () => {
    expect(sendInput.safeParse({ assignmentId, parcel: DEFAULT_WRAP, approved: false }).success).toBe(false);
    expect(sendInput.safeParse({ assignmentId, parcel: { ...DEFAULT_WRAP, paper: "not-a-paper" }, approved: true }).success).toBe(false);
    expect(sendInput.parse({ assignmentId, parcel: DEFAULT_WRAP, approved: true }).parcel).toEqual(DEFAULT_WRAP);
  });
  it("rejects blank cards and caller-supplied recipient identities", () => {
    expect(sendInput.safeParse({ assignmentId, parcel: { ...DEFAULT_WRAP, message: "  " }, approved: true }).success).toBe(false);
    expect(sendInput.safeParse({ assignmentId, parcel: DEFAULT_WRAP, approved: true, recipientId: assignmentId }).success).toBe(false);
  });
  it("allows only supported reactions and bounded thank-you notes", () => {
    expect(giftActionInput.safeParse({ giftId: assignmentId, action: "react", value: "arbitrary HTML" }).success).toBe(false);
    expect(giftActionInput.safeParse({ giftId: assignmentId, action: "thank", value: "x".repeat(201) }).success).toBe(false);
  });
});
it("validates complete private-club assignment rings", () => {
  expect(validClubPairs(["a", "b", "c"], { a: "b", b: "c", c: "a" })).toBe(true);
  expect(validClubPairs(["a", "b", "c"], { a: "b", b: "a", c: "a" })).toBe(false);
  expect(validClubPairs(["a", "b"], { a: "a", b: "b" })).toBe(false);
  expect(validClubPairs(["a", "b"], { a: "b", b: "outside" })).toBe(false);
});
