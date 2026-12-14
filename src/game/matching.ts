/** Assigns gift recipients without changing saved state. */
/**
 * Secret Santa matching. Runs locally for demo and club rounds on this device;
 * production matching must run on the server with the same rules.
 *
 * Players are arranged in one random ring and each gives to the next, so:
 * nobody draws themselves, everyone gives once and receives once, odd and even
 * sizes both work, and with three or more players no two people draw each other.
 */
export type Assignments = Record<string, string>;

export function matchRound(
  ids: readonly string[],
  recent: Record<string, readonly string[]> = {},
  rng: () => number = Math.random,
): Assignments | null {
  const players = [...new Set(ids)];
  if (players.length < 2) return null;
  let best: Assignments | null = null;
  let bestRepeats = Infinity;
  for (let attempt = 0; attempt < 60 && bestRepeats > 0; attempt++) {
    const ring = shuffle(players, rng);
    const out: Assignments = {};
    let repeats = 0;
    ring.forEach((giver, i) => {
      const to = ring[(i + 1) % ring.length] as string;
      out[giver] = to;
      if (recent[giver]?.includes(to)) repeats++;
    });
    if (repeats < bestRepeats) {
      best = out;
      bestRepeats = repeats;
    }
  }
  return best;
}

function shuffle<T>(list: readonly T[], rng: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i] as T;
    a[i] = a[j] as T;
    a[j] = t;
  }
  return a;
}
