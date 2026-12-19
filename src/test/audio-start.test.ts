import { afterEach, beforeEach, expect, it, vi } from "vitest";
const saved = vi.hoisted(() => ({
  settings: { sound: true, music: true, sfx: true, musicVolume: 0.4, sfxVolume: 0.7 },
}));
vi.mock("@/game/store", () => ({ getState: () => saved }));
let player: HTMLAudioElement;
let createAudio: ReturnType<typeof vi.fn>;
let start: ReturnType<typeof vi.fn>;
let ramp: ReturnType<typeof vi.fn>;
let cleanupEvents: (() => void)[];
beforeEach(() => {
  vi.resetModules();
  saved.settings.sound = true;
  cleanupEvents = [];
  for (const target of [window, document]) {
    const add = target.addEventListener.bind(target);
    vi.spyOn(target, "addEventListener").mockImplementation((name, listener, options) => {
      add(name, listener, options);
      cleanupEvents.push(() => target.removeEventListener(name, listener, options));
    });
  }
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.stubGlobal("navigator", { userActivation: { hasBeenActive: false } });
  player = document.createElement("audio");
  let paused = true;
  vi.spyOn(player, "paused", "get").mockImplementation(() => paused);
  start = vi.spyOn(player, "play").mockImplementation(async () => {
    paused = false;
  });
  vi.spyOn(player, "pause").mockImplementation(() => {
    paused = true;
  });
  createAudio = vi.fn(function () {
    return player;
  });
  vi.stubGlobal("Audio", createAudio);
  ramp = vi.fn();
  const gain = () => ({
    gain: {
      value: 0,
      cancelScheduledValues: vi.fn(),
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: ramp,
    },
    connect: vi.fn().mockReturnValue(compressor),
  });
  const compressor = {
    threshold: {},
    knee: {},
    ratio: {},
    attack: {},
    release: {},
    connect: vi.fn(),
  };
  const ctx = {
    state: "running",
    currentTime: 0,
    destination: {},
    createGain: gain,
    createDynamicsCompressor: () => compressor,
    createMediaElementSource: () => ({ connect: vi.fn() }),
    addEventListener: vi.fn(),
    resume: vi.fn().mockResolvedValue(undefined),
  };
  vi.stubGlobal(
    "AudioContext",
    vi.fn(function () {
      return ctx;
    }),
  );
});
afterEach(() => {
  cleanupEvents.forEach((remove) => remove());
  player.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it("prepares and attempts music immediately even without an earlier gesture, with a short fade", async () => {
  const { syncAudio } = await import("@/lib/audio");
  syncAudio();
  await Promise.resolve();
  expect(start).toHaveBeenCalledOnce();
  expect(player.preload).toBe("auto");
  expect(player.src).toContain("jingle-bells-calm-loop.mp3");
  expect(ramp).toHaveBeenCalledWith(expect.any(Number), 0.2);
});
it("reuses the buffered player on the first gesture if autoplay is refused", async () => {
  start.mockRejectedValueOnce(new DOMException("Gesture required", "NotAllowedError"));
  const { syncAudio } = await import("@/lib/audio");
  syncAudio();
  await Promise.resolve();
  window.dispatchEvent(new Event("pointerup"));
  await Promise.resolve();
  expect(start).toHaveBeenCalledTimes(2);
  expect(createAudio).toHaveBeenCalledOnce();
});
it("does not create or start a player when the saved sound setting is off", async () => {
  saved.settings.sound = false;
  const { syncAudio } = await import("@/lib/audio");
  syncAudio();
  expect(createAudio).not.toHaveBeenCalled();
  expect(start).not.toHaveBeenCalled();
});
