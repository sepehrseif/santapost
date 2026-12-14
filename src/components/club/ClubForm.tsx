/** Collects and validates the details of a real Secret Santa club. */
import { useState, type FormEvent } from "react";
import { Art } from "@/components/Art";
import { STICKERS } from "@/content/christmas";
import { DEFAULT_INVITE, GIFT_LABELS, SENDER_LABELS } from "@/content/club";
import type { Database } from "@/integrations/supabase/types";
import { isoToZoned, zonedToIso } from "@/lib/club-rules";
import { CURRENCIES, SENDER_RULES, type ClubInput } from "@/lib/club-schemas";
import { useReady } from "@/lib/use-ready";

export interface ClubFormValues {
  name: string; description: string; emblem: string; organizerName: string; giftType: "digital" | "physical"; budget: string;
  currency: (typeof CURRENCIES)[number]; joinDeadline: string; exchangeDate: string; timezone: string; invitationLetter: string;
  senders: (typeof SENDER_RULES)[number]; guessing: boolean;
}
export const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
export const emptyClub = (organizerName: string): ClubFormValues => ({
  name: "", description: "", emblem: "dec-wreath", organizerName, giftType: "digital", budget: "", currency: "EUR", joinDeadline: "", exchangeDate: "",
  timezone: browserZone(), invitationLetter: DEFAULT_INVITE, senders: "secret", guessing: false,
});
export function fromClub(club: Database["public"]["Tables"]["clubs"]["Row"], organizerName: string): ClubFormValues {
  const identity = (club.identity_settings ?? {}) as Record<string, unknown>;
  const senders = SENDER_RULES.find((s) => s === identity["senders"]) ?? "secret";
  return {
    name: club.name, description: club.description, emblem: club.emblem, organizerName, giftType: club.gift_type === "physical" ? "physical" : "digital",
    budget: club.budget === null ? "" : String(club.budget), currency: CURRENCIES.find((c) => c === club.currency) ?? "EUR",
    joinDeadline: club.join_deadline ? isoToZoned(club.join_deadline, club.timezone) : "", exchangeDate: club.exchange_date ? isoToZoned(club.exchange_date, club.timezone) : "",
    timezone: club.timezone, invitationLetter: club.invitation_letter || DEFAULT_INVITE, senders, guessing: identity["guessing"] === true,
  };
}

const zones = (current: string): string[] => {
  const all = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.("timeZone") ?? [];
  return [...new Set([current, browserZone(), "UTC", ...all])];
};

export function ClubForm({ initial, submitLabel, busy, onSubmit }: { initial: ClubFormValues; submitLabel: string; busy: boolean; onSubmit: (club: ClubInput) => void }) {
  const [v, setV] = useState(initial);
  const [problem, setProblem] = useState<string | null>(null);
  const ready = useReady();
  const set = <K extends keyof ClubFormValues>(key: K, value: ClubFormValues[K]) => setV((old) => ({ ...old, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setProblem(null);
    const budget = v.budget.trim() === "" ? null : Number(v.budget);
    if (budget !== null && (!Number.isFinite(budget) || budget < 0 || budget > 100000)) return setProblem("The budget should be a number, like 20.");
    let joinDeadline: string | null = null;
    let exchangeDate: string | null = null;
    try {
      joinDeadline = v.joinDeadline ? zonedToIso(v.joinDeadline, v.timezone) : null;
      exchangeDate = v.exchangeDate ? zonedToIso(v.exchangeDate, v.timezone) : null;
    } catch {
      return setProblem("One of the dates is not quite right.");
    }
    if (joinDeadline && exchangeDate && joinDeadline > exchangeDate) return setProblem("The joining deadline should come before the exchange.");
    if (!v.name.trim() || !v.organizerName.trim()) return setProblem("The club and its organizer both need a name.");
    onSubmit({ name: v.name, description: v.description, emblem: v.emblem, organizerName: v.organizerName, giftType: v.giftType, budget, currency: v.currency, joinDeadline, exchangeDate, timezone: v.timezone, invitationLetter: v.invitationLetter, senders: v.senders, guessing: v.guessing });
  };

  return (
    <form onSubmit={submit} className="space-y-7">
      <fieldset className="paper-sheet -rotate-[0.3deg] space-y-4 p-5 sm:p-6">
        <legend className="font-display bg-background border-ink/20 border px-2 text-xl font-black">The house</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cf-name" className="type-label block">Club name</label>
            <input id="cf-name" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={40} required placeholder="The Cosy Cabin" className="field font-hand mt-1 text-2xl" />
          </div>
          <div>
            <label htmlFor="cf-organizer" className="type-label block">Your name in this club</label>
            <input id="cf-organizer" value={v.organizerName} onChange={(e) => set("organizerName", e.target.value)} maxLength={40} required className="field font-hand mt-1 text-2xl" />
          </div>
        </div>
        <div>
          <label htmlFor="cf-description" className="type-label block">A line about the club · optional</label>
          <textarea id="cf-description" value={v.description} onChange={(e) => set("description", e.target.value)} maxLength={300} rows={2} className="field mt-1" />
        </div>
        <div role="group" aria-label="Emblem">
          <p className="type-label">Emblem</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {STICKERS.map((s) => <button key={s.id} type="button" aria-pressed={v.emblem === s.id} aria-label={s.label} data-sfx="paper" className="chip p-1" onClick={() => set("emblem", s.id)}><Art name={s.id} className="h-10 w-10 object-contain" /></button>)}
          </div>
        </div>
      </fieldset>

      <fieldset className="paper-sheet rotate-[0.3deg] space-y-4 p-5 sm:p-6">
        <legend className="font-display bg-background border-ink/20 border px-2 text-xl font-black">The gifts</legend>
        <div role="radiogroup" aria-label="Kind of gifts" className="grid gap-2 sm:grid-cols-2">
          {(["digital", "physical"] as const).map((kind) => <button key={kind} type="button" role="radio" aria-checked={v.giftType === kind} data-sfx="paper" className="chip" onClick={() => set("giftType", kind)}>{GIFT_LABELS[kind]}</button>)}
        </div>
        {v.giftType === "physical" ? <p className="text-sm">Physical gifts are handed over in person at your exchange. The club never asks for home addresses.</p> : null}
        <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3 sm:max-w-sm">
          <div>
            <label htmlFor="cf-budget" className="type-label block">Gift budget{v.giftType === "digital" ? " · optional" : ""}</label>
            <input id="cf-budget" inputMode="decimal" value={v.budget} onChange={(e) => set("budget", e.target.value)} maxLength={9} placeholder="20" className="field font-type mt-1" />
          </div>
          <div>
            <label htmlFor="cf-currency" className="type-label block">Currency</label>
            <select id="cf-currency" value={v.currency} onChange={(e) => set("currency", CURRENCIES.find((c) => c === e.target.value) ?? "EUR")} className="field font-type mt-1">
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="paper-sheet -rotate-[0.2deg] space-y-4 p-5 sm:p-6">
        <legend className="font-display bg-background border-ink/20 border px-2 text-xl font-black">The calendar</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cf-deadline" className="type-label block">Join by · optional</label>
            <input id="cf-deadline" type="datetime-local" value={v.joinDeadline} onChange={(e) => set("joinDeadline", e.target.value)} className="field font-type mt-1" />
          </div>
          <div>
            <label htmlFor="cf-exchange" className="type-label block">Gift exchange · optional</label>
            <input id="cf-exchange" type="datetime-local" value={v.exchangeDate} onChange={(e) => set("exchangeDate", e.target.value)} className="field font-type mt-1" />
          </div>
        </div>
        <div>
          <label htmlFor="cf-zone" className="type-label block">Time zone for those dates</label>
          <select id="cf-zone" value={v.timezone} onChange={(e) => set("timezone", e.target.value)} className="field font-type mt-1 sm:max-w-sm">
            {(ready ? zones(v.timezone) : [v.timezone]).map((z) => <option key={z}>{z}</option>)}
          </select>
        </div>
      </fieldset>

      <fieldset className="paper-sheet rotate-[0.2deg] space-y-4 p-5 sm:p-6">
        <legend className="font-display bg-background border-ink/20 border px-2 text-xl font-black">The mystery</legend>
        <div role="radiogroup" aria-label="Who knows the sender" className="grid gap-2">
          {SENDER_RULES.map((rule) => <button key={rule} type="button" role="radio" aria-checked={v.senders === rule} data-sfx="paper" className="chip" onClick={() => set("senders", rule)}>{SENDER_LABELS[rule]}</button>)}
        </div>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" className="accent-primary h-5 w-5" checked={v.guessing} onChange={(e) => set("guessing", e.target.checked)} />
          Let members guess who their sender was
        </label>
        <div>
          <label htmlFor="cf-letter" className="type-label block">Your invitation letter</label>
          <textarea id="cf-letter" value={v.invitationLetter} onChange={(e) => set("invitationLetter", e.target.value)} maxLength={1200} rows={9} className="field font-hand mt-1 text-xl leading-snug" aria-describedby="cf-letter-hint" />
          <p id="cf-letter-hint" className="text-muted-foreground mt-1 text-xs">[Name] and [Organizer] are filled in for each person. You can still change every letter before sending it.</p>
        </div>
      </fieldset>

      {problem ? <p role="alert" className="bg-butter/60 border-primary border-l-4 px-3 py-2 text-sm">{problem}</p> : null}
      <button className="btn btn-red" disabled={busy}>{busy ? "One moment..." : submitLabel}</button>
    </form>
  );
}
