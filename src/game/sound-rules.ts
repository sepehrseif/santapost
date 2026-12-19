/** Calculates whether sounds should play and how loud they should be. */
import type { GameState } from "./types";

/** Pure rules for the club's audio, so they can be tested without a browser. */
export type SoundSettings = Pick<
  GameState["settings"],
  "sound" | "music" | "sfx" | "musicVolume" | "sfxVolume"
>;

/** How far the music drops during Santa's letter and gift unwrapping. */
export const DUCK = 0.3;
/** Seconds the music takes to fade in when it starts. */
export const FADE_IN = 0.2;

const clamp01 = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));

/** Slider position (0 to 1) to loudness; curved so the lower half of the slider stays gentle. */
export const volumeToGain = (v: number) => clamp01(v) ** 1.5;

export const wantsMusic = (s: SoundSettings, tabHidden: boolean) =>
  s.sound && s.music && s.musicVolume > 0 && !tabHidden;
export const wantsSfx = (s: SoundSettings) => s.sound && s.sfx && s.sfxVolume > 0;
export const musicGain = (s: SoundSettings, ducked: boolean) =>
  volumeToGain(s.musicVolume) * (ducked ? DUCK : 1);
export const sfxGain = (s: SoundSettings) => (wantsSfx(s) ? volumeToGain(s.sfxVolume) : 0);

/** Minimum milliseconds between two plays of the same effect, so fast tapping cannot pile up. */
export const SFX_GAP_MS: Record<string, number> = { click: 70, pencil: 80, paper: 110 };
export const DEFAULT_GAP_MS = 160;
/** Effects allowed to sound at once; small ones are dropped beyond this. */
export const MAX_VOICES = 5;

export function allowSfx(
  name: string,
  lastAt: number | undefined,
  now: number,
  activeVoices: number,
): boolean {
  if (lastAt !== undefined && now - lastAt < (SFX_GAP_MS[name] ?? DEFAULT_GAP_MS)) return false;
  if (activeVoices >= MAX_VOICES) return false;
  return true;
}
