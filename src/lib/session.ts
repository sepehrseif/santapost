/** Shares the current signed-in user with React screens. */
import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { safeRedirect } from "./club-rules";

/** Who is signed in. Filled by the single auth listener in the root route; never read during server render. */
export interface Session {
  ready: boolean;
  user: User | null;
}
const SIGNED_OUT: Session = { ready: false, user: null };
let state = SIGNED_OUT;
const listeners = new Set<() => void>();

export function setSession(user: User | null) {
  if (state.ready && state.user?.id === user?.id && state.user?.email === user?.email) return;
  state = { ready: true, user };
  listeners.forEach((l) => l());
}
export function useSession(): Session {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => SIGNED_OUT,
  );
}

const AFTER_AUTH = "ssc.after-auth";
/**
 * Where to go once sign-in finishes. Kept in this browser (not in a link) so an invitation's
 * secret never travels through an email or another website; it lapses after two hours.
 */
export const rememberDestination = (path: string | undefined) => {
  try {
    if (path) window.localStorage.setItem(AFTER_AUTH, JSON.stringify({ path, at: Date.now() }));
    else window.localStorage.removeItem(AFTER_AUTH);
  } catch {
    /* storage blocked: the player simply lands on the clubs page */
  }
};
export const takeDestination = (): string | undefined => {
  try {
    const raw = window.localStorage.getItem(AFTER_AUTH);
    window.localStorage.removeItem(AFTER_AUTH);
    if (!raw) return undefined;
    const saved = JSON.parse(raw) as { path?: unknown; at?: unknown };
    if (typeof saved.at !== "number" || Date.now() - saved.at > 7_200_000) return undefined;
    return safeRedirect(saved.path);
  } catch {
    return undefined;
  }
};
