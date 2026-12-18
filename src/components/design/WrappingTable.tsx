/** Approved wrapping design shared by review and real, sender-approved delivery. */
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { FlipCard, PostcardFront, type CardLike } from "@/components/Postcard";
import { FestiveInk } from "@/components/design/FestiveInk";
import { Art } from "@/components/Art";
import { Parcel, type WrapStage } from "@/components/design/Parcel";
import {
  CARD_STYLES,
  CARD_BACKGROUNDS,
  CARD_PATTERNS,
  CARD_BORDERS,
  PAPER_STYLES,
  RIBBON_STYLES,
  BOW_STYLES,
  TAG_STYLES,
  SEAL_STYLES,
  SPRIGS,
  DEFAULT_WRAP,
  WRAP_STEPS,
  GIFT_WRAP_STEPS,
  GIFT_PREVIEW_COPY as G,
  POSTCARD_PICTURES,
  postcardPicture,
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
  const heading = useRef<HTMLHeadingElement>(null);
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
    if (!onSend || !isReview || !approved || stage !== 5 || sendLock.current) return;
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
  const steps = onSend ? GIFT_WRAP_STEPS : WRAP_STEPS;
  const current = onSend
    ? GIFT_WRAP_STEPS[step]!.id
    : (["letter", "paper", "ribbon", "tag"] as const)[step]!;
  const isReview = current === "review";
  const guided = !!onSend;
  const goStep = (next: number) => {
    setProblem("");
    setApproved(false);
    setStep(next);
  };
  const next = () => {
    if (guided && current === "letter" && !look.message.trim()) {
      setProblem(ONLINE_COPY.messageRequired);
      return;
    }
    goStep(Math.min(step + 1, steps.length - 1));
  };
  useEffect(() => {
    if (guided) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView?.({ block: "start", behavior: "instant" });
    }
  }, [step, guided]);
  const selectedOrnament = GIFT_ORNAMENTS.find((o) => o.id === look.ornament) ?? GIFT_ORNAMENTS[0]!;
  const previewCard: CardLike = {
    title: look.title?.trim() || G.previewTitle,
    message: look.message,
    design: {
      template: postcardPicture(look).id,
      paper: look.cardBackground ?? "frost",
      font: "hand",
      stamp: look.postage ?? POSTAGE[0]!.id,
      stickers: [],
      border: look.cardBorder ?? (look.card === "airmail" ? "airmail" : "none"),
    },
    fromName: G.previewFrom,
    toName: recipient ?? G.previewTo,
    createdAt: new Date().toISOString(),
    number: 1225,
    simulated: !onSend,
    source: "club",
    parcel: look,
  };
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
    setProblem("");
  };
  const applyIdea = (idea: GiftConcept) => {
    const next = { ...look, title: idea.title, message: idea.message, ornament: idea.ornament };
    setLook(next);
    onDraftChange?.(next);
    setStage(0);
    setApproved(false);
    setProblem("");
  };
  const wrap = () => {
    if (lock.current || sending || writing || (onSend && !isReview)) return;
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
            {key === "card" && onSend ? (
              <PostcardFront card={{ ...previewCard, parcel: { ...look, card: o.id } }} />
            ) : key !== "card" ? (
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
      <p className="mt-3 max-w-2xl text-lg text-foreground/80">{onSend ? G.guideLead : C.lead}</p>
      {onSend ? (
        <div className="mx-auto mt-6 mb-6 max-w-3xl" aria-label="Gift progress">
          <p className="type-label text-primary">{G.step(step + 1, steps.length)}</p>
          <progress
            className="mt-3 h-2 w-full accent-primary"
            value={step + 1}
            max={steps.length}
            aria-label={G.step(step + 1, steps.length)}
          />
          <h3
            ref={heading}
            tabIndex={-1}
            className="font-display mt-4 scroll-mt-6 text-3xl font-bold outline-none"
          >
            {GIFT_WRAP_STEPS[step]!.label}
          </h3>
          {isReview ? <p className="mt-3">{G.reviewLead}</p> : null}
        </div>
      ) : null}
      <div
        className={`mt-8 ${onSend ? "mx-auto max-w-3xl" : "grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]"}`}
      >
        {!onSend || isReview ? (
          <aside
            className={
              onSend
                ? "scallop p-5"
                : "scallop order-2 scroll-mt-6 p-5 lg:sticky lg:top-24 lg:order-1"
            }
          >
            {onSend ? (
              <section aria-label={G.selected} className="paper-sheet mb-4 p-4">
                <p className="type-label text-primary">{G.selected}</p>
                <div className="mt-3 flex items-center gap-4">
                  <Art
                    name={selectedOrnament.id}
                    alt={selectedOrnament.label}
                    className="h-24 w-24 shrink-0 object-contain"
                  />
                  <div>
                    <h3 className="font-display text-xl font-bold">{selectedOrnament.label}</h3>
                    <p className="mt-1 text-sm">{G.includes}</p>
                    <button
                      className="link-ink mt-2 text-sm"
                      disabled={busy || sending || writing}
                      onClick={() => goStep(0)}
                    >
                      {G.change}
                    </button>
                  </div>
                </div>
              </section>
            ) : null}
            <Parcel
              look={look}
              stage={stage}
              calm={calm}
              title={stage === 0 ? C.bare : C.kicker}
              to={C.toName}
              className="mx-auto w-full max-w-sm"
            />
            {problem ? (
              <p role="alert" className="mt-3 text-primary">
                {problem}
              </p>
            ) : null}
            {onSend ? (
              <section aria-label={G.cardPreview} className="mt-4">
                <p className="type-label mb-3 text-primary">{G.cardPreview}</p>
                <FlipCard card={previewCard} />
              </section>
            ) : (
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
                <p className="my-3 whitespace-pre-wrap break-words font-hand text-xl">
                  {look.message}
                </p>
                <p className="font-hand text-lg">
                  {C.from} {C.fromName}
                </p>
              </div>
            )}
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
        ) : null}
        <section className="order-1 min-w-0 lg:order-2">
          {!onSend ? (
            <nav aria-label="Wrapping steps" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {WRAP_STEPS.map((item, i) => (
                <button
                  key={item.id}
                  className="chip text-sm"
                  aria-current={step === i ? "step" : undefined}
                  disabled={busy || sending || writing}
                  onClick={() => goStep(i)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          ) : null}
          {problem && !isReview ? (
            <p role="alert" className="mt-4 text-primary">
              {problem}
            </p>
          ) : null}
          {onSend && step === 0 ? (
            <>
              <fieldset className="mt-6">
                <legend className="font-display text-2xl font-bold">{G.giftTitle}</legend>
                <p className="mt-2 text-sm">{G.giftLead}</p>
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
            </>
          ) : null}
          {onSend && current === "picture" ? (
            <fieldset className="mt-6">
              <legend className="font-display text-2xl font-bold">{G.illustration}</legend>
              <p className="mt-2 text-sm">{G.illustrationLead}</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {POSTCARD_PICTURES.map((picture) => (
                  <button
                    key={picture.id}
                    className="chip min-w-0 p-2 text-center"
                    disabled={busy || sending || writing}
                    aria-pressed={postcardPicture(look).id === picture.id}
                    onClick={() => change("illustration", picture.id)}
                  >
                    <PostcardFront
                      card={{ ...previewCard, parcel: { ...look, illustration: picture.id } }}
                    />
                    <span className="mt-2 block text-sm">{picture.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}

          {current === "letter" ? (
            <>
              {!onSend ? choices("card", WRAP_STEPS[0]!.label, CARD_STYLES) : null}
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
          {onSend && current === "letter" ? (
            <>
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
          {current === "paper"
            ? choices(
                "paper",
                onSend ? GIFT_WRAP_STEPS[4]!.label : WRAP_STEPS[1]!.label,
                PAPER_STYLES,
              )
            : null}
          {current === "ribbon" ? (
            <>
              {choices(
                "ribbon",
                onSend ? GIFT_WRAP_STEPS[5]!.label : WRAP_STEPS[2]!.label,
                RIBBON_STYLES,
              )}
              {choices("bow", "Bow", BOW_STYLES)}
              {choices("sprig", "Tuck something in", SPRIGS)}
            </>
          ) : null}
          {current === "tag" ? (
            <>
              {choices("tag", "Tag", TAG_STYLES)}
              {choices("seal", "Wax seal", SEAL_STYLES)}
            </>
          ) : null}
          {onSend && current === "background" ? (
            <>
              <p className="mt-3">{G.backgroundLead}</p>
              <div className="paper-sheet mx-auto mt-5 max-w-lg">
                <PostcardFront card={previewCard} />
              </div>
              <fieldset className="mt-6">
                <legend className="type-label">{G.background}</legend>
                <div className="mt-3 flex flex-wrap gap-3">
                  {CARD_BACKGROUNDS.map((o) => (
                    <button
                      key={o.id}
                      className="chip"
                      aria-pressed={(look.cardBackground ?? "frost") === o.id}
                      onClick={() => change("cardBackground", o.id)}
                    >
                      <span
                        className="mb-2 block h-8 rounded-sm border border-foreground/20"
                        style={{ background: o.bg }}
                      />
                      {o.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-6">
                <legend className="type-label">{G.pattern}</legend>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {CARD_PATTERNS.map((o) => (
                    <button
                      key={o.id}
                      className="chip p-2 text-center"
                      aria-pressed={(look.cardPattern ?? "snow") === o.id}
                      onClick={() => change("cardPattern", o.id)}
                    >
                      <PostcardFront
                        card={{ ...previewCard, parcel: { ...look, cardPattern: o.id } }}
                      />
                      <span className="mt-2 block text-sm">{o.label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-6">
                <legend className="type-label">{G.border}</legend>
                <div className="mt-3 flex flex-wrap gap-3">
                  {CARD_BORDERS.map((o) => (
                    <button
                      key={o.id}
                      className="chip"
                      aria-pressed={
                        (look.cardBorder ?? (look.card === "airmail" ? "airmail" : "none")) === o.id
                      }
                      onClick={() => change("cardBorder", o.id)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              {choices("card", G.format, CARD_STYLES)}
            </>
          ) : null}
          {onSend && current === "letter" ? (
            <section aria-label={G.cardPreview} className="paper-sheet mx-auto mt-6 max-w-lg p-3">
              <FlipCard card={previewCard} />
            </section>
          ) : null}
          <div className="mt-8 flex justify-between gap-4">
            <button
              className="btn btn-paper btn-sm"
              disabled={step === 0 || busy || sending || writing}
              onClick={() => goStep(step - 1)}
            >
              {C.back}
            </button>
            {!isReview ? (
              <button
                className="btn btn-green btn-sm"
                disabled={busy || sending || writing || (!onSend && step === steps.length - 1)}
                onClick={next}
              >
                {onSend && step === steps.length - 2 ? G.nextReview : C.next}
              </button>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
