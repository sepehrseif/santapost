/** A silent, decorative guest welcome flight; no saved state or audio. */
import { useState } from "react";
import { motion } from "motion/react";
import { Art } from "./Art";
import { useCalm, useReady } from "@/lib/use-ready";

export function SantaFlight() {
  const ready = useReady();
  const calm = useCalm();
  const [loaded, setLoaded] = useState(false);
  const [finished, setFinished] = useState(false);

  if (!ready || calm || finished) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute top-20 left-0 w-[clamp(300px,62vw,760px)] sm:top-24"
        initial={{ x: "-100%" }}
        animate={loaded ? { x: "100vw" } : { x: "-100%" }}
        transition={{ duration: 3.6, ease: "linear" }}
        onAnimationComplete={() => { if (loaded) setFinished(true); }}
      >
        <motion.div
          initial={{ y: 18, rotate: 1 }}
          animate={loaded ? { y: [18, 0, -12, -6, 8, 18], rotate: [1, -1, -2, -1, 1, 1] } : {}}
          transition={{ duration: 3.6, times: [0, 0.2, 0.4, 0.6, 0.8, 1], ease: "easeInOut" }}
        >
          <Art
            name="santa-flight"
            width={2064}
            height={419}
            className="h-auto w-full"
            onLoad={() => setLoaded(true)}
            onError={() => setFinished(true)}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}