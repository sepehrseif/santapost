/** A silent, decorative guest welcome flight; no saved state or audio. */
import { useId, useState } from "react";
import { motion } from "motion/react";
import { Art } from "./Art";
import { useCalm, useReady } from "@/lib/use-ready";
import { FLIGHT_LIMBS } from "@/content/santa-flight";

export function SantaFlight() {
  const ready = useReady();
  const calm = useCalm();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const id = useId().replaceAll(":", "");

  if (!ready || calm || failed) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute top-20 left-0 w-[clamp(300px,62vw,760px)] sm:top-24"
        initial={{ x: "-100%" }}
        animate={loaded ? { x: "100vw" } : { x: "-100%" }}
        transition={{ duration: 3.9, ease: "linear", repeat: loaded ? Infinity : 0, repeatDelay: 6.1 }}
      >
        <motion.div
          initial={{ y: 18, rotate: 1 }}
          animate={loaded ? { y: [18, 0, -12, -6, 8, 18], rotate: [1, -1, -2, -1, 1, 1] } : {}}
          transition={{ duration: 3.9, times: [0, 0.2, 0.4, 0.6, 0.8, 1], ease: "easeInOut", repeat: loaded ? Infinity : 0, repeatDelay: 6.1 }}
        >
          <svg viewBox="0 -35 2064 500" className="h-auto w-full overflow-visible">
            <defs>
              <mask id={`${id}-body`} maskUnits="userSpaceOnUse" x="0" y="0" width="2064" height="419">
                <rect width="2064" height="419" fill="white" />
                {FLIGHT_LIMBS.map((limb, i) => <polygon key={i} points={limb.points} fill="black" />)}
              </mask>
              {FLIGHT_LIMBS.map((limb, i) => (
                <clipPath key={i} id={`${id}-leg-${i}`} clipPathUnits="userSpaceOnUse">
                  <polygon points={limb.points} />
                </clipPath>
              ))}
            </defs>
            {FLIGHT_LIMBS.map((limb, i) => (
              <motion.g
                key={i}
                style={{ originX: `${limb.hip[0]}px`, originY: `${limb.hip[1]}px` }}
                animate={loaded ? { rotate: limb.front ? [0, -24, 18, 0] : [0, 22, -20, 0] } : { rotate: 0 }}
                transition={{ duration: 0.64, delay: limb.deer * 0.055, repeat: Infinity, ease: "easeInOut" }}
              >
                <foreignObject x="0" y="0" width="2064" height="419" clipPath={`url(#${id}-leg-${i})`}>
                  <Art name="santa-flight" width={2064} height={419} className="h-full w-full" />
                </foreignObject>
              </motion.g>
            ))}
            <foreignObject x="0" y="0" width="2064" height="419" mask={`url(#${id}-body)`}>
              <Art
                name="santa-flight"
                width={2064}
                height={419}
                className="h-full w-full"
                onLoad={() => setLoaded(true)}
                onError={() => setFailed(true)}
              />
            </foreignObject>
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}
