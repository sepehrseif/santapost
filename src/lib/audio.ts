/** Owns background music and shared audio volume controls. */
import { useSyncExternalStore } from "react";
import track from "@/assets/audio/jingle-bells-calm-loop.mp3.asset.json";
import { getState } from "@/game/store";
import { FADE_IN, musicGain, sfxGain, wantsMusic, type SoundSettings } from "@/game/sound-rules";

/**
 * The club's one shared audio engine: a single looping music player and one effects bus.
 * Lives outside React so navigation never restarts or doubles the song. Browser only:
 * nothing here runs until a component effect or an event handler calls it.
 */
type Graph = { ctx: AudioContext; music: GainNode; sfx: GainNode };
export type MusicStatus = "off" | "waiting" | "playing" | "failed";

let graph: Graph | null = null;
let el: HTMLAudioElement | null = null;
let ducks = 0;
let starting = false;
let armed = false;
let wired = false;
let stopTimer: number | undefined;
let status: MusicStatus = "off";
const listeners = new Set<() => void>();

function setStatus(s: MusicStatus) {
  if (status === s) return;
  status = s;
  listeners.forEach((l) => l());
}
export function useMusicStatus(): MusicStatus {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => status,
    () => "off" as const,
  );
}

export function getGraph(): Graph | null {
  if (typeof window === "undefined") return null;
  if (graph) return graph;
  try {
    const ctx = new AudioContext();
    const music = ctx.createGain();
    music.gain.value = 0;
    music.connect(ctx.destination);
    const sfx = ctx.createGain();
    sfx.gain.value = sfxGain(getState().settings);
    // A limiter on the effects bus keeps quick taps from adding up to something loud.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.knee.value = 6;
    limiter.ratio.value = 14;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.18;
    sfx.connect(limiter).connect(ctx.destination);
    ctx.addEventListener("statechange", () => {
      if (ctx.state === "running" && el && !el.paused) setStatus("playing");
    });
    graph = { ctx, music, sfx };
  } catch {
    graph = null;
  }
  return graph;
}

function ramp(g: Graph, param: AudioParam, value: number, seconds: number) {
  const t = g.ctx.currentTime;
  const from = param.value;
  param.cancelScheduledValues(t);
  param.setValueAtTime(from, t);
  param.linearRampToValueAtTime(value, t + seconds);
}

const settings = (): SoundSettings => getState().settings;
const hidden = () => document.hidden;

const GESTURES = ["pointerup", "click", "keydown"] as const;
/** Browsers refuse sound before the first tap or key press; wait for one, then try again. */
function arm() {
  if (armed) return;
  armed = true;
  setStatus("waiting");
  const go = () => {
    armed = false;
    for (const ev of GESTURES) window.removeEventListener(ev, go);
    void graph?.ctx.resume().catch(() => undefined);
    syncAudio();
  };
  for (const ev of GESTURES) window.addEventListener(ev, go);
}

function startMusic() {
  window.clearTimeout(stopTimer);
  if (status === "failed" || armed) return;
  // Prepare and try playback immediately. The browser decides whether autoplay is
  // allowed; if it refuses, this same player is already buffering for the first tap.
  const g = getGraph();
  if (!g) return;
  if (!el) {
    el = new Audio();
    el.id = "club-music";
    el.loop = true;
    el.preload = "auto";
    el.src = track.url;
    el.addEventListener("error", () => setStatus("failed"));
    document.body.appendChild(el);
    g.ctx.createMediaElementSource(el).connect(g.music);
  }
  const target = musicGain(settings(), ducks > 0);
  if (!el.paused) {
    ramp(g, g.music.gain, target, 0.3);
    if (g.ctx.state === "running") setStatus("playing");
    return;
  }
  if (starting) return;
  starting = true;
  void g.ctx.resume().catch(() => undefined);
  const player = el;
  player.play().then(
    () => {
      starting = false;
      if (!wantsMusic(settings(), hidden())) return player.pause();
      if (g.ctx.state !== "running") arm();
      else setStatus("playing");
      g.music.gain.cancelScheduledValues(g.ctx.currentTime);
      g.music.gain.setValueAtTime(0, g.ctx.currentTime);
      g.music.gain.linearRampToValueAtTime(
        musicGain(settings(), ducks > 0),
        g.ctx.currentTime + FADE_IN,
      );
    },
    (err: unknown) => {
      starting = false;
      if (err instanceof DOMException && err.name === "NotAllowedError") arm();
      else if (err instanceof DOMException && err.name === "AbortError") setStatus("off");
      else setStatus("failed");
    },
  );
}

function stopMusic(now: boolean) {
  if (status !== "failed") setStatus("off");
  const player = el;
  if (!player || player.paused || !graph) return;
  window.clearTimeout(stopTimer);
  if (now) {
    graph.music.gain.cancelScheduledValues(graph.ctx.currentTime);
    graph.music.gain.setValueAtTime(0, graph.ctx.currentTime);
    player.pause();
    return;
  }
  ramp(graph, graph.music.gain, 0, 0.4);
  stopTimer = window.setTimeout(() => player.pause(), 450);
}

/** Brings the engine in line with the saved settings and the tab's visibility. */
export function syncAudio() {
  if (typeof window === "undefined") return;
  if (!wired) {
    wired = true;
    document.addEventListener("visibilitychange", syncAudio);
  }
  const s = settings();
  if (wantsMusic(s, hidden())) startMusic();
  else stopMusic(hidden());
  if (graph) ramp(graph, graph.sfx.gain, sfxGain(s), 0.08);
}

/** Lowers the music for a special moment. Call the returned function to bring it back. */
export function duckMusic(): () => void {
  ducks += 1;
  applyDuck(0.5);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    ducks = Math.max(0, ducks - 1);
    applyDuck(1.2);
  };
}
function applyDuck(seconds: number) {
  if (!graph || !el || el.paused || starting) return;
  if (!wantsMusic(settings(), hidden())) return;
  ramp(graph, graph.music.gain, musicGain(settings(), ducks > 0), seconds);
}
