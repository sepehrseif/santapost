/** Draws gift wrapping and animates the ribbon and lid. */
import { useId } from "react";
import { motion } from "motion/react";
import { RIBBONS, SEALS } from "@/content/christmas";
import type { Wrap } from "@/game/types";
import { Art } from "./Art";

const INK = "var(--forest)";
const box = { transformBox: "fill-box", transformOrigin: "center" } as const;

/** A hand-drawn wrapped present with a face and tiny boots. */
export function GiftBox({ wrap, ribbonOff = false, lidOff = false, shake = false, className }: { wrap: Wrap; ribbonOff?: boolean; lidOff?: boolean; shake?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  const ribbon = RIBBONS.find((r) => r.id === wrap.ribbon)?.color ?? "var(--primary)";
  const seal = SEALS.find((s) => s.id === wrap.seal)?.color ?? "var(--primary)";
  const paper = `url(#${id}-${wrap.paper})`;
  return (
    <div className={`relative ${className ?? ""}`}>
      <svg viewBox="0 0 200 240" className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <pattern id={`${id}-stripes`} width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill="var(--background)" />
            <rect width="8" height="22" fill="var(--coral)" />
          </pattern>
          <pattern id={`${id}-red`} width="30" height="30" patternUnits="userSpaceOnUse">
            <rect width="30" height="30" fill="var(--primary)" />
          </pattern>
          <pattern id={`${id}-dots`} width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="var(--frost)" />
            <circle cx="6" cy="7" r="3" fill="var(--background)" />
            <circle cx="18" cy="19" r="2.4" fill="var(--background)" />
          </pattern>
          <pattern id={`${id}-forest`} width="26" height="26" patternUnits="userSpaceOnUse">
            <rect width="26" height="26" fill="var(--forest)" />
            <circle cx="13" cy="13" r="2" fill="var(--butter)" />
          </pattern>
          <pattern id={`${id}-stars`} width="28" height="28" patternUnits="userSpaceOnUse">
            <rect width="28" height="28" fill="var(--butter)" />
            <path d="M8 4v8M4 8h8M21 17v7M17.500 20.500h7" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
          </pattern>
          <filter id={`${id}-w`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="3.500" />
          </filter>
        </defs>
        <g filter={`url(#${id}-w)`} stroke={INK} strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round">
          <path d="M76 196l-3 26M124 196l4 26" fill="none" />
          <path d="M73 222c-9-1-16 3-15 9l17 0zM128 222c9-1 17 3 16 9l-18 0z" fill="var(--primary)" />
          <motion.g style={box} animate={shake ? { x: [0, -7, 7, -6, 6, -3, 0], rotate: [0, -3, 3, -3, 2, -1, 0] } : { x: 0, rotate: 0 }} transition={{ duration: 0.7, repeat: shake ? 1 : 0 }}>
            <path d="M33 92l135-2-2 107-131 1z" fill={paper} />
            <ellipse cx="66" cy="136" rx="5" ry="6" fill={INK} stroke="none" className="origin-center animate-[blink_4.2s_steps(1)_infinite]" style={box} />
            <ellipse cx="134" cy="136" rx="5" ry="6" fill={INK} stroke="none" className="origin-center animate-[blink_4.2s_steps(1)_infinite]" style={box} />
            <circle cx="52" cy="154" r="7" fill="var(--coral)" stroke="none" />
            <circle cx="148" cy="154" r="7" fill="var(--coral)" stroke="none" />
          </motion.g>
          <motion.g style={box} animate={lidOff ? { y: -170, rotate: -30, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }} transition={{ duration: 0.7, ease: "easeOut" }}>
            <path d="M21 65l158-3 1 31-160 2z" fill={paper} />
          </motion.g>
          <motion.g style={box} animate={ribbonOff ? { y: -70, x: 90, rotate: 50, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }} transition={{ duration: 0.8, ease: "easeIn" }}>
            <path d="M90 63l21-1 0 136-20 0z" fill={ribbon} />
            <path d="M100 62C74 24 36 34 50 58c8 14 34 10 50 4zM100 62c26-38 64-28 50-4-8 14-34 10-50 4z" fill={ribbon} />
            <path d="M96 66c-8 10-14 18-24 22M104 66c8 10 14 18 22 22" fill="none" />
            <circle cx="100" cy="62" r="8" fill={ribbon} />
            <circle cx="100" cy="128" r="12" fill={seal} />
            <path d="M100 121v14M93 128h14" strokeWidth="2" fill="none" />
            <path d="M108 60l36-20" strokeWidth="1.500" fill="none" />
            <path d="M140 30l26-8 6 18-26 8z" fill="var(--background)" strokeWidth="2" />
          </motion.g>
          <path d="M88 160c6 7 18 7 24 0" fill="none" strokeWidth="2.500" />
        </g>
      </svg>
      {wrap.sticker ? <Art name={wrap.sticker} className="absolute bottom-[14%] left-[10%] w-[26%] -rotate-12" /> : null}
    </div>
  );
}
