/** Displays the Christmas tree and lets players move their ornaments. */
import { useRef } from "react";
import { motion } from "motion/react";
import { ORNAMENT_LABELS } from "@/content/christmas";
import { actions } from "@/game/store";
import type { Gift } from "@/game/types";
import { play } from "@/lib/sound";
import { Art } from "./Art";

/** The painted tree with every unwrapped gift hanging on it as an ornament. */
export function Tree({ gifts, justHung, onPick }: { gifts: Gift[]; justHung: string | null; onPick: (g: Gift) => void }) {
  const area = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const hung = gifts.filter((g) => g.direction === "in" && g.pos);
  return (
    <div ref={area} className="relative mx-auto aspect-[614/1100] h-[min(60svh,36rem)] max-w-full">
      <Art name="tree" alt="Your hand-painted Christmas tree" className="h-full w-full" fetchPriority="high" />
      {hung.map((g) => (
        <motion.button
          key={g.id}
          type="button"
          drag
          dragMomentum={false}
          dragSnapToOrigin
          dragConstraints={area}
          onDragStart={() => { dragged.current = true; }}
          onDragEnd={(_, info) => {
            const r = area.current?.getBoundingClientRect();
            if (r) actions.moveOrnament(g.id, { x: clamp(((info.point.x - r.left - window.scrollX) / r.width) * 100, 8, 92), y: clamp(((info.point.y - r.top - window.scrollY) / r.height) * 100 - 4, 10, 84) });
            window.setTimeout(() => { dragged.current = false; }, 50);
          }}
          data-sfx="none"
          onClick={() => { if (!dragged.current) { play("ornament"); onPick(g); } }}
          aria-label={`${ORNAMENT_LABELS[g.ornament] ?? "Ornament"}: ${g.title}, from ${g.fromName}. Open postcard.`}
          className="absolute w-[15%] -translate-x-1/2 cursor-grab touch-none active:cursor-grabbing"
          style={{ left: `${g.pos?.x ?? 50}%`, top: `${g.pos?.y ?? 50}%` }}
          initial={g.id === justHung ? { y: 260, scale: 2.4, opacity: 0, rotate: -30 } : false}
          animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", bounce: 0.4, duration: 1.3 }}
          onAnimationComplete={() => { if (g.id === justHung) actions.clearHung(); }}
          whileHover={{ scale: 1.15 }}
        >
          <span className="anim-sway block">
            <Art name={g.ornament} className="bg-background border-butter w-full rounded-full border-2 p-[9%]" />
          </span>
        </motion.button>
      ))}
    </div>
  );
}
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
