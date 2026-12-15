/** Local-only wrapping-table design preview; no gifts are saved or delivered. */
import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FestiveInk } from "@/components/design/FestiveInk";
import { Shell } from "@/components/Shell";
import { Art } from "@/components/Art";
import { Parcel, type WrapStage } from "@/components/design/Parcel";
import { CARD_STYLES, PAPER_STYLES, RIBBON_STYLES, BOW_STYLES, TAG_STYLES, SEAL_STYLES, SPRIGS, DEFAULT_WRAP, WRAP_STEPS, WRAPPING_COPY as C, type WrapLook } from "@/content/wrapping";
import { seo } from "@/lib/seo";
import { play } from "@/lib/sound";
import { useCalm } from "@/lib/use-ready";

export const Route = createFileRoute("/wrapping")({
  head: () => ({ meta: [...seo("Wrapping table preview", "A local-only design preview of Christmas gift wrapping.").meta, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => <Shell><Wrapping /></Shell>,
});

function Wrapping() {
  const calm = useCalm();
  const [look, setLook] = useState<WrapLook>(DEFAULT_WRAP);
  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<WrapStage>(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const change = (key: keyof WrapLook, value: string) => { setLook((l) => ({ ...l, [key]: value })); setStage(0); };
  const wrap = () => {
    if (lock.current) return;
    lock.current = true;
    if (calm) { setStage(5); lock.current = false; return; }
    setBusy(true);
    ([1, 2, 3, 4, 5] as const).forEach((n, i) => timers.current.push(window.setTimeout(() => {
      setStage(n); play(n === 5 ? "stamp" : n === 2 || n === 3 ? "ribbon" : "paper");
      if (n === 5) { setBusy(false); lock.current = false; }
    }, i * 1000)));
  };
  const choices = (key: keyof WrapLook, label: string, options: { id: string; label: string }[]) => (
    <fieldset className="mt-6"><legend className="type-label">{label}</legend>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{options.map((o) => <button key={o.id} type="button" className="chip text-center" aria-pressed={look[key] === o.id} disabled={busy} onClick={() => change(key, o.id)}>
        {key !== "card" ? <Parcel look={{ ...look, [key]: o.id }} calm stage={5} className="mx-auto aspect-[260/230] w-full" /> : <Art name={CARD_STYLES.find((s) => s.id === o.id)!.art} width={360} height={360} className="mx-auto aspect-square w-full" />}
        <span className="block text-sm">{o.label}</span>
      </button>)}</div>
    </fieldset>
  );
  return <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
    <p role="note" className="airmail mb-6 p-1"><span className="type-label block bg-background px-3 py-2">{C.banner}</span></p>
    <p className="type-label text-primary">{C.kicker}</p><h1 className="mt-1 text-4xl sm:text-5xl">{C.title}</h1><p className="mt-3 max-w-2xl text-lg text-foreground/80">{C.lead}</p>
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <aside className="scallop p-5 lg:sticky lg:top-24">
        <Parcel look={look} stage={stage} calm={calm} title={stage === 0 ? C.bare : C.kicker} to={C.toName} className="mx-auto w-full max-w-sm" />
        <div className={`paper-sheet p-4 ${look.card === "airmail" ? "border-4 border-dashed border-primary/50" : ""}`}>
          <FestiveInk kind="pastel" className="mb-3 w-full" />
          <p className="type-label text-primary">{C.cardPreview}</p><p className="mt-2 font-hand text-xl">{C.to} {C.toName},</p>
          <p className="my-3 whitespace-pre-wrap break-words font-hand text-xl">{look.message}</p><p className="font-hand text-lg">{C.from} {C.fromName}</p>
        </div>
        <div className="mt-5 text-center" aria-live="polite">{busy ? <p className="font-hand text-xl">{C.wrapping[Math.max(0, stage - 1)]}</p> : stage === 5 ? <><p className="text-sm">{C.wrapped}</p><button className="btn btn-paper btn-sm mt-3" onClick={() => setStage(0)}>{C.again}</button></> : <button data-sfx="none" className="btn btn-green" onClick={wrap}>{C.wrap}</button>}</div>
      </aside>
      <section className="min-w-0">
        <nav aria-label="Wrapping steps" className="grid grid-cols-2 gap-2 sm:grid-cols-4">{WRAP_STEPS.map((s, i) => <button key={s.id} className="chip text-sm" aria-current={step === i ? "step" : undefined} aria-pressed={step === i} disabled={busy} onClick={() => setStep(i)}>{s.label}</button>)}</nav>
        {step === 0 ? <>{choices("card", WRAP_STEPS[0]!.label, CARD_STYLES)}<label className="type-label mt-6 block" htmlFor="wrap-message">{C.message}</label><textarea id="wrap-message" className="field mt-2 min-h-36 w-full" maxLength={300} value={look.message} disabled={busy} onChange={(e) => change("message", e.target.value)} aria-describedby="message-help" /><p id="message-help" className="mt-2 text-sm text-foreground/70">{C.messageHint} ({look.message.length}/300)</p></> : null}
        {step === 1 ? choices("paper", WRAP_STEPS[1]!.label, PAPER_STYLES) : null}
        {step === 2 ? <>{choices("ribbon", WRAP_STEPS[2]!.label, RIBBON_STYLES)}{choices("bow", "Bow", BOW_STYLES)}{choices("sprig", "Tuck something in", SPRIGS)}</> : null}
        {step === 3 ? <>{choices("tag", "Tag", TAG_STYLES)}{choices("seal", "Wax seal", SEAL_STYLES)}</> : null}
        <div className="mt-6 flex justify-between"><button className="btn btn-paper btn-sm" disabled={step === 0 || busy} onClick={() => setStep(step - 1)}>{C.back}</button><button className="btn btn-paper btn-sm" disabled={step === 3 || busy} onClick={() => setStep(step + 1)}>{C.next}</button></div>
      </section>
    </div>
  </div>;
}
