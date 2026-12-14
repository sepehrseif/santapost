/** Desktop delivery leaves through the viewport instead of a clipped content card. */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { Art } from "./Art";
import { Envelope } from "./Envelope";
import { PostcardFront } from "./Postcard";
import type { Gift } from "@/game/types";

export function DeliveryFlight({ sent, onComplete }: { sent: Gift; onComplete: () => void }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [desktop, setDesktop] = useState<{ left: number; top: number; width: number } | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px)").matches && anchor.current) {
      const { left, top, width } = anchor.current.getBoundingClientRect();
      setDesktop({ left, top, width });
    }
    setReady(true);
  }, []);
  const scene = ready ? (
          <div className={`relative mx-auto h-72 w-full max-w-md ${desktop ? "overflow-visible" : "overflow-hidden"}`} aria-hidden="true">
            <motion.div className="absolute top-0 left-1/2 w-40 -translate-x-1/2" initial={{ y: 0, scale: 1 }} animate={{ y: 150, scale: 0.3, opacity: [1, 1, 0] }} transition={{ duration: 1.1, ease: "easeIn" }}>
              <div className="paper-sheet"><PostcardFront card={sent} /></div>
            </motion.div>
            <motion.div className="absolute bottom-6 left-1/2 w-56" initial={{ x: -112, y: 0 }} animate={{ x: [-112, -112, desktop ? window.innerWidth - desktop.left + 224 : 269], y: [0, 0, desktop ? -Math.max(desktop.top + 320, window.innerHeight * 0.6) : -260], rotate: [0, 0, -12] }} transition={{ duration: 3.4, times: [0, 0.68, 1], ease: "easeIn" }} onAnimationComplete={onComplete}>
              <Envelope to={sent.toName} className="w-full" />
              <motion.div className="absolute top-[18%] left-[34%] w-[34%]" initial={{ scale: 3, opacity: 0, rotate: -40 }} animate={{ scale: 1, opacity: 0.9, rotate: -14 }} transition={{ delay: 1.2, duration: 0.25 }}>
                <Art name="st-postmark" className="mix-blend-multiply" />
              </motion.div>
              <motion.div className="absolute -top-[70%] left-[20%] w-[62%]" initial={{ x: -260, y: -80, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ delay: 1.6, duration: 0.7 }}>
                <Art name="postbird" className="w-full" />
              </motion.div>
            </motion.div>
          </div>
  ) : null;
  return <div ref={anchor} className="mx-auto h-72 w-full max-w-md">
    {desktop ? createPortal(
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
        <div className="absolute" style={{ left: desktop.left, top: desktop.top, width: desktop.width }}>{scene}</div>
      </div>, document.body,
    ) : scene}
  </div>;
}
