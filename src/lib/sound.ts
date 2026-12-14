/** Plays game effects through the shared audio engine. */
import { getState } from "@/game/store";
import { allowSfx, wantsSfx } from "@/game/sound-rules";
import bellClick from "@/assets/audio/bell-click.wav.asset.json";
import { getGraph } from "./audio";

/**
 * Interaction sounds. The ordinary button click is a recorded sleigh bell (see audio-credits);
 * everything else is synthesized by this file, so there is nothing more to license.
 * Silent unless the player has turned sound and effects on.
 */
export const SFX = ["click", "paper", "pencil", "stamp", "bell", "ribbon", "tear", "reveal", "envelope", "sleigh", "chime", "ornament"] as const;
export type Sfx = (typeof SFX)[number];

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseBuffer(c: BaseAudioContext) {
  let buf = noiseCache.get(c);
  if (!buf) {
    buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(c, buf);
  }
  return buf;
}

type Hiss = { t: number; dur: number; freq: number; to?: number; gain: number; type?: BiquadFilterType; q?: number; attack?: number };
/** A puff of filtered noise: paper, ribbon, shimmer. */
function hiss(c: BaseAudioContext, out: AudioNode, at: number, h: Hiss) {
  const t = at + h.t;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const f = c.createBiquadFilter();
  f.type = h.type ?? "bandpass";
  f.Q.value = h.q ?? 0.9;
  f.frequency.setValueAtTime(h.freq, t);
  if (h.to) f.frequency.exponentialRampToValueAtTime(h.to, t + h.dur);
  const g = c.createGain();
  const attack = Math.min(h.attack ?? 0.006, h.dur / 2);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(h.gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + h.dur);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 1.2, h.dur + 0.05);
}
/** One soft sine partial with a quick attack and a ringing tail. */
function ping(c: BaseAudioContext, out: AudioNode, at: number, t: number, freq: number, dur: number, gain: number) {
  const start = at + t;
  const o = c.createOscillator();
  o.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(out);
  o.start(start);
  o.stop(start + dur + 0.02);
}
/** A small bell: a fundamental plus the inharmonic partials that make metal sound like metal. */
function bell(c: BaseAudioContext, out: AudioNode, at: number, t: number, freq: number, dur: number, gain: number) {
  ping(c, out, at, t, freq, dur, gain);
  ping(c, out, at, t, freq * 2.76, dur * 0.55, gain * 0.32);
  ping(c, out, at, t, freq * 5.4, dur * 0.3, gain * 0.12);
}

/** Draws one effect into any audio context (live or offline) and returns its length in seconds. */
export function renderSfx(c: BaseAudioContext, out: AudioNode, sfx: Sfx, at = c.currentTime): number {
  switch (sfx) {
    case "click": // stand-in for the recorded bell click while it loads
      ping(c, out, at, 0, 2349, 0.16, 0.05);
      ping(c, out, at, 0, 3520, 0.09, 0.018);
      return 0.18;
    case "pencil":
      hiss(c, out, at, { t: 0, dur: 0.08, freq: 5200, gain: 0.035 });
      return 0.09;
    case "paper": // gentle paper movement
      hiss(c, out, at, { t: 0, dur: 0.14, freq: 3000, to: 4200, gain: 0.1, attack: 0.03 });
      hiss(c, out, at, { t: 0.1, dur: 0.12, freq: 3800, to: 2600, gain: 0.07, attack: 0.02 });
      return 0.24;
    case "envelope": // flap lifting, then the letter rustling as it unfolds
      ping(c, out, at, 0, 150, 0.09, 0.12);
      hiss(c, out, at, { t: 0, dur: 0.3, freq: 900, to: 2800, gain: 0.1, attack: 0.05 });
      hiss(c, out, at, { t: 0.3, dur: 0.14, freq: 3400, gain: 0.06, attack: 0.02 });
      hiss(c, out, at, { t: 0.46, dur: 0.12, freq: 4300, gain: 0.05, attack: 0.02 });
      hiss(c, out, at, { t: 0.6, dur: 0.2, freq: 3000, to: 2000, gain: 0.045, attack: 0.04 });
      return 0.82;
    case "stamp": // soft postal thump
      ping(c, out, at, 0, 92, 0.15, 0.22);
      hiss(c, out, at, { t: 0, dur: 0.07, freq: 520, gain: 0.11, type: "lowpass" });
      hiss(c, out, at, { t: 0, dur: 0.025, freq: 2200, gain: 0.04 });
      return 0.17;
    case "bell":
      bell(c, out, at, 0, 1760, 0.8, 0.07);
      return 0.82;
    case "ornament": // delicate, glassy
      ping(c, out, at, 0, 2093, 0.55, 0.055);
      ping(c, out, at, 0, 3136, 0.38, 0.026);
      ping(c, out, at, 0.012, 4228, 0.26, 0.012);
      return 0.58;
    case "chime": // a gift has arrived: three falling-then-rising bells
      bell(c, out, at, 0, 1318.5, 0.9, 0.075);
      bell(c, out, at, 0.17, 1046.5, 0.9, 0.075);
      bell(c, out, at, 0.34, 1568, 1.1, 0.08);
      return 1.46;
    case "sleigh": { // a handful of jingle bells, shaken five times
      const shakes = [0, 0.1, 0.2, 0.3, 0.42];
      shakes.forEach((t, i) => {
        const g = 0.03 + (i === 4 ? 0.012 : 0);
        for (const f of [2850, 3420, 4130, 5230]) ping(c, out, at, t + Math.random() * 0.012, f * (0.985 + Math.random() * 0.03), 0.13, g);
        hiss(c, out, at, { t, dur: 0.05, freq: 6500, gain: 0.03, type: "highpass" });
      });
      bell(c, out, at, 0.52, 1568, 0.8, 0.05);
      return 1.34;
    }
    case "ribbon": // silk sliding free
      hiss(c, out, at, { t: 0, dur: 0.46, freq: 1700, to: 5400, gain: 0.1, attack: 0.12, q: 0.7 });
      hiss(c, out, at, { t: 0.05, dur: 0.36, freq: 6000, gain: 0.02, type: "highpass", attack: 0.1 });
      return 0.48;
    case "tear": // paper tearing: a run of small rips over a longer pull
      hiss(c, out, at, { t: 0, dur: 0.42, freq: 1300, to: 3200, gain: 0.1, attack: 0.04, q: 0.6 });
      for (let i = 0; i < 9; i++) hiss(c, out, at, { t: 0.03 + i * 0.04 + Math.random() * 0.012, dur: 0.035, freq: 2000 + i * 230, gain: 0.12, q: 0.5 });
      return 0.46;
    case "reveal": // a short rising sparkle
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(c, out, at, i * 0.075, f, 0.7, 0.055));
      ping(c, out, at, 0.32, 2637, 0.9, 0.04);
      hiss(c, out, at, { t: 0.05, dur: 0.7, freq: 7500, gain: 0.014, type: "highpass", attack: 0.2 });
      return 1.24;
  }
}

/** The recorded bell click, fetched once. Until it is ready (or if it fails) the synthesized click stands in. */
let clickBuffer: AudioBuffer | null = null;
let clickLoading = false;
function loadClick(c: BaseAudioContext) {
  if (clickBuffer || clickLoading) return;
  clickLoading = true;
  fetch(bellClick.url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("bell click unavailable"))))
    .then((data) => c.decodeAudioData(data))
    .then((buf) => { clickBuffer = buf; })
    .catch(() => undefined);
}
/** Kept well below the other effects: it is the sound heard most often. */
const CLICK_GAIN = 0.1;
function playClick(c: BaseAudioContext, out: AudioNode, at: number, buf: AudioBuffer) {
  const src = c.createBufferSource();
  src.buffer = buf;
  // A hair of pitch variation keeps repeated taps from sounding mechanical.
  src.playbackRate.value = 0.98 + Math.random() * 0.04;
  const g = c.createGain();
  g.gain.value = CLICK_GAIN;
  src.connect(g).connect(out);
  src.start(at);
  return buf.duration;
}

const lastAt = new Map<Sfx, number>();
let voices: number[] = [];
let lastPlayedAt = -1e9;

/** When any effect last started, so the ordinary button click can step aside for a special one. */
export const lastSfxAt = () => lastPlayedAt;

/** Plays an effect now, or `delay` seconds from now so it lands with the animation it belongs to. */
export function play(sfx: Sfx, delay = 0) {
  if (typeof window === "undefined" || !wantsSfx(getState().settings)) return;
  const now = performance.now();
  voices = voices.filter((end) => end > now);
  // Whatever happens next, a sound was asked for in this moment: the plain click must not stack on it.
  lastPlayedAt = now;
  if (!allowSfx(sfx, lastAt.get(sfx), now + delay * 1000, voices.length)) return;
  try {
    const g = getGraph();
    if (!g) return;
    if (g.ctx.state !== "running") void g.ctx.resume().catch(() => undefined);
    loadClick(g.ctx);
    const at = g.ctx.currentTime + delay;
    const length = sfx === "click" && clickBuffer ? playClick(g.ctx, g.sfx, at, clickBuffer) : renderSfx(g.ctx, g.sfx, sfx, at);
    lastAt.set(sfx, now + delay * 1000);
    voices.push(now + (delay + Math.min(length, 0.5)) * 1000);
  } catch {
    /* audio unavailable: the game carries on in silence */
  }
}
