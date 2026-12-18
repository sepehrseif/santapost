/** Approved recipient letters shared by sample review and real discovery. */
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Art } from "@/components/Art";
import { Portrait } from "@/components/avatar/Portrait";
import { InkStamp } from "@/components/design/Stamps";
import { FestiveInk } from "@/components/design/FestiveInk";
import { RECIPIENTS_COPY as PREVIEW_COPY, ACCOUNT_RECIPIENTS_COPY } from "@/content/recipients";
import { SAMPLE_MYSTERY_RECIPIENTS as SAMPLE_PEOPLE } from "@/content/samples";
import { JOURNEY } from "@/content/journey";
import { ONLINE_COPY } from "@/content/online";
import { play } from "@/lib/sound";
import { useCalm } from "@/lib/use-ready";

export type MysteryPerson = {
  id: string;
  nickname: string;
  region: string;
  look: import("@/content/avatar").AvatarLook;
  likes: string[];
  wish: string;
  avoid: string;
};
type Choice = { id: string; by: "you" | "santa" };

export function Recipients({
  people = SAMPLE_PEOPLE,
  onContinue,
}: {
  people?: MysteryPerson[];
  onContinue?: (id: string, by: Choice["by"]) => Promise<void>;
}) {
  const PEOPLE = people;
  const C = onContinue
    ? {
        ...PREVIEW_COPY,
        banner: ONLINE_COPY.mysteryBanner,
        ...ACCOUNT_RECIPIENTS_COPY,
        title: ONLINE_COPY.titleCount(people.length),
      }
    : PREVIEW_COPY;
  const [continuing, setContinuing] = useState(false);
  const [problem, setProblem] = useState("");
  const continueLock = useRef(false);
  const next = async () => {
    if (!onContinue || !chosen || continueLock.current) return;
    continueLock.current = true;
    setContinuing(true);
    setProblem("");
    try {
      await onContinue(chosen.id, chosen.by);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : ONLINE_COPY.error);
    } finally {
      continueLock.current = false;
      setContinuing(false);
    }
  };
  const calm = useCalm();
  const [chosen, setChosen] = useState<Choice | null>(null);
  const [lit, setLit] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  const shuffleLock = useRef(false);
  const shuffling = lit !== null && !chosen;
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const choose = (id: string, by: Choice["by"]) => {
    setChosen({ id, by });
    setLit(null);
    shuffleLock.current = false;
    play("stamp");
  };
  const letSanta = () => {
    if (shuffleLock.current || continuing || !PEOPLE.length) return;
    shuffleLock.current = true;
    setLit(0);
    setChosen(null);
    const winner = Math.floor(Math.random() * PEOPLE.length);
    if (calm) {
      choose(PEOPLE[winner]!.id, "santa");
      return;
    }
    // Hop across the letters, slowing down, and land on the winner.
    const hops = 9 + ((winner - (9 % PEOPLE.length) + PEOPLE.length) % PEOPLE.length);
    let at = 0;
    for (let i = 0; i <= hops; i++) {
      at += 70 + i * i * 4;
      timers.current.push(
        window.setTimeout(() => {
          setLit(i % PEOPLE.length);
          play("pencil");
        }, at),
      );
    }
    timers.current.push(window.setTimeout(() => choose(PEOPLE[winner]!.id, "santa"), at + 380));
  };
  const person = PEOPLE.find((p) => p.id === chosen?.id);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
      <p role="note" className="airmail mb-6 p-1">
        <span className="type-label block bg-background px-3 py-2">{C.banner}</span>
      </p>
      <header className="grid items-end gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <p className="type-label text-primary">{C.kicker}</p>
          <h1 className="mt-1 font-display text-4xl leading-tight sm:text-5xl">{C.title}</h1>
          <p className="mt-3 max-w-xl text-lg text-foreground/80">{C.lead}</p>
        </div>
        <Art
          name="santa"
          width={400}
          height={400}
          fetchPriority="high"
          className="anim-sway hidden aspect-square w-36 object-contain sm:block"
        />
      </header>

      <FestiveInk kind="garland" className="mt-5 w-full max-w-lg" />
      <ul
        className="mt-10 grid gap-8 md:grid-cols-3"
        aria-label={onContinue ? "Mystery recipients" : "Sample recipients"}
      >
        {PEOPLE.map((p, i) => {
          const on = chosen?.id === p.id;
          const dim = !!chosen && !on;
          return (
            <li key={p.id}>
              <motion.article
                animate={{
                  rotate: on ? 0 : ([-1.4, 1, -0.6][i] ?? 0),
                  y: lit === i ? -10 : 0,
                  opacity: dim ? 0.55 : 1,
                }}
                transition={{ duration: calm ? 0 : 0.18 }}
                className={`paper-sheet relative flex h-full flex-col p-5 pt-6 ${lit === i ? "outline-3 outline-primary outline-offset-4" : ""}`}
                aria-current={on ? "true" : undefined}
              >
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <p className="type-label text-foreground/60">
                      No. {i + 1} · {p.region}
                    </p>
                    <h2 className="mt-1 font-display text-2xl leading-tight">{p.nickname}</h2>
                    <span className="type-label mt-2 inline-block rounded-sm border border-dashed border-primary/60 px-2 py-0.5 text-primary">
                      {C.demo}
                    </span>
                  </div>
                  <figure className="w-20 shrink-0 rotate-3">
                    <div className="stamp-lift">
                      <div className="stamp-paper">
                        <div className="bg-[var(--frost)]">
                          <Portrait look={p.look} crop="chest" className="w-full" />
                        </div>
                      </div>
                    </div>
                    <figcaption className="mt-1 text-center font-hand text-sm leading-none">
                      {C.wearing}
                    </figcaption>
                  </figure>
                </div>
                <dl className="mt-4 space-y-3 font-hand text-xl leading-snug">
                  <div>
                    <dt className="type-label font-sans text-foreground/60">{C.likes}</dt>
                    <dd>{p.likes.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="type-label font-sans text-foreground/60">{C.wish}</dt>
                    <dd>{p.wish}</dd>
                  </div>
                  <div>
                    <dt className="type-label font-sans text-foreground/60">{C.avoid}</dt>
                    <dd>{p.avoid}</dd>
                  </div>
                </dl>
                <div className="mt-auto pt-5">
                  <button
                    type="button"
                    data-sfx="none"
                    className={`btn btn-sm w-full ${on ? "btn-green" : "btn-paper"}`}
                    aria-pressed={on}
                    disabled={shuffling || continuing}
                    onClick={() => choose(p.id, "you")}
                  >
                    {C.choose}
                  </button>
                </div>
                <AnimatePresence>
                  {on ? (
                    <motion.div
                      key="mark"
                      className="pointer-events-none absolute -right-3 -top-6 w-28 text-primary"
                      initial={calm ? false : { scale: 3, rotate: -40, opacity: 0 }}
                      animate={{ scale: 1, rotate: -14, opacity: 0.9 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeIn" }}
                    >
                      <InkStamp
                        top={C.stampTop}
                        bottom={C.stampBottom}
                        center={C.chosenMark.toUpperCase()}
                        className="w-full"
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.article>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 flex flex-col items-center gap-2 text-center">
        <button
          type="button"
          data-sfx="sleigh"
          className="btn btn-red"
          onClick={letSanta}
          disabled={shuffling || continuing}
        >
          {shuffling ? C.santaBusy : C.santa}
        </button>
        <p className="max-w-md text-sm text-foreground/70">{C.santaNote}</p>
      </div>

      {problem ? (
        <p role="alert" className="mt-4 text-primary">
          {problem}
        </p>
      ) : null}
      <div aria-live="polite">
        {person && chosen ? (
          <motion.section
            initial={calm ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="scallop mx-auto mt-10 grid max-w-2xl items-center gap-5 p-6 sm:grid-cols-[auto_minmax(0,1fr)]"
          >
            <Art
              name="gifts"
              width={400}
              height={400}
              loading="lazy"
              className="anim-hop mx-auto aspect-square w-24 object-contain"
            />
            <div className="min-w-0">
              <p className="type-label text-primary">{C.chosenBy[chosen.by]}</p>
              <p className="mt-1 font-display text-2xl">
                {C.makingFor} {person.nickname}.
              </p>
              <p className="mt-2 text-foreground/75">{C.hidden}</p>
              {onContinue && chosen.by === "santa" ? (
                <p className="mt-2 text-sm">{JOURNEY.santaReason}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-3">
                {onContinue ? (
                  <button
                    className="btn btn-green btn-sm"
                    disabled={continuing}
                    aria-busy={continuing}
                    onClick={() => void next()}
                  >
                    {continuing ? ONLINE_COPY.reserve : C.wrap}
                  </button>
                ) : (
                  <Link to="/wrapping" className="btn btn-green btn-sm">
                    {C.wrap}
                  </Link>
                )}
                <button
                  type="button"
                  disabled={continuing}
                  className="btn btn-paper btn-sm"
                  onClick={() => setChosen(null)}
                >
                  {C.again}
                </button>
              </div>
            </div>
          </motion.section>
        ) : null}
      </div>
    </div>
  );
}
