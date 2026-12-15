import { describe, expect, it } from "vitest";
import { publicProfileName, canJoin, cleanText, emailMatches, fillLetter, inviteState, isEditable, isoToZoned, maskEmail, normaliseCode, safeRedirect, zonedToIso } from "@/lib/club-rules";
import { clubInput, inviteInput, tokenInput } from "@/lib/club-schemas";
import { hashToken, newToken } from "@/lib/invite-token";

const now = new Date("2026-12-14T12:00:00Z");

describe("invitations", () => {
  it("a pending invitation expires at its date; answered ones keep their answer", () => {
    expect(inviteState("pending", "2026-12-20T00:00:00Z", now)).toBe("open");
    expect(inviteState("pending", "2026-12-14T11:59:00Z", now)).toBe("expired");
    expect(inviteState("revoked", "2026-12-20T00:00:00Z", now)).toBe("revoked");
    expect(inviteState("accepted", "2026-12-01T00:00:00Z", now)).toBe("accepted");
    expect(inviteState("declined", "2026-12-20T00:00:00Z", now)).toBe("declined");
  });
  it("a letter addressed to an email needs the verified owner of that email", () => {
    expect(emailMatches("Ada@Example.com", "ada@example.com", true)).toBe(true);
    expect(emailMatches("ada@example.com", "ada@example.com", false)).toBe(false);
    expect(emailMatches("ada@example.com", "bob@example.com", true)).toBe(false);
    expect(emailMatches("ada@example.com", null, true)).toBe(false);
    expect(emailMatches(null, "anyone@example.com", false)).toBe(true);
  });
  it("links carry 32 random bytes and only a hash is stored", async () => {
    const a = newToken();
    const b = newToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(tokenInput.safeParse({ token: a }).success).toBe(true);
    const h = await hashToken(a);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).not.toContain(a);
    expect(await hashToken(a)).toBe(h);
  });
  it("fills the default letter and masks addresses", () => {
    expect(fillLetter("Dear [Name], love [Organizer]", " Mia ", "Sepehr")).toBe("Dear Mia, love Sepehr");
    expect(maskEmail("sepehr@example.com")).toBe("s•••@example.com");
  });
  it("rejects bad invitation input and cleans messages", () => {
    const base = { clubId: "3b241101-e2bb-4255-8caf-4136c566a962", recipientName: "Mia", recipientEmail: " MIA@Example.com ", message: "Hi\u0007 there", signature: "S", stationery: { paper: "cream", stamp: "st-helper", seal: "red" } };
    const ok = inviteInput.parse(base);
    expect(ok.recipientEmail).toBe("mia@example.com");
    expect(ok.message).toBe("Hi there");
    expect(inviteInput.safeParse({ ...base, recipientEmail: "not-an-email" }).success).toBe(false);
    expect(inviteInput.safeParse({ ...base, message: "   " }).success).toBe(false);
    expect(inviteInput.safeParse({ ...base, message: "x".repeat(1201) }).success).toBe(false);
    expect(cleanText("  a\r\nb\u0000 ")).toBe("a\nb");
  });
});

describe("clubs", () => {
  it("takes members only while open and before the deadline", () => {
    expect(canJoin({ status: "open", join_deadline: null }, now)).toBe("ok");
    expect(canJoin({ status: "open", join_deadline: "2026-12-15T00:00:00Z" }, now)).toBe("ok");
    expect(canJoin({ status: "open", join_deadline: "2026-12-14T00:00:00Z" }, now)).toBe("deadline");
    expect(canJoin({ status: "closed", join_deadline: null }, now)).toBe("closed");
    expect(canJoin({ status: "matched", join_deadline: null }, now)).toBe("closed");
  });
  it("can change only before matching", () => {
    expect(isEditable("open")).toBe(true);
    expect(isEditable("closed")).toBe(true);
    expect(isEditable("matched")).toBe(false);
  });
  it("accepts the supported currencies and refuses nonsense", () => {
    const base = { name: "Cabin", description: "", emblem: "dec-wreath", organizerName: "S", giftType: "digital" as const, budget: 20, currency: "SEK" as const, joinDeadline: null, exchangeDate: null, timezone: "Europe/Stockholm", invitationLetter: "", senders: "secret" as const, guessing: false };
    for (const currency of ["USD", "EUR", "GBP", "SEK"]) expect(clubInput.safeParse({ ...base, currency }).success).toBe(true);
    expect(clubInput.safeParse({ ...base, currency: "XXX" }).success).toBe(false);
    expect(clubInput.safeParse({ ...base, name: "  " }).success).toBe(false);
    expect(clubInput.safeParse({ ...base, budget: -1 }).success).toBe(false);
  });
  it("tidies joining codes", () => {
    expect(normaliseCode(" ab-c 12x9 ")).toBe("ABC12X");
  });
  it("converts club times between the club's time zone and UTC", () => {
    expect(zonedToIso("2026-12-20T18:00", "Europe/Stockholm")).toBe("2026-12-20T17:00:00.000Z");
    expect(zonedToIso("2026-07-01T09:30", "America/New_York")).toBe("2026-07-01T13:30:00.000Z");
    expect(isoToZoned("2026-12-20T17:00:00.000Z", "Europe/Stockholm")).toBe("2026-12-20T18:00");
  });
});

describe("returning after sign-in", () => {
  it("only follows paths on this site", () => {
    expect(safeRedirect("/invite/abc")).toBe("/invite/abc");
    expect(safeRedirect("/clubs?code=ABC123")).toBe("/clubs?code=ABC123");
    expect(safeRedirect("//evil.example")).toBeUndefined();
    expect(safeRedirect("https://evil.example")).toBeUndefined();
    expect(safeRedirect("/\\evil.example")).toBeUndefined();
    expect(safeRedirect(undefined)).toBeUndefined();
  });
});

describe("private email defaults", () => {
  it("uses a neutral name for missing or email-derived public names, including truncated defaults", () => {
    expect(publicProfileName("", "secret.person@example.invalid", "A mystery Santa")).toBe("A mystery Santa");
    expect(publicProfileName(" SECRET.Person ", "secret.person@example.invalid", "A mystery Santa")).toBe("A mystery Santa");
    expect(publicProfileName("a".repeat(40), "a".repeat(60) + "@example.invalid", "A mystery Santa")).toBe("A mystery Santa");
  });
  it("keeps a chosen public nickname without copying any part of an email", () => {
    expect(publicProfileName(" Winter Fox ", "secret.person@example.invalid", "A mystery Santa")).toBe("Winter Fox");
    expect(publicProfileName("Winter Fox", null, "A mystery Santa")).toBe("Winter Fox");
  });
});
