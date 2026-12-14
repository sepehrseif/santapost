/** Waits for browser mount and reads the player motion preference. */
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useGame } from "@/game/store";

/** True once the browser has loaded saved progress (server render never has it). */
export function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
/** Player asked for calm motion, or the device prefers reduced motion. */
export function useCalm() {
  const reduce = useReducedMotion();
  return useGame().settings.calm || !!reduce;
}
