/** One light, non-interactive snowfall layer for the whole Christmas screen. */
import type { CSSProperties } from "react";
import { useCalm } from "@/lib/use-ready";
const FLAKES = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37 + 3) % 100}%`,
  size: `${3 + (i % 4)}px`,
  duration: `${15 + (i % 7) * 2}s`,
  delay: `${-((i * 7) % 29)}s`,
  drift: `${(i % 2 ? 1 : -1) * (18 + (i % 5) * 9)}px`,
}));
export function Snowfall() {
  const calm = useCalm();
  if (calm) return null;
  return (
    <div className="winter-snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              animationDuration: f.duration,
              animationDelay: f.delay,
              "--snow-drift": f.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
