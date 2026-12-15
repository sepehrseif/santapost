/** Checks club and invitation rules without reading or writing the database. */
/** Pure rules for real clubs and invitations. No I/O, so they are tested in src/test/club-rules.test.ts. */

export const INVITE_TTL_DAYS = 21;
export const MAX_PENDING_INVITES = 30;
export const MAX_MEMBERS = 50;

/** Only same-site paths survive, so sign-in can never bounce a player to another website. */
export function safeRedirect(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.length > 300) return undefined;
  return value;
}

export type InviteState = "open" | "accepted" | "declined" | "revoked" | "expired";
/** A pending invitation past its date counts as expired; answered ones keep their answer. */
export function inviteState(status: string, expiresAt: string, now: Date): InviteState {
  if (status === "accepted" || status === "declined" || status === "revoked") return status;
  return new Date(expiresAt).getTime() <= now.getTime() ? "expired" : "open";
}

/** A club takes new members only while registration is open and the joining deadline has not passed. */
export function canJoin(club: { status: string; join_deadline: string | null }, now: Date): "ok" | "closed" | "deadline" {
  if (club.status !== "open") return "closed";
  if (club.join_deadline && new Date(club.join_deadline).getTime() <= now.getTime()) return "deadline";
  return "ok";
}

/** Details and membership can change only before matching. */
export const isEditable = (status: string) => status === "open" || status === "closed";

/** A letter addressed to an email can only be accepted by the verified owner of that email. */
export function emailMatches(invited: string | null, account: string | null | undefined, confirmed: boolean): boolean {
  if (!invited) return true;
  return confirmed && !!account && invited.trim().toLowerCase() === account.trim().toLowerCase();
}

export const normaliseCode = (code: string) => code.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 6);

/** Removes control characters and trims; React escapes the rest when it renders. */
export function cleanText(text: string): string {
  // eslint-disable-next-line no-control-regex
  return text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\r\n/g, "\n").trim();
}

export function fillLetter(template: string, name: string, organizer: string): string {
  return template.replaceAll("[Name]", name.trim() || "friend").replaceAll("[Organizer]", organizer.trim() || "a friend");
}

/** s•••@example.com: enough to recognise your own address, not enough to learn someone else's. */
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  return `${local.slice(0, 1)}•••@${domain}`;
}

function offsetMs(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(at);
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second")) - Math.floor(at.getTime() / 1000) * 1000;
}
/** "2026-12-20T18:00" on the wall clock of a time zone, as a UTC instant. */
export function zonedToIso(local: string, timeZone: string): string {
  const asUtc = new Date(`${local.slice(0, 16)}:00Z`);
  let at = new Date(asUtc.getTime() - offsetMs(asUtc, timeZone));
  at = new Date(asUtc.getTime() - offsetMs(at, timeZone));
  return at.toISOString();
}
/** The reverse: a UTC instant as the wall-clock value a datetime-local field expects. */
export function isoToZoned(iso: string, timeZone: string): string {
  const at = new Date(iso);
  return new Date(at.getTime() + offsetMs(at, timeZone)).toISOString().slice(0, 16);
}

/** A missing public name must never be inferred from a private email address. */
export function publicProfileName(name: string | null | undefined, email: string | null | undefined, fallback: string): string {
  const value = name?.trim() ?? "";
  const prefix = email?.split("@")[0]?.trim().slice(0, 40) ?? "";
  return !value || (prefix && value.toLowerCase() === prefix.toLowerCase()) ? fallback : value;
}
