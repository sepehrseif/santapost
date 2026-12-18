/** Displays the front and back of a personalized postcard. */
import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { postcardPicture } from "@/content/wrapping";
import { PAPERS, TEMPLATES } from "@/content/christmas";
import type { Gift } from "@/game/types";
import { play } from "@/lib/sound";
import { PostcardBackdrop } from "./PostcardBackdrop";
import { Art } from "./Art";
import { PostageArt } from "./PostageArt";

export type CardLike = Pick<
  Gift,
  | "title"
  | "message"
  | "design"
  | "fromName"
  | "toName"
  | "createdAt"
  | "number"
  | "simulated"
  | "source"
  | "parcel"
>;

const STICKER_SPOTS = [
  "left-[5%] top-[38%] -rotate-12",
  "right-[5%] top-[30%] rotate-12",
  "left-[8%] bottom-[8%] rotate-6",
  "right-[8%] bottom-[8%] -rotate-6",
];
const cq = (n: number) => ({ fontSize: `${n}cqw` });

export function PostcardFront({ card }: { card: CardLike }) {
  const paper =
    PAPERS.find((p) => p.id === (card.parcel?.cardBackground ?? card.design.paper)) ?? PAPERS[0];
  const template = TEMPLATES.find((t) => t.id === card.design.template) ?? TEMPLATES[0];
  const border = card.parcel?.cardBorder ?? card.design.border;
  const pattern = card.parcel?.cardPattern ?? "snow";
  return (
    <div
      data-postcard-face="front"
      className={`@container aspect-[3/2] w-full ${border === "airmail" ? "airmail" : ""}`}
      style={border === "airmail" ? undefined : { background: paper?.bg }}
    >
      <div
        className={`${pattern === "snow" ? "speckle" : ""} relative h-full w-full overflow-hidden`}
        style={{
          background: paper?.bg,
          color: paper?.fg,
          margin: border === "airmail" ? "2.600cqw" : 0,
          width: border === "airmail" ? "calc(100% - 5.200cqw)" : "100%",
          height: border === "airmail" ? "calc(100% - 5.200cqw)" : "100%",
        }}
      >
        {pattern === "snow" ? (
          <div className="speckle absolute inset-0 opacity-70" />
        ) : (
          <PostcardBackdrop pattern={pattern} />
        )}
        {border === "double" ? (
          <div className="absolute inset-[2.500cqw] border-[0.500cqw] border-double border-current opacity-70" />
        ) : null}
        {border === "dots" ? (
          <div className="absolute inset-[2.500cqw] border-[0.600cqw] border-dotted border-current opacity-70" />
        ) : null}
        <p
          className="font-type absolute inset-x-[8%] top-[8%] text-center leading-tight"
          style={cq(card.title.length > 26 ? 4.2 : 5.4)}
        >
          {card.title || "Merry Christmas"}
        </p>
        <Art
          name={card.parcel ? postcardPicture(card.parcel).art : (template?.art ?? "card-house")}
          className="absolute bottom-[6%] left-1/2 h-[64%] w-[70%] -translate-x-1/2 object-contain object-bottom"
        />
        {card.design.stickers.slice(0, 4).map((s, i) => (
          <Art key={s} name={s} className={`absolute w-[13%] ${STICKER_SPOTS[i] ?? ""}`} />
        ))}
      </div>
    </div>
  );
}

export function PostcardBack({ card }: { card: CardLike }) {
  const len = card.message.length;
  const size = len > 330 ? 2.7 : len > 220 ? 3.1 : len > 120 ? 3.6 : 4.2;
  const hand = card.design.font === "hand";
  const date = new Date(card.createdAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  return (
    <div
      data-postcard-face="back"
      className="@container airmail relative aspect-[3/2] w-full overflow-hidden"
    >
      <div className="bg-parchment grain text-ink absolute inset-0 m-[2.6%] grid grid-cols-[1.250fr_1fr] gap-[3cqw] p-[3.500cqw]">
        <div className="flex min-w-0 flex-col">
          <p className="font-type tracking-[0.12em]" style={cq(4.2)}>
            POSTCARD
          </p>
          <p
            className={`${hand ? "font-hand" : "font-type"} mt-[2cqw] whitespace-pre-wrap break-words leading-[1.25]`}
            style={cq(hand ? size * 1.18 : size * 0.86)}
          >
            {card.message || "Your message will appear here."}
          </p>
          <p className="font-type mt-auto opacity-70" style={cq(2)}>
            No. {String(card.number).padStart(5, "0")} · {date}
            {card.simulated ? " · demo delivery" : ""}
          </p>
        </div>
        <div className="border-ink/40 relative flex min-w-0 flex-col border-l pl-[3cqw]">
          <div className="relative ml-auto w-[46%]">
            <PostageArt name={card.design.stamp} className="w-full rotate-3" />
            <Art
              name="st-postmark"
              className="absolute -left-[42%] top-[30%] w-[100%] max-w-none -rotate-12 opacity-80 mix-blend-multiply"
            />
          </div>
          <div className="mt-auto space-y-[2.200cqw]">
            <p className="border-ink/50 border-b pb-[0.600cqw]">
              <span className="font-type" style={cq(2.2)}>
                To:{" "}
              </span>
              <span className="font-hand" style={cq(5)}>
                {card.toName}
              </span>
            </p>
            <p className="border-ink/50 border-b pb-[0.600cqw]">
              <span className="font-type" style={cq(2.2)}>
                From:{" "}
              </span>
              <span className="font-hand text-primary" style={cq(5)}>
                {card.fromName}
              </span>
            </p>
            <p className="font-type opacity-70" style={cq(1.9)}>
              North Pole Post · Santa’s Surprise Club
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Two-sided card: click, tap or press the button to turn it over. */
export function FlipCard({ card, extra }: { card: CardLike; extra?: ReactNode }) {
  const [back, setBack] = useState(false);
  const flip = () => {
    setBack((b) => !b);
    play("paper");
  };
  return (
    <div>
      <div className="[perspective:1400px]">
        <motion.div
          className="preserve-3d relative cursor-pointer"
          animate={{ rotateY: back ? 180 : 0 }}
          transition={{ duration: 0.7, ease: [0.3, 1.2, 0.5, 1] }}
          onClick={flip}
        >
          <div className="backface-hidden paper-sheet" aria-hidden={back}>
            <PostcardFront card={card} />
          </div>
          <div
            className="backface-hidden paper-sheet absolute inset-0 [transform:rotateY(180deg)]"
            aria-hidden={!back}
          >
            <PostcardBack card={card} />
          </div>
        </motion.div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button type="button" className="btn btn-paper btn-sm" onClick={flip}>
          {back ? "Show the front" : "Flip the postcard"}
        </button>
        {extra}
      </div>
    </div>
  );
}

/** Print-ready sheet with both sides, used for the PNG download. */
export function PostcardSheet({ card }: { card: CardLike }) {
  return (
    <div className="bg-background grain w-[1200px] space-y-10 p-16">
      <div className="paper-sheet">
        <PostcardFront card={card} />
      </div>
      <div className="paper-sheet">
        <PostcardBack card={card} />
      </div>
      <p className="font-type text-ink text-center text-lg tracking-widest">
        SANTA’S SURPRISE CLUB · GIVE A LITTLE MYSTERY. UNWRAP A LITTLE MAGIC.
      </p>
    </div>
  );
}
