import { expect, it } from "vitest";
import { approvedTasteInput } from "@/lib/taste-rules";
import { friendActionInput } from "@/lib/friends-rules";
import { matchesRead, noticeFolder } from "@/lib/mailbox-rules";
import { approvedHints, giftConcepts } from "@/lib/gift-concepts";
import { sendInput } from "@/lib/exchange-rules";
import { DEFAULT_WRAP } from "@/content/wrapping";
const id = "18000000-0001-4000-8000-000000000001";
it("keeps private stories separate from an explicitly approved summary", () => {
  const result = approvedTasteInput.parse({
    answers: { evening: "A private story" },
    publicHints: ["books"],
  });
  expect(result.publicHints).toEqual(["books"]);
  expect(
    approvedTasteInput.safeParse({ answers: {}, publicHints: ["A private story"] }).success,
  ).toBe(false);
  expect(
    approvedTasteInput.safeParse({
      answers: {},
      publicHints: ["books", "cozy evenings", "gaming", "friends", "music", "exploring"],
    }).success,
  ).toBe(false);
  expect(approvedHints(["books", "Personal address", "books"])).toEqual(["books"]);
});
it("requires exactly three concepts and validates the real ornament catalog", () => {
  const idea = {
    title: "A chapter",
    message: "Merry Christmas",
    ornament: "orn-book",
    reason: "Books",
  };
  expect(giftConcepts.safeParse([idea]).success).toBe(false);
  expect(
    giftConcepts.safeParse([idea, idea, { ...idea, ornament: "invented-paid-item" }]).success,
  ).toBe(false);
  expect(giftConcepts.safeParse([idea, idea, idea]).success).toBe(false);
  expect(
    giftConcepts.safeParse([
      idea,
      { ...idea, title: "A second chapter", message: "A warm wish" },
      { ...idea, title: "A winter story", message: "A bright new chapter" },
    ]).success,
  ).toBe(true);
  expect(
    sendInput.safeParse({
      assignmentId: id,
      approved: true,
      parcel: { ...DEFAULT_WRAP, ornament: "invented" },
    }).success,
  ).toBe(false);
});
it("requires consent and blocks target-identity or price injection through chat requests", () => {
  expect(
    friendActionInput.safeParse({ action: "request", giftId: id, consent: false }).success,
  ).toBe(false);
  expect(
    friendActionInput.safeParse({ action: "request", giftId: id, consent: true, recipientId: id })
      .success,
  ).toBe(false);
  expect(
    friendActionInput.safeParse({ action: "send", threadId: id, messageId: id, body: "   " })
      .success,
  ).toBe(false);
  expect(
    friendActionInput.safeParse({
      action: "send",
      threadId: id,
      messageId: id,
      body: "x".repeat(1001),
    }).success,
  ).toBe(false);
});
it("separates personal gifts from invitations and news and filters unread deliberately", () => {
  expect(noticeFolder("gift_received")).toBe("gifts");
  expect(noticeFolder("invitation_received")).toBe("invitations");
  expect(noticeFolder("gift_thanks")).toBe("updates");
  expect(matchesRead(false, "unread")).toBe(true);
  expect(matchesRead(true, "unread")).toBe(false);
  expect(matchesRead(false, "all")).toBe(true);
});
