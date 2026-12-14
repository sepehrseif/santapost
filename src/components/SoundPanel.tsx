/** Connects the shared audio engine to sound controls and button clicks. */
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CLICK_CREDIT, EFFECTS_CREDIT, MUSIC_CREDIT } from "@/content/audio-credits";
import { actions, useGame } from "@/game/store";
import { lastSfxAt, play, SFX, type Sfx } from "@/lib/sound";
import { syncAudio, useMusicStatus } from "@/lib/audio";
import { Art } from "./Art";
import { SOUND_MUTED_COPY } from "@/content/christmas";

const CLICKABLE = "button,a[href],summary,label,[role=button],[role=switch],[role=tab],input[type=checkbox],input[type=radio]";

/** Mounted once at the root: keeps the shared music in step with settings and gives ordinary buttons their bell. */
export function AudioHost() {
  const s = useGame().settings;
  useEffect(() => {
    syncAudio();
  }, [s]);
  useEffect(() => {
    // Runs after the app's own handlers, so a button that already played its special sound stays single.
    const onClick = (e: MouseEvent) => {
      if (performance.now() - lastSfxAt() < 60) return;
      const hit = e.target instanceof Element ? e.target.closest(CLICKABLE) : null;
      if (!hit) return;
      const name = hit.closest("[data-sfx]")?.getAttribute("data-sfx") ?? "click";
      if ((SFX as readonly string[]).includes(name)) play(name as Sfx);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

function CreditsBody() {
  const m = MUSIC_CREDIT;
  return (
    <div className="space-y-4">
      <p className="text-base leading-relaxed sm:text-lg">
        <span className="font-display font-bold">{m.title}</span> by {m.artist}
        <br />
        Source — <a className="link-ink break-all" href={m.sourceUrl} target="_blank" rel="noreferrer">{m.sourceUrl}</a>
        <br />
        Licensed under {m.licenseLabel}
        <br />
        <a className="link-ink break-all" href={m.licenseUrl} target="_blank" rel="noreferrer">{m.licenseUrl}</a>
      </p>
      <div>
        <h3 className="type-label">Changes made to the recording</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
          {m.edits.map((e) => <li key={e}>{e}</li>)}
        </ul>
        <p className="mt-2 text-sm">{m.inGame}</p>
      </div>
      <div>
        <h3 className="type-label">Sound effects</h3>
        <p className="mt-1 text-sm">
          Button bell: {CLICK_CREDIT.title} by {CLICK_CREDIT.artist},{" "}
          <a className="link-ink" href={CLICK_CREDIT.sourceUrl} target="_blank" rel="noreferrer">from Freesound</a>.{" "}
          <a className="link-ink" href={CLICK_CREDIT.licenseUrl} target="_blank" rel="noreferrer">{CLICK_CREDIT.licenseLabel}</a>. {CLICK_CREDIT.edits}
        </p>
        <p className="mt-2 text-sm">{EFFECTS_CREDIT}</p>
      </div>
    </div>
  );
}

/** The discreet "Music credits" link and the panel it opens. */
export function MusicCredits({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`${CREDIT_LINK} ${className}`} onClick={() => setOpen(true)}>Music credits</button>
      <CreditsDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
const CREDIT_LINK = "hover:text-primary underline decoration-dotted underline-offset-4";

function CreditsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="bg-background grain sketch text-foreground max-h-[90svh] max-w-lg overflow-y-auto p-6 font-sans normal-case tracking-normal">
          <div className="flex items-center gap-3 pr-8">
            <Art name="obj-bell" className="w-12 shrink-0" />
            <DialogTitle className="font-display text-3xl font-black">Music credits</DialogTitle>
          </div>
          <DialogDescription className="sr-only">Who made the music in Santa’s Surprise Club and how it is licensed.</DialogDescription>
          <CreditsBody />
        </DialogContent>
      </Dialog>
  );
}

function Channel({ id, label, on, volume, onToggle, onVolume, preview }: { id: string; label: string; on: boolean; volume: number; onToggle: (v: boolean) => void; onVolume: (v: number) => void; preview?: () => void }) {
  const pct = Math.round(volume * 100);
  return (
    <div className="border-ink/20 border-t border-dashed py-3">
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <span className="font-display text-lg font-bold">{label}</span>
        <span className="flex items-center gap-2 text-sm">
          <span aria-hidden="true">{on ? "On" : "Off"}</span>
          <input type="checkbox" role="switch" className="accent-primary h-6 w-6" checked={on} onChange={(e) => onToggle(e.target.checked)} aria-label={label} />
        </span>
      </label>
      <div className="mt-2 flex items-center gap-3">
        <label htmlFor={id} className="type-label shrink-0">Volume</label>
        <input id={id} type="range" min={0} max={100} step={5} value={pct} aria-label={`${label} volume`} aria-valuetext={`${pct} percent`} className="accent-primary h-8 min-w-0 flex-1" onChange={(e) => onVolume(Number(e.target.value) / 100)} onPointerUp={preview} onKeyUp={preview} />
        <span className="font-type w-10 text-right text-sm" aria-hidden="true">{pct}%</span>
      </div>
    </div>
  );
}

/** The illustrated bell in the header. Its label says whether sound is on, and it opens the sound panel. */
export function SoundToggle() {
  const s = useGame().settings;
  const status = useMusicStatus();
  const on = s.sound;
  const [open, setOpen] = useState(false);
  const [credits, setCredits] = useState(false);
  const note = !on
    ? SOUND_MUTED_COPY
    : status === "failed"
      ? "The music could not be loaded just now. Everything else still works."
      : status === "waiting" && s.music
        ? "The music will begin with your next tap."
        : "Sound is on.";
  return (
    <>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="group flex items-center gap-1.5 text-sm font-medium" aria-label={`Sound ${on ? "on" : "off"}. Open sound controls`}>
          <Art name="obj-bell" className={`w-8 ${on ? "anim-jiggle" : "opacity-60 grayscale"}`} />
          <span className="link-ink">Sound {on ? "on" : "off"}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} aria-label="Sound controls" className="bg-background grain sketch text-foreground w-[min(20rem,calc(100vw-1.5rem))] p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-black">Sound</h2>
          <Art name="fl-ribbon" className="w-20" />
        </div>
        <button
          type="button"
          aria-pressed={!on}
          className={`btn btn-sm mt-3 w-full ${on ? "btn-paper" : "btn-red"}`}
          onClick={() => { actions.setSetting("sound", !on); if (!on) play("bell", 0.05); }}
        >
          {on ? "Mute all" : "Turn sound on"}
        </button>
        <p className="mt-2 text-sm" role="status">{note}</p>
        <div className={`mt-3 ${on ? "" : "opacity-60"}`}>
          <Channel id="vol-music" label="Music" on={s.music} volume={s.musicVolume} onToggle={(v) => actions.setSetting("music", v)} onVolume={(v) => actions.setSetting("musicVolume", v)} />
          <Channel id="vol-sfx" label="Sound effects" on={s.sfx} volume={s.sfxVolume} onToggle={(v) => actions.setSetting("sfx", v)} onVolume={(v) => actions.setSetting("sfxVolume", v)} preview={() => play("click")} />
        </div>
        <p className="border-ink/20 type-label text-muted-foreground border-t border-dashed pt-3">
          Your choices are remembered on this device ·{" "}
          <button type="button" className={CREDIT_LINK} onClick={() => { setOpen(false); setCredits(true); }}>Music credits</button>
        </p>
      </PopoverContent>
    </Popover>
    <CreditsDialog open={credits} onOpenChange={setCredits} />
    </>
  );
}
