/** Guides a player through ribbon, paper, postcard and ornament stages. */
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ORNAMENT_LABELS, TRANSITION_COPY } from "@/content/christmas";
import type { Gift } from "@/game/types";
import { duckMusic } from "@/lib/audio";
import { play } from "@/lib/sound";
import { useCalm } from "@/lib/use-ready";
import { Parcel } from "./design/Parcel";
import { Art } from "./Art";
import { GiftBox } from "./GiftBox";
import { FlipCard } from "./Postcard";

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  x: Math.cos(i * 2.4) * (120 + (i % 5) * 34),
  y: -90 - Math.abs(Math.sin(i * 1.7)) * 210,
  r: (i * 67) % 360,
  color: ["var(--coral)", "var(--butter)", "var(--frost)", "var(--pine)", "var(--primary)"][
    i % 5
  ] as string,
  star: i % 4 === 0,
}));

type Stage = "focus" | "ribbon" | "burst" | "card" | "ornament";
const HINT: Record<Stage, string> = {
  focus: "Pull the ribbon",
  ribbon: "Tear the paper",
  burst: "Something is coming out...",
  card: "Reveal my ornament",
  ornament: "Hang it on my tree",
};

/** The signature moment: ribbon, paper, shake, confetti, postcard, ornament. */
export function Unwrap({
  gift,
  onDone,
  onCancel,
}: {
  gift: Gift;
  onDone: () => void;
  onCancel: () => void;
}) {
  const calm = useCalm();
  const [stage, setStage] = useState<Stage>("focus");

  // The music steps back for the whole unwrapping and returns when it closes.
  useEffect(() => duckMusic(), []);
  useEffect(() => {
    if (stage !== "burst") return;
    const t = window.setTimeout(() => setStage("card"), calm ? 200 : 1900);
    return () => window.clearTimeout(t);
  }, [stage, calm]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stage === "focus") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, onCancel]);

  const next = () => {
    if (stage === "focus") {
      play("ribbon");
      setStage("ribbon");
    }
    // Tear now; the reveal sparkle is timed to the confetti (or straight away in calm motion).
    else if (stage === "ribbon") {
      play("tear");
      play("reveal", calm ? 0.15 : 0.75);
      setStage("burst");
    } else if (stage === "card") {
      play("ornament");
      setStage("ornament");
    } else if (stage === "ornament") onDone();
  };
  const boxed = stage === "focus" || stage === "ribbon" || stage === "burst";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Unwrapping a present from ${gift.fromName}`}
      className="bg-background grain fixed inset-0 z-50 flex flex-col items-center overflow-y-auto px-4 py-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <p className="type-label text-muted-foreground text-center">
        {gift.source === "welcome"
          ? "Santa’s welcome gift · found behind the cookies"
          : gift.simulated
            ? "Demo delivery · simulated sender"
            : `From ${gift.fromName}`}
      </p>
      <div className="flex w-full flex-1 flex-col items-center justify-center">
        {/* Keep each new stage visible immediately, with no fade-to-empty exit. */}
        <>
          {boxed ? (
            <motion.div
              key="box"
              className="relative"
              initial={calm ? false : { scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", bounce: 0.45 }}
            >
              <motion.div
                drag={stage === "focus" ? "y" : false}
                dragSnapToOrigin
                dragConstraints={{ top: -90, bottom: 20 }}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.y) > 45) next();
                }}
                className={stage === "focus" ? "cursor-grab active:cursor-grabbing" : ""}
              >
                {gift.parcel ? <Parcel look={gift.parcel} stage={stage === "focus" ? 5 : stage === "ribbon" ? 1 : 0} calm={calm} className="h-[min(46svh,22rem)] w-[min(40svh,19rem)]" /> : (
                <GiftBox
                  wrap={gift.wrap}
                  ribbonOff={stage !== "focus"}
                  lidOff={stage === "burst"}
                  shake={stage === "burst"}
                  className={`h-[min(46svh,22rem)] w-[min(40svh,19rem)] ${stage === "focus" ? "anim-jiggle" : ""}`}
                />
                )}
              </motion.div>
              {stage === "burst"
                ? CONFETTI.map((c, i) => (
                    <motion.span
                      key={i}
                      className="pointer-events-none absolute top-1/3 left-1/2"
                      initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
                      animate={{
                        x: c.x,
                        y: [0, c.y, c.y + 260],
                        opacity: [0, 1, 1, 0],
                        rotate: c.r,
                      }}
                      transition={{ duration: 1.7, delay: 0.75 + i * 0.03, ease: "easeOut" }}
                    >
                      {c.star ? (
                        <Art name="dec-stars" className="w-9" />
                      ) : (
                        <span className="block h-3 w-5" style={{ background: c.color }} />
                      )}
                    </motion.span>
                  ))
                : null}
            </motion.div>
          ) : stage === "card" ? (
            <motion.div
              key="card"
              className="w-full max-w-xl"
              initial={calm ? false : { scale: 0.95, y: 12, rotate: -2 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.35, duration: calm ? 0 : 0.3 }}
            >
              <div className="mb-3 flex items-end justify-between gap-3">
                <h2 className="text-3xl leading-none font-black sm:text-4xl">{gift.title}</h2>
                <Art name="stella" className="anim-drift w-20 shrink-0" />
              </div>
              <FlipCard card={gift} />
            </motion.div>
          ) : (
            <motion.div
              key="orn"
              className="text-center"
              initial={calm ? false : { scale: 0.9, rotate: -5 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.55 }}
            >
              <div className="anim-sway mx-auto w-44">
                <Art
                  name={gift.ornament}
                  alt={ORNAMENT_LABELS[gift.ornament] ?? "Ornament"}
                  className="w-full"
                />
              </div>
              <p className="type-label mt-4">A new ornament</p>
              <h2 className="text-4xl font-black">
                {ORNAMENT_LABELS[gift.ornament] ?? "Ornament"}
              </h2>
              <p className="font-hand mt-1 text-2xl">to remember “{gift.title}”</p>
            </motion.div>
          )}
        </>
      </div>
      <div className="flex flex-col items-center gap-3 pb-2">
        <p role="status" className="font-hand text-xl">
          {stage === "burst" ? TRANSITION_COPY.unwrapping : ""}
        </p>
        {stage === "focus" ? (
          <p className="font-hand text-2xl">Drag the present upward, or use the button.</p>
        ) : null}
        <button
          type="button"
          autoFocus
          className="btn btn-red min-w-56"
          data-sfx={stage === "ornament" ? "click" : "none"}
          onClick={next}
          disabled={stage === "burst"}
        >
          {HINT[stage]}
        </button>
        <div className="flex gap-5 text-sm">
          {boxed ? (
            <button
              type="button"
              className="link-ink"
              onClick={() => {
                play("reveal");
                setStage("card");
              }}
            >
              Skip the animation
            </button>
          ) : null}
          {stage === "focus" ? (
            <button type="button" className="link-ink" onClick={onCancel}>
              Not now
            </button>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
