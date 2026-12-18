/** Approved wrapping design shared by review and real, sender-approved delivery. */
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { FestiveInk } from "@/components/design/FestiveInk";
import { Art } from "@/components/Art";
import { Parcel, type WrapStage } from "@/components/design/Parcel";
import {
  CARD_STYLES,
  PAPER_STYLES,
  RIBBON_STYLES,
  BOW_STYLES,
  TAG_STYLES,
  SEAL_STYLES,
  SPRIGS,
  DEFAULT_WRAP,
  WRAP_STEPS,
  WRAPPING_COPY as PREVIEW_COPY,
  type WrapLook,
} from "@/content/wrapping";
import { JOURNEY as J, GIFT_ORNAMENTS } from "@/content/journey";
import { POSTAGE } from "@/content/christmas";
import { PostageArt } from "@/components/PostageArt";
import type { GiftConcept, GiftMood } from "@/lib/gift-concepts";
import { ONLINE_COPY } from "@/content/online";
import { DeliveryFlight } from "@/components/DeliveryFlight";
import type { Gift } from "@/game/types";
import { play } from "@/lib/sound";
import { useCalm } from "@/lib/use-ready";

export function WrappingTable({
  recipient,
  initial,
  onDraftChange,
  onSend,
  onSuggest,
  availablePostage = POSTAGE,
  receiptNote,
}: {
  receiptNote?: React.ReactNode;
  availablePostage?: { id: string; label: string }[];
  recipient?: string;
  initial?: WrapLook;
  onDraftChange?: (look: WrapLook) => void;
  onSend?: (look: WrapLook) => Promise<Gift>;
  onSuggest?: (mood: GiftMood) => Promise<GiftConcept[]>;
}) {
  const C = onSend
    ? {
        ...PREVIEW_COPY,
        banner: ONLINE_COPY.deskLead,
        toName: recipient ?? ONLINE_COPY.secret,
        wrapped: ONLINE_COPY.wrapped,
        messageHint: ONLINE_COPY.messageHint,
      }
    : PREVIEW_COPY;
  const [approved, setApproved] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState<Gift | null>(null);
  const [flying, setFlying] = useState(true);
  const [ideas, setIdeas] = useState<GiftConcept[]>([]);
  const [mood, setMood] = useState<GiftMood>("cosy");
  const [writing, setWriting] = useState(false);
  const sendLock = useRef(false);
  const suggestLock = useRef(false);
  const suggest = async () => {
    if (!onSuggest || suggestLock.current) return;
    suggestLock.current = true;
    setWriting(true);
    setProblem("");
    try {
      setIdeas(await onSuggest(mood));
    } catch {
      setProblem(ONLINE_COPY.aiUnavailable);
    } finally {
      suggestLock.current = false;
      setWriting(false);
    }
  };
  const send = async () => {
    if (!onSend || !approved || stage !== 5 || sendLock.current) return;
    sendLock.current = true;
    setSending(true);
    setProblem("");
    try {
      setSent(await onSend(look));
      play("sleigh");
      window.scrollTo({ top: 0 });
    } catch (error) {
      setProblem(error instanceof Error ? error.message : ONLINE_COPY.error);
    } finally {
      sendLock.current = false;
      setSending(false);
    }
  };
  const calm = useCalm();
  const [look, setLook] = useState<WrapLook>(
    onSend
      ? { ornament: GIFT_ORNAMENTS[0]!.id, postage: POSTAGE[0]!.id, ...(initial ?? DEFAULT_WRAP) }
      : (initial ?? DEFAULT_WRAP),
  );
  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<WrapStage>(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const change = (key: keyof WrapLook, value: string) => {
    const next = { ...look, [key]: value };
    setLook(next);
    onDraftChange?.(next);
    setStage(0);
    setApproved(false);
  };
  const applyIdea = (idea: GiftConcept) => {
    const next = { ...look, title: idea.title, message: idea.message, ornament: idea.ornament };
    setLook(next);
    onDraftChange?.(next);
    setStage(0);
    setApproved(false);
  };
  const wrap = () => {
    if (lock.current || sending || writing) return;
    if (onSend && !look.message.trim()) {
      setProblem(ONLINE_COPY.messageRequired);
      return;
    }
    lock.current = true;
    if (calm) {
      setStage(5);
      lock.current = false;
      return;
    }
    setBusy(true);
    ([1, 2, 3, 4, 5] as const).forEach((n, i) =>
      timers.current.push(
        window.setTimeout(() => {
          setStage(n);
          play(n === 5 ? "stamp" : n === 2 || n === 3 ? "ribbon" : "paper");
          if (n === 5) {
            setBusy(false);
            lock.current = false;
          }
        }, i * 1000),
      ),
    );
  };
  const choices = (
    key: keyof WrapLook,
    label: string,
    options: { id: string; label: string }[],
  ) => (
    <fieldset className="mt-6">
      <legend className="type-label">{label}</legend>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="chip text-center"
            aria-pressed={look[key] === o.id}
            disabled={busy || sending || writing}
            onClick={() => change(key, o.id)}
          >
            {key !== "card" ? (
              <Parcel
                look={{ ...look, [key]: o.id }}
                calm
                stage={5}
                className="mx-auto aspect-[260/230] w-full"
              />
            ) : (
              <Art
                name={CARD_STYLES.find((s) => s.id === o.id)!.art}
                width={360}
                height={360}
                className="mx-auto aspect-square w-full"
              />
            )}
            <span className="block text-sm">{o.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
  if (sent)
    return (
      <div className="mx-auto max-w-xl py-6 text-center">
        {flying && !calm ? (
          <DeliveryFlight sent={sent} onComplete={() => setFlying(false)} />
        ) : (
          <Art name="st-postmark" className="mx-auto w-32" />
        )}
        <h1 className="mt-4 text-4xl font-black">{ONLINE_COPY.sent}</h1>
        {receiptNote}
        <Link to="/tree" className="btn btn-green mt-6">
          {ONLINE_COPY.inbox}
        </Link>
      </div>
    );
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
      <p role="note" className="airmail mb-6 p-1">
        <span className="type-label block bg-background px-3 py-2">{C.banner}</span>
      </p>
      <p className="type-label text-primary">{C.kicker}</p>
      <h2 className="mt-1 text-4xl sm:text-5xl">{onSend ? J.saveName : C.title}</h2>
      <p className="mt-3 max-w-2xl text-lg text-foreground/80">{onSend ? J.review : C.lead}</p>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <aside className="scallop p-5 lg:sticky lg:top-24">
          <Parcel
            look={look}
            stage={stage}
            calm={calm}
            title={stage === 0 ? C.bare : C.kicker}
            to={C.toName}
            className="mx-auto w-full max-w-sm"
          />
          {onSend && stage === 5 ? (
            <div className="mt-4 space-y-3">
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={approved}
                  disabled={sending}
                  onChange={(e) => setApproved(e.target.checked)}
                />
                <span>{ONLINE_COPY.approval}</span>
              </label>
              <button
                className="btn btn-red w-full"
                disabled={!approved || sending}
                aria-busy={sending}
                onClick={() => void send()}
              >
                {sending ? ONLINE_COPY.sending : ONLINE_COPY.send}
              </button>
            </div>
          ) : null}
          {problem ? (
            <p role="alert" className="mt-3 text-primary">
              {problem}
            </p>
          ) : null}
          {onSend ? (
            <figure className="my-4 text-center">
              <Art
                name={look.ornament ?? GIFT_ORNAMENTS[0]!.id}
                className="mx-auto h-20 w-20 object-contain"
              />
              <figcaption className="font-hand text-lg">
                {GIFT_ORNAMENTS.find((o) => o.id === look.ornament)?.label}
              </figcaption>
            </figure>
          ) : null}
          <div
            className={`paper-sheet p-4 ${look.card === "airmail" ? "border-4 border-dashed border-primary/50" : ""}`}
          >
            <FestiveInk kind="pastel" className="mb-3 w-full" />
            <p className="type-label text-primary">{C.cardPreview}</p>
            {onSend && look.title ? (
              <h3 className="font-display mt-2 text-xl font-bold">{look.title}</h3>
            ) : null}
            <p className="mt-2 font-hand text-xl">
              {C.to} {C.toName},
            </p>
            <p className="my-3 whitespace-pre-wrap break-words font-hand text-xl">{look.message}</p>
            <p className="font-hand text-lg">
              {C.from} {C.fromName}
            </p>
          </div>
          <div className="mt-5 text-center" aria-live="polite">
            {busy ? (
              <p className="font-hand text-xl">{C.wrapping[Math.max(0, stage - 1)]}</p>
            ) : stage === 5 ? (
              <>
                <p className="text-sm">{C.wrapped}</p>
                <button className="btn btn-paper btn-sm mt-3" onClick={() => setStage(0)}>
                  {C.again}
                </button>
              </>
            ) : (
              <button data-sfx="none" className="btn btn-green" onClick={wrap}>
                {C.wrap}
              </button>
            )}
          </div>
        </aside>
        <section className="min-w-0">
          <nav aria-label="Wrapping steps" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {WRAP_STEPS.map((s, i) => (
              <button
                key={s.id}
                className="chip text-sm"
                aria-current={step === i ? "step" : undefined}
                aria-pressed={step === i}
                disabled={busy || sending || writing}
                onClick={() => setStep(i)}
              >
                {s.label}
              </button>
            ))}
          </nav>
          {step === 0 ? (
            <>
              {choices("card", WRAP_STEPS[0]!.label, CARD_STYLES)}
              {onSend ? (
                <>
                  <label htmlFor="wrap-title" className="type-label mt-6 block">
                    {J.letterTitle}
                  </label>
                  <input
                    id="wrap-title"
                    className="field mt-2 w-full"
                    maxLength={40}
                    value={look.title ?? ""}
                    disabled={busy || sending || writing}
                    onChange={(e) => change("title", e.target.value)}
                  />
                </>
              ) : null}
              <label className="type-label mt-6 block" htmlFor="wrap-message">
                {C.message}
              </label>
              <textarea
                id="wrap-message"
                className="field mt-2 min-h-36 w-full"
                maxLength={300}
                value={look.message}
                disabled={busy || sending || writing}
                onChange={(e) => change("message", e.target.value)}
                aria-describedby="message-help"
              />
              <p id="message-help" className="mt-2 text-sm text-foreground/70">
                {C.messageHint} ({look.message.length}/300)
              </p>
              {onSuggest ? (
                <div className="mt-4">
                  <p className="text-sm">{J.ideaLead}</p>
                  <fieldset className="mt-4">
                    <legend className="type-label">{J.ideaMood}</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(["cosy", "playful", "heartfelt"] as const).map((value, i) => (
                        <button
                          key={value}
                          className="chip text-sm"
                          disabled={writing || busy || sending}
                          aria-pressed={mood === value}
                          onClick={() => {
                            setMood(value);
                            setIdeas([]);
                          }}
                        >
                          {J.moods[i]}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <button
                    className="btn btn-green btn-sm mt-4"
                    disabled={writing || busy || sending}
                    onClick={() => void suggest()}
                  >
                    {writing ? ONLINE_COPY.aiBusy : ONLINE_COPY.ai}
                  </button>
                  <p className="mt-2 text-sm">{ONLINE_COPY.aiNote}</p>
                  <ul className="mt-3 space-y-2">
                    {ideas.map((idea) => (
                      <li key={idea.title} className="paper-sheet p-4">
                        <div className="flex items-start gap-3">
                          <Art name={idea.ornament} className="h-16 w-16 shrink-0 object-contain" />
                          <div>
                            <h3 className="font-display text-xl font-bold">{idea.title}</h3>
                            <p className="mt-2 font-hand text-xl">{idea.message}</p>
                            <p className="mt-2 text-sm">
                              <strong>{J.ideaReason}:</strong> {idea.reason}
                            </p>
                            <p className="mt-2 text-sm">
                              {J.ideaOrnament}:{" "}
                              {GIFT_ORNAMENTS.find((o) => o.id === idea.ornament)?.label}
                            </p>
                          </div>
                        </div>
                        <button
                          className="btn btn-paper btn-sm mt-3"
                          disabled={writing || busy || sending}
                          onClick={() => applyIdea(idea)}
                        >
                          {J.ideaSelect}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </>
          ) : null}
          {onSend && step === 0 ? (
            <>
              <fieldset className="mt-6">
                <legend className="font-display text-2xl font-bold">{J.ornament}</legend>
                <p className="mt-2 text-sm">{J.ornamentLead}</p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {GIFT_ORNAMENTS.map((o) => (
                    <button
                      key={o.id}
                      className="chip text-center"
                      disabled={busy || sending || writing}
                      aria-pressed={look.ornament === o.id}
                      onClick={() => change("ornament", o.id)}
                    >
                      <Art name={o.id} className="mx-auto h-20 w-20 object-contain" />
                      <span className="mt-2 block text-sm">{o.label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-6">
                <legend className="type-label">{J.postage}</legend>
                <div className="mt-3 flex flex-wrap gap-3">
                  {availablePostage.map((o) => (
                    <button
                      key={o.id}
                      className="chip"
                      disabled={busy || sending || writing}
                      aria-pressed={look.postage === o.id}
                      onClick={() => change("postage", o.id)}
                    >
                      <PostageArt name={o.id} className="mx-auto w-16 object-contain" />
                      <span className="block text-sm">{o.label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          ) : null}
          {step === 1 ? choices("paper", WRAP_STEPS[1]!.label, PAPER_STYLES) : null}
          {step === 2 ? (
            <>
              {choices("ribbon", WRAP_STEPS[2]!.label, RIBBON_STYLES)}
              {choices("bow", "Bow", BOW_STYLES)}
              {choices("sprig", "Tuck something in", SPRIGS)}
            </>
          ) : null}
          {step === 3 ? (
            <>
              {choices("tag", "Tag", TAG_STYLES)}
              {choices("seal", "Wax seal", SEAL_STYLES)}
            </>
          ) : null}
          <div className="mt-6 flex justify-between">
            <button
              className="btn btn-paper btn-sm"
              disabled={step === 0 || busy || sending}
              onClick={() => setStep(step - 1)}
            >
              {C.back}
            </button>
            <button
              className="btn btn-paper btn-sm"
              disabled={step === 3 || busy || sending}
              onClick={() => setStep(step + 1)}
            >
              {C.next}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
