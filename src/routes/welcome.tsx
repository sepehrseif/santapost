/** Introduces Santa and delivers the one-time welcome gift. */
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Art } from "@/components/Art";
import { Envelope, WaxSeal } from "@/components/Envelope";
import { SealOpeningArrow } from "@/components/design/FestiveInk";
import { Logo, Says, SoundToggle, useClubChores } from "@/components/Shell";
import { AVATARS, QUESTIONS, SANTA_LETTER, TRANSITION_COPY } from "@/content/christmas";
import { actions, useGame } from "@/game/store";
import { duckMusic } from "@/lib/audio";
import { play } from "@/lib/sound";
import { seo } from "@/lib/seo";
import { saveTaste } from "@/lib/tastes.functions";
import { useSession } from "@/lib/session";
import { TASTE_COPY } from "@/content/taste";
import { FIRST_LETTER_COPY } from "@/content/welcome";
import { useCalm, useReady } from "@/lib/use-ready";

export const Route = createFileRoute("/welcome")({
  head: () =>
    seo(
      "A letter from Santa",
      "Santa found a forgotten present with your name on it. Open the envelope to find your missing gift.",
    ),
  component: Welcome,
});

type Step = "envelope" | "letter" | "persona";

function Welcome() {
  const g = useGame();
  const ready = useReady();
  const calm = useCalm();
  const navigate = useNavigate();
  const [finding, setFinding] = useState(false);
  const [findError, setFindError] = useState(false);
  const findingRef = useRef(false);
  const [step, setStep] = useState<Step>("envelope");
  useClubChores();

  useEffect(() => {
    if (ready && g.mode === "none") actions.startPlayer();
  }, [ready, g.mode]);

  // The music steps back while Santa's letter is on the table, and returns afterwards.
  const reading = step !== "persona";
  useEffect(() => (reading ? duckMusic() : undefined), [reading]);

  // Show feedback immediately and ignore extra taps while the tree is opening.
  const finish = async () => {
    if (findingRef.current) return;
    findingRef.current = true;
    setFinding(true);
    setFindError(false);
    try {
      actions.claimWelcome();
      await navigate({ to: "/tree" });
    } catch {
      setFindError(true);
    } finally {
      findingRef.current = false;
      setFinding(false);
    }
  };
  const findGift = () => {
    if (g.player) finish();
    else setStep("persona");
  };

  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col px-4">
      <header className="flex items-center justify-between py-3">
        <Logo small />
        <SoundToggle />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center py-6">
        {/* Replace stages immediately so fading artwork never leaves an empty page. */}
        <>
          {step === "envelope" ? (
            <motion.div
              key="env"
              className="w-full max-w-lg text-center"
              initial={calm ? false : { y: -500, rotate: -24 }}
              animate={{ y: 0, rotate: -3 }}
              transition={{ type: "spring", bounce: 0.35, duration: 0.6 }}
            >
              <Envelope
                to={g.player?.name ?? "You (yes, you)"}
                className="w-full"
                seal={
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-full left-1/2 mb-2 h-16 w-16 -translate-x-1/2 sm:h-20 sm:w-20"
                    >
                      <SealOpeningArrow
                        className={`text-primary h-full w-full ${calm ? "" : "anim-seal-cue"}`}
                      />
                    </span>
                    <button
                      type="button"
                      autoFocus
                      onClick={() => {
                        play("envelope");
                        actions.seeWelcome();
                        setStep("letter");
                      }}
                      className="anim-jiggle block w-full rounded-full"
                      aria-label="Break the red wax seal and open Santa’s letter"
                      aria-describedby="first-letter-hint"
                    >
                      <WaxSeal />
                    </button>
                  </div>
                }
              />
              <p id="first-letter-hint" className="font-hand text-primary mt-6 rotate-3 text-3xl">
                {FIRST_LETTER_COPY.sealHint}
              </p>
              <p className="mt-2 text-sm">{FIRST_LETTER_COPY.nextHint}</p>
              <p className="type-label text-muted-foreground mt-1">
                One-time welcome gift from Santa · not from another player
              </p>
            </motion.div>
          ) : null}

          {step === "letter" ? (
            <motion.article
              key="letter"
              className="paper-sheet relative w-full max-w-xl origin-top px-6 py-8 sm:px-10"
              initial={calm ? false : { scaleY: 0.96, rotateX: -5, opacity: 1 }}
              animate={{ scaleY: 1, rotateX: 0, opacity: 1 }}
              transition={{ duration: calm ? 0 : 0.3, ease: [0.2, 1.1, 0.4, 1] }}
            >
              <div className="border-ink/30 flex items-center justify-between gap-3 border-b border-dashed pb-3">
                <p className="type-label">
                  North Pole · Office of S. Claus
                  <br />
                  Department of Late Deliveries
                </p>
                <Art name="santa" alt="Santa’s official stamp" className="w-16 rotate-6" />
              </div>
              <div className="font-hand mt-5 space-y-3 text-[1.550rem] leading-snug">
                {SANTA_LETTER.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p className="pt-2">With love,</p>
                <p className="text-primary -rotate-3 text-5xl font-bold">Santa</p>
              </div>
              <Art
                name="st-postmark"
                className="absolute right-4 bottom-24 w-32 -rotate-12 opacity-70 mix-blend-multiply"
              />
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  autoFocus
                  className="btn btn-red"
                  disabled={finding}
                  aria-busy={finding}
                  onClick={findGift}
                >
                  {finding ? TRANSITION_COPY.finding : TRANSITION_COPY.find}
                </button>
                <p role="status" className="font-hand text-xl">
                  {findError ? TRANSITION_COPY.retry : finding ? TRANSITION_COPY.finding : ""}
                </p>
                {g.welcomeClaimed ? (
                  <Link to="/tree" className="link-ink text-sm">
                    Back to my tree
                  </Link>
                ) : null}
              </div>
            </motion.article>
          ) : null}

          {step === "persona" ? (
            <Persona key="persona" onDone={finish} busy={finding} problem={findError} />
          ) : null}
        </>
      </main>
      <footer className="pb-5 text-center text-sm">
        {step !== "persona" ? (
          <button type="button" className="link-ink" disabled={finding} onClick={findGift}>
            Skip the story
          </button>
        ) : null}
      </footer>
    </div>
  );
}

function Persona({
  onDone,
  busy,
  problem,
}: {
  onDone: () => void;
  busy: boolean;
  problem: boolean;
}) {
  const { user } = useSession();
  const [tasteBusy, setTasteBusy] = useState(false);
  const [tasteProblem, setTasteProblem] = useState("");
  const tasteLock = useRef(false);
  const [questions] = useState(() => [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 3));
  const [i, setI] = useState(-1);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("av-fox");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [own, setOwn] = useState("");
  const q = questions[i];

  const save = async (a: Record<string, string>) => {
    if (tasteLock.current) return;
    tasteLock.current = true;
    setTasteBusy(true);
    setTasteProblem("");
    try {
      if (user) {
        const result = await saveTaste({ data: a });
        if (!result.ok) throw new Error(TASTE_COPY.error);
      }
      actions.savePlayer({ name: name.trim() || "Mystery Guest", avatar, answers: user ? {} : a });
      onDone();
    } catch {
      setTasteProblem(TASTE_COPY.error);
    } finally {
      tasteLock.current = false;
      setTasteBusy(false);
    }
  };
  const answer = (value: string | null) => {
    const a = value && q ? { ...answers, [q.id]: value } : answers;
    setAnswers(a);
    setOwn("");
    if (i + 1 >= questions.length) save(a);
    else setI(i + 1);
  };

  return (
    <motion.div
      className="w-full max-w-xl"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {tasteProblem ? (
        <p role="alert" className="paper-sheet mb-3 p-3">
          {tasteProblem}
          <button className="link-ink ml-2" onClick={() => void save(answers)}>
            {TRANSITION_COPY.retry}
          </button>
        </p>
      ) : null}
      {tasteBusy ? (
        <p role="status" className="font-hand mb-3 text-xl">
          {TASTE_COPY.saving}
        </p>
      ) : null}
      {/* New players finish here, so progress and retry must show on this step too. */}
      <div
        inert={busy || tasteBusy}
        aria-busy={busy || tasteBusy}
        className={busy || tasteBusy ? "opacity-60" : ""}
      >
        {i === -1 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setI(0);
            }}
          >
            <Says>
              <h1 className="text-2xl font-black">
                I’m Pip. What should the elves write on your nameplate?
              </h1>
            </Says>
            <label htmlFor="name" className="type-label mt-2 block">
              Your club name
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              autoFocus
              placeholder="Mystery Guest"
              className="sketch font-hand bg-paper mt-1 w-full px-4 py-2 text-3xl"
            />
            <fieldset className="mt-5">
              <legend className="type-label">Pick a face</legend>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {AVATARS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    aria-pressed={avatar === a.id}
                    aria-label={a.label}
                    onClick={() => setAvatar(a.id)}
                    className="chip flex justify-center p-2"
                  >
                    <Art name={a.id} className="w-16" />
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button className="btn btn-red">Next: three quick questions</button>
              <button type="button" className="link-ink text-sm" onClick={() => save({})}>
                Skip the questions
              </button>
            </div>
          </form>
        ) : q ? (
          <div>
            <p className="type-label text-muted-foreground">
              Question {i + 1} of {questions.length} · answers stay private
            </p>
            <Says>
              <h1 className="text-2xl font-black">{q.text}</h1>
            </Says>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o) => (
                <button key={o} type="button" className="chip" onClick={() => answer(o)}>
                  {o}
                </button>
              ))}
            </div>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (own.trim()) answer(own.trim());
              }}
            >
              <label htmlFor="own" className="sr-only">
                Or write your own answer
              </label>
              <input
                id="own"
                value={own}
                onChange={(e) => setOwn(e.target.value)}
                maxLength={80}
                placeholder="Or write your own..."
                className="sketch bg-paper min-w-0 flex-1 px-3 py-2"
              />
              <button className="btn btn-paper btn-sm" disabled={!own.trim()}>
                Add
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-5 text-sm">
              <button
                type="button"
                className="link-ink"
                onClick={() =>
                  answer(q.options[Math.floor(Math.random() * q.options.length)] ?? null)
                }
              >
                Surprise me instead
              </button>
              <button type="button" className="link-ink" onClick={() => answer(null)}>
                Skip this one
              </button>
            </div>
            <p className="text-muted-foreground mt-6 text-xs">
              Only the gift-suggestion helper reads your answers. Other players never see them.
            </p>
          </div>
        ) : null}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <p role="status" className="font-hand text-xl">
          {problem ? TRANSITION_COPY.retry : busy ? TRANSITION_COPY.finding : ""}
        </p>
        {problem && !busy ? (
          <button type="button" className="btn btn-red" onClick={onDone}>
            {TRANSITION_COPY.find}
          </button>
        ) : null}
      </div>
    </motion.div>
  );
}
