import { getState } from "@/game/store";

/** Tiny synthesized sound effects (no audio files). Silent unless the player turns sound on. */
export type Sfx = "paper" | "stamp" | "bell" | "ribbon" | "open" | "pencil";
let ctx: AudioContext | null = null;

function noise(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}
function burst(c: AudioContext, freq: number, seconds: number, gain: number, type: BiquadFilterType = "bandpass", delay = 0) {
  const t = c.currentTime + delay;
  const src = noise(c, seconds);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}
function tone(c: AudioContext, freq: number, seconds: number, gain: number, delay = 0) {
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  o.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + seconds);
}

export function play(sfx: Sfx) {
  if (typeof window === "undefined" || !getState().settings.sound) return;
  try {
    ctx ??= new AudioContext();
    const c = ctx;
    void c.resume();
    if (sfx === "paper") { burst(c, 3200, 0.18, 0.12); burst(c, 2400, 0.14, 0.08, "bandpass", 0.12); }
    if (sfx === "pencil") burst(c, 5200, 0.09, 0.05);
    if (sfx === "ribbon") burst(c, 1400, 0.4, 0.07, "highpass");
    if (sfx === "stamp") { tone(c, 90, 0.16, 0.5); burst(c, 500, 0.08, 0.2, "lowpass"); }
    if (sfx === "bell") { tone(c, 1760, 0.9, 0.12); tone(c, 2637, 0.7, 0.07); tone(c, 2093, 0.8, 0.08, 0.18); }
    if (sfx === "open") { burst(c, 900, 0.25, 0.14, "lowpass"); tone(c, 1318, 0.5, 0.08, 0.12); tone(c, 1760, 0.6, 0.08, 0.26); }
  } catch {
    /* audio unavailable */
  }
}
