/** Lets players compose, decorate and approve a gift. */
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useSession } from "@/lib/session";
import { RealGiftDesk } from "@/components/RealGiftDesk";
import { GiftPaths } from "@/components/GiftPaths";
import { MENU_COPY } from "@/content/navigation";
import { Art } from "@/components/Art";
import { DeliveryFlight } from "@/components/DeliveryFlight";
import { GiftBox } from "@/components/GiftBox";
import { PostcardBack, PostcardFront, type CardLike } from "@/components/Postcard";
import { NeedsPlayer, Says, Shell } from "@/components/Shell";
import {
  BORDERS,
  GIFT_PREVIEW,
  WORKSHOP_PREVIEW_COPY,
  KINDS,
  PAPERS,
  POSTAGE,
  RIBBONS,
  SEALS,
  STICKERS,
  TEMPLATES,
  TONES,
  WRAP_PAPERS,
  ACHIEVEMENTS,
} from "@/content/christmas";
import { DEMO_RECIPIENTS } from "@/content/samples";
import { actions, useGame } from "@/game/store";
import type { CardDesign, Gift, GiftKind, Tone, Wrap } from "@/game/types";
import { localWriter } from "@/services/local-writer";
import { play } from "@/lib/sound";
import { seo } from "@/lib/seo";
import { useCalm } from "@/lib/use-ready";

export const Route = createFileRoute("/workshop")({
  head: () => seo(MENU_COPY.send, MENU_COPY.sendLead),
  component: WorkshopPage,
});

function WorkshopPage() {
  const { user } = useSession();
  return (
    <Shell>
      {user ? (
        <RealGiftDesk />
      ) : (
        <>
          <section className="mx-auto mb-8 max-w-4xl">
            <h1 className="text-primary text-4xl font-black sm:text-5xl">{MENU_COPY.send}</h1>
            <p className="mt-3">{MENU_COPY.sendLead}</p>
            <GiftPaths signedIn={false} />
          </section>
          <NeedsPlayer>
            <Workshop />
          </NeedsPlayer>
        </>
      )}
    </Shell>
  );
}

const STEPS = ["Gift type", "Personality", "Message", "Postcard", "Wrapping", "Send"];
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)] as T;

function Workshop() {
  const g = useGame();
  const calm = useCalm();
  const to = g.assignment;
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<GiftKind>("postcard");
  const [tone, setTone] = useState<Tone>("funny");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [ideas, setIdeas] = useState<{ title: string; message: string }[]>([]);
  const [design, setDesign] = useState<CardDesign>({
    template: "house",
    paper: "frost",
    font: "hand",
    stamp: "st-collector",
    stickers: [],
    border: "airmail",
  });
  const [customIllustration, setCustomIllustration] = useState(false);
  const [wrap, setWrap] = useState<Wrap>({
    paper: "stripes",
    ribbon: "red",
    tag: "For you",
    seal: "red",
    sticker: null,
  });
  const [approved, setApproved] = useState(false);
  const [sent, setSent] = useState<Gift | null>(null);
  const [flying, setFlying] = useState(false);
  const locked = (unlock: string | null) => !!unlock && !g.stamps[unlock];
  const stampName = (id: string | null) => ACHIEVEMENTS.find((a) => a.id === id)?.name ?? "";

  if (sent) {
    return (
      <div className="mx-auto max-w-xl py-6 text-center">
        {flying && !calm ? (
          <DeliveryFlight sent={sent} onComplete={() => setFlying(false)} />
        ) : (
          <Art name={calm ? "postbird" : "st-postmark"} className="mx-auto w-40" />
        )}
        <h2 className="mt-4 text-4xl font-black sm:text-5xl">Off it goes!</h2>
        <p className="mt-3">
          Your gift for <strong>{sent.toName}</strong> is in the Post Bird’s beak.
        </p>
        <p className="type-label bg-butter mx-auto mt-3 inline-block px-2 py-1">
          Demo delivery · {sent.toName} is a sample recipient, not a real player
        </p>
        <p className="mt-3 text-sm">
          Keep an eye on your mailbox. A simulated surprise will arrive under your tree in a few
          seconds.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/tree" className="btn btn-red">
            Back to my tree
          </Link>
          <Link to="/scrapbook" className="btn btn-paper">
            See my collection
          </Link>
        </div>
      </div>
    );
  }

  if (!to) {
    return (
      <div className="mx-auto max-w-2xl">
        <h2 className="text-4xl font-black sm:text-5xl">Santa’s Stationery Workshop</h2>
        <Says who="reindeer" className="mt-4">
          <p>
            You do not have a recipient yet. Pick a practice recipient to try the desk. They are
            sample characters, not real players.
          </p>
        </Says>
        <div className="grid gap-3 sm:grid-cols-3">
          {DEMO_RECIPIENTS.map((r) => (
            <button
              key={r.id}
              type="button"
              className="chip flex flex-col items-center gap-1 p-4 text-center"
              onClick={() => actions.setAssignment(r)}
            >
              <Art name={r.avatar} className="w-20" />
              <span className="font-display text-xl font-bold">{r.name}</span>
              <span className="type-label text-muted-foreground">Demo recipient</span>
            </button>
          ))}
        </div>
        <p className="mt-5 text-sm">
          Playing with friends?{" "}
          <Link to="/clubs" className="link-ink">
            Start a round in a club
          </Link>{" "}
          to get a recipient there.
        </p>
      </div>
    );
  }

  const card: CardLike = {
    title: title.trim() || GIFT_PREVIEW[kind].title,
    message,
    design,
    fromName: "A mystery friend",
    toName: to.name,
    createdAt: new Date().toISOString(),
    number: 1225 + g.counter,
    simulated: true,
    source: "demo",
  };
  const ask = async () => {
    play("pencil");
    setIdeas(await localWriter.suggest({ kind, tone, recipientName: to.name, hints: to.hints }));
  };
  const restyle = async (style: "funnier" | "sweeter") =>
    setMessage(await localWriter.restyle(message, style));
  const send = () => {
    const made = actions.sendGift({
      kind,
      tone,
      title: title.trim() || GIFT_PREVIEW[kind].title,
      message: message.trim(),
      design,
      wrap,
    });
    if (made) {
      // Sleigh bells as it leaves; the postmark thump is timed to land with the stamp in the animation.
      play("sleigh");
      if (!calm) play("stamp", 1.25);
      setFlying(true);
      setSent(made);
      window.scrollTo({ top: 0 });
    }
  };
  const canNext = step !== 2 || message.trim().length > 0;

  return (
    <div>
      {to.demo ? (
        <p role="note" className="scallop mb-5 p-4 font-medium">
          {WORKSHOP_PREVIEW_COPY.practiceNote(to.name)}
        </p>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="type-label text-orange">Santa’s Stationery Workshop</p>
          <h2 className="text-3xl leading-none font-black sm:text-5xl">
            {to.demo ? WORKSHOP_PREVIEW_COPY.practiceTitle(to.name) : `A gift for ${to.name}`}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Art name={to.avatar} className="w-12" />
          <p className="text-sm leading-tight">
            {to.demo ? <span className="type-label bg-butter px-1">Demo recipient</span> : null}
            <span className="block">Likes: {to.hints.join(", ") || "surprises"}</span>
          </p>
        </div>
      </div>
      <Art name="fl-ribbon" className="mt-3 w-40" />
      <ol
        className="border-ink/25 my-5 flex gap-1 overflow-x-auto border-y border-dashed py-2 text-sm"
        aria-label="Steps"
      >
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              aria-current={i === step ? "step" : undefined}
              className={`font-type px-2 py-1 whitespace-nowrap ${i === step ? "bg-primary text-primary-foreground" : i < step ? "text-ink underline" : "text-muted-foreground"}`}
            >
              {i + 1}. {s}
            </button>
          </li>
        ))}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
        <section className="min-w-0">
          {step === 0 ? (
            <Pane title="What are you sending?">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" data-sfx="paper">
                {KINDS.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={kind === k.id}
                    className="chip flex flex-col items-center gap-1 p-3 text-center"
                    onClick={() => {
                      setKind(k.id);
                      // Gift types need visible feedback, without replacing a hand-picked illustration.
                      if (!customIllustration)
                        setDesign((d) => ({
                          ...d,
                          template:
                            k.id === "surprise"
                              ? pick(TEMPLATES.filter((t) => !locked(t.unlock))).id
                              : GIFT_PREVIEW[k.id].template,
                        }));
                      if (k.id === "surprise") setTone(pick(TONES).id);
                    }}
                  >
                    <Art name={k.art} className="w-16" />
                    <span className="font-display leading-tight font-bold">{k.label}</span>
                    <span className="text-muted-foreground text-xs">{k.blurb}</span>
                  </button>
                ))}
              </div>
            </Pane>
          ) : null}
          {step === 1 ? (
            <Pane title="Give it a personality">
              <div className="flex flex-wrap gap-3">
                {TONES.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={tone === t.id}
                    className="chip font-display px-6 py-3 text-xl font-bold"
                    style={{ rotate: `${(i % 3) - 1}deg` }}
                    onClick={() => setTone(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </Pane>
          ) : null}
          {step === 2 ? (
            <Pane title="Write the message">
              <label htmlFor="title" className="type-label block">
                Title on the front
              </label>
              <input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={40}
                placeholder="The Golden Mitten Award"
                className="sketch bg-paper font-type mt-1 w-full px-3 py-2"
              />
              <label htmlFor="msg" className="type-label mt-4 block">
                Your message
              </label>
              <textarea
                id="msg"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={() => play("pencil")}
                maxLength={420}
                rows={5}
                placeholder={`Dear ${to.name}...`}
                className="sketch bg-paper font-hand mt-1 w-full px-3 py-2 text-2xl leading-snug"
              />
              <p className="text-muted-foreground text-right text-xs">{message.length}/420</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="btn btn-green btn-sm" onClick={ask}>
                  {ideas.length ? "Another idea, please" : "Ask the elves for ideas"}
                </button>
                <button
                  type="button"
                  className="btn btn-paper btn-sm"
                  disabled={!message.trim()}
                  onClick={() => restyle("funnier")}
                >
                  Make it funnier
                </button>
                <button
                  type="button"
                  className="btn btn-paper btn-sm"
                  disabled={!message.trim()}
                  onClick={() => restyle("sweeter")}
                >
                  Make it sweeter
                </button>
              </div>
              {ideas.length ? (
                <ul className="mt-4 space-y-2" aria-label="Suggested messages">
                  {ideas.map((idea, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        className="chip w-full"
                        onClick={() => {
                          setTitle(idea.title);
                          setMessage(idea.message);
                        }}
                      >
                        <span className="font-type block text-sm">{idea.title}</span>
                        <span className="font-hand text-xl leading-tight">{idea.message}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="text-muted-foreground mt-3 text-xs">
                Ideas use only the “likes” shown above. {to.name}’s private answers are never shown
                to you.
              </p>
            </Pane>
          ) : null}
          {step === 3 ? (
            <Pane title="Design the postcard">
              <Picker label="Illustration">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    disabled={locked(t.unlock)}
                    aria-pressed={design.template === t.id}
                    title={locked(t.unlock) ? `Earn the ${stampName(t.unlock)} stamp` : t.label}
                    className="chip relative w-[calc(25%-0.400rem)] min-w-20 p-1 text-center disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() => {
                      setCustomIllustration(true);
                      setDesign({ ...design, template: t.id });
                    }}
                  >
                    <Art name={t.art} className="mx-auto h-14 object-contain" />
                    <span className="block text-[0.650rem] leading-tight">
                      {locked(t.unlock) ? `Locked: ${stampName(t.unlock)}` : t.label}
                    </span>
                  </button>
                ))}
              </Picker>
              <Picker label="Paper">
                {PAPERS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={design.paper === p.id}
                    aria-label={p.label}
                    title={p.label}
                    className="chip h-11 w-11 p-0"
                    style={{ background: p.bg }}
                    onClick={() => setDesign({ ...design, paper: p.id })}
                  />
                ))}
              </Picker>
              <Picker label="Border">
                {BORDERS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={design.border === b.id}
                    className="chip text-sm"
                    onClick={() => setDesign({ ...design, border: b.id })}
                  >
                    {b.label}
                  </button>
                ))}
              </Picker>
              <Picker label="Lettering on the back">
                <button
                  type="button"
                  aria-pressed={design.font === "hand"}
                  className="chip font-hand text-xl"
                  onClick={() => setDesign({ ...design, font: "hand" })}
                >
                  Handwritten
                </button>
                <button
                  type="button"
                  aria-pressed={design.font === "type"}
                  className="chip font-type text-sm"
                  onClick={() => setDesign({ ...design, font: "type" })}
                >
                  Typewriter
                </button>
              </Picker>
              <Picker label="Postage stamp" sfx="stamp">
                {POSTAGE.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={design.stamp === s.id}
                    aria-label={s.label}
                    className="chip p-1"
                    onClick={() => setDesign({ ...design, stamp: s.id })}
                  >
                    <Art name={s.id} className="w-12" />
                  </button>
                ))}
              </Picker>
              <Picker label="Stickers (up to four)">
                {STICKERS.map((s) => {
                  const on = design.stickers.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={on}
                      aria-label={s.label}
                      className="chip p-1"
                      onClick={() =>
                        setDesign({
                          ...design,
                          stickers: on
                            ? design.stickers.filter((x) => x !== s.id)
                            : [...design.stickers, s.id].slice(-4),
                        })
                      }
                    >
                      <Art name={s.id} className="h-10 w-10 object-contain" />
                    </button>
                  );
                })}
              </Picker>
            </Pane>
          ) : null}
          {step === 4 ? (
            <Pane title="Wrap it up">
              <div className="grid gap-6 sm:grid-cols-[11rem_1fr]">
                <GiftBox wrap={wrap} className="anim-jiggle mx-auto h-52 w-44" />
                <div>
                  <Picker label="Wrapping paper">
                    {WRAP_PAPERS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        disabled={locked(p.unlock)}
                        aria-pressed={wrap.paper === p.id}
                        className="chip text-sm disabled:cursor-not-allowed disabled:opacity-40"
                        onClick={() => setWrap({ ...wrap, paper: p.id })}
                      >
                        {locked(p.unlock) ? `${p.label} (locked: ${stampName(p.unlock)})` : p.label}
                      </button>
                    ))}
                  </Picker>
                  <Picker label="Ribbon">
                    {RIBBONS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        aria-pressed={wrap.ribbon === r.id}
                        aria-label={`${r.label} ribbon`}
                        title={r.label}
                        className="chip h-10 w-10 p-0"
                        style={{ background: r.color }}
                        onClick={() => setWrap({ ...wrap, ribbon: r.id })}
                      />
                    ))}
                  </Picker>
                  <Picker label="Wax seal" sfx="stamp">
                    {SEALS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={wrap.seal === s.id}
                        aria-label={s.label}
                        title={s.label}
                        className="chip h-10 w-10 rounded-full p-0"
                        style={{ background: s.color }}
                        onClick={() => setWrap({ ...wrap, seal: s.id })}
                      />
                    ))}
                  </Picker>
                  <Picker label="Sticker">
                    <button
                      type="button"
                      aria-pressed={!wrap.sticker}
                      className="chip text-sm"
                      onClick={() => setWrap({ ...wrap, sticker: null })}
                    >
                      None
                    </button>
                    {STICKERS.slice(0, 5).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={wrap.sticker === s.id}
                        aria-label={s.label}
                        className="chip p-1"
                        onClick={() => setWrap({ ...wrap, sticker: s.id })}
                      >
                        <Art name={s.id} className="h-9 w-9 object-contain" />
                      </button>
                    ))}
                  </Picker>
                  <label htmlFor="tag" className="type-label mt-3 block">
                    Gift tag
                  </label>
                  <input
                    id="tag"
                    value={wrap.tag}
                    onChange={(e) => setWrap({ ...wrap, tag: e.target.value })}
                    maxLength={24}
                    className="sketch bg-paper font-hand mt-1 w-full px-3 py-1 text-2xl"
                  />
                </div>
              </div>
            </Pane>
          ) : null}
          {step === 5 ? (
            <Pane title="One last look">
              <div className="grid gap-5 sm:grid-cols-2">
                <figure>
                  <div className="paper-sheet -rotate-1">
                    <PostcardFront card={card} />
                  </div>
                  <figcaption className="type-label mt-2 text-center">Front</figcaption>
                </figure>
                <figure>
                  <div className="paper-sheet rotate-1">
                    <PostcardBack card={card} />
                  </div>
                  <figcaption className="type-label mt-2 text-center">Back</figcaption>
                </figure>
              </div>
              <div className="mt-5 flex items-center gap-4">
                <GiftBox wrap={wrap} className="h-28 w-24 shrink-0" />
                <p className="text-sm">
                  Wrapped with a tag that says{" "}
                  <span className="font-hand text-xl">“{wrap.tag || "For you"}”</span>. {to.name}{" "}
                  will not know it is from you unless you sign it.
                </p>
              </div>
              <label className="mt-5 flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={approved}
                  onChange={(e) => setApproved(e.target.checked)}
                  className="accent-primary mt-1 h-5 w-5"
                />
                <span>I have read my gift and I am happy to send it to {to.name}.</span>
              </label>
              <button
                type="button"
                className="btn btn-red mt-5 text-xl"
                disabled={!approved}
                onClick={send}
              >
                Send a Little Magic
              </button>
            </Pane>
          ) : null}
          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              className="link-ink"
              onClick={() => setStep(step - 1)}
              disabled={step === 0}
              hidden={step === 0}
            >
              Back
            </button>
            <span />
            {step < 5 ? (
              <button
                type="button"
                className="btn btn-red"
                disabled={!canNext}
                onClick={() => setStep(step + 1)}
              >
                {step === 4 ? "Preview my gift" : "Next"}
              </button>
            ) : null}
          </div>
        </section>

        {step < 5 ? (
          <aside className="lg:sticky lg:top-4 lg:self-start" aria-label="Live postcard preview">
            <p className="type-label mb-2">Live preview</p>
            <p role="status" className="mb-2 text-sm">
              {KINDS.find((k) => k.id === kind)?.label} · {TONES.find((t) => t.id === tone)?.label}
            </p>
            <p className="text-muted-foreground mb-3 text-xs">
              {WORKSHOP_PREVIEW_COPY.customization}
            </p>
            {step === 4 ? <GiftBox wrap={wrap} className="mx-auto mb-3 h-40 w-32" /> : null}
            <div className="paper-sheet -rotate-1">
              <PostcardFront card={card} />
            </div>
            <div className="paper-sheet mt-3 rotate-1">
              <PostcardBack
                card={{ ...card, message: message || WORKSHOP_PREVIEW_COPY.emptyMessage }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <Art name="obj-desk" className="w-20" />
              <Art name="santa-coffee" className="w-20" />
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

function Pane({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
      <h2 className="mb-4 text-2xl font-black sm:text-3xl">{title}</h2>
      {children}
    </motion.div>
  );
}
/** A row of choices. Picking a card or wrapping makes a paper sound; stamps and seals make a stamp tap. */
function Picker({
  label,
  children,
  sfx = "paper",
}: {
  label: string;
  children: React.ReactNode;
  sfx?: "paper" | "stamp";
}) {
  return (
    <fieldset className="mb-4" data-sfx={sfx}>
      <legend className="type-label mb-1.5">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}
