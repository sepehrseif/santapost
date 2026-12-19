/** Approved studio artwork and layout shared by preview and account editing. */
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { Art } from "@/components/Art";
import { Portrait, PortraitBackdrop } from "@/components/avatar/Portrait";
import { GiftBox } from "@/components/GiftBox";
import { FestiveInk } from "@/components/design/FestiveInk";
import { CHARACTER_LOOKS, BACKDROPS, FACE_SHAPES, FACIAL_HAIR, STARTING_LOOKS, DEFAULT_LOOK, EXTRAS, GLASSES, HAIR_COLORS, HAIRS, HATS, JUMPERS, MOODS, SAMPLE_LOOKS, SKINS, STUDIO_COPY as PREVIEW_COPY, ACCOUNT_STUDIO_COPY as ACCOUNT_COPY, STUDIO_TABS, type AvatarLook } from "@/content/avatar";
import { play } from "@/lib/sound";
import { useCalm } from "@/lib/use-ready";

type TabId = (typeof STUDIO_TABS)[number]["id"];
const pick = <T extends { id: string }>(list: T[]) => list[Math.floor(Math.random() * list.length)]!.id;

export type StudioSave = { look: AvatarLook; name: string; bio: string };
export function Studio({ initial, onSave, passportNumber }: { initial?: StudioSave; onSave?: (value: StudioSave) => Promise<void>; passportNumber?: string }) {
  const C = onSave ? { ...PREVIEW_COPY, ...ACCOUNT_COPY } : PREVIEW_COPY;
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const saveLock = useRef(false);
  const stamp = async () => {
    if (saveLock.current) return;
    if (!onSave) { setStamped((n) => n + 1); return; }
    saveLock.current = true; setSaving(true); setProblem("");
    try {
      await onSave({ look, name, bio });
      setStamped((n) => n + 1); play("stamp");
    } catch (error) {
      setStamped(0); setProblem(error instanceof Error ? error.message : ACCOUNT_COPY.error);
    } finally { saveLock.current = false; setSaving(false); }
  };
  const calm = useCalm();
  const [look, setLook] = useState<AvatarLook>(initial?.look ?? DEFAULT_LOOK);
  const [tab, setTab] = useState<TabId>("skin");
  const [name, setName] = useState(initial?.name ?? "");
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [stamped, setStamped] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const shown = name.trim() || "Your name";
  const change = (patch: Partial<AvatarLook>) => { setLook((l) => ({ ...l, ...patch })); setStamped(0); };
  const toggleExtra = (id: string) => change({ extras: look.extras.includes(id) ? look.extras.filter((e) => e !== id) : [...look.extras, id] });
  const character = CHARACTER_LOOKS.find((item) => item.id === look.character);
  const shuffle = () => character ? change({ character: pick(CHARACTER_LOOKS), backdrop: pick(BACKDROPS) }) : change({ face: pick(FACE_SHAPES), skin: pick(SKINS), hair: pick(HAIRS), hairColor: pick(HAIR_COLORS), mood: pick(MOODS), jumper: pick(JUMPERS), hat: pick(HATS), glasses: pick(GLASSES), extras: EXTRAS.filter(() => Math.random() < 0.2).map((e) => e.id), backdrop: pick(BACKDROPS) });
  const onTabKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = STUDIO_TABS.findIndex((t) => t.id === tab);
    const next = STUDIO_TABS[(i + step + STUDIO_TABS.length) % STUDIO_TABS.length]!;
    setTab(next.id);
    tabs.current?.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  };
  const postmark = stamped ? (
    <motion.div key={stamped} className="pointer-events-none absolute -top-4 -right-5 w-[40%]" initial={calm ? false : { scale: 3, opacity: 0, rotate: -40 }} animate={{ scale: 1, opacity: 0.9, rotate: -14 }} transition={{ duration: 0.25 }}>
      <Art name="st-postmark" className="w-full mix-blend-multiply" />
    </motion.div>
  ) : null;

  return (
    <fieldset disabled={saving} className="min-w-0 border-0 p-0">
      <p role="note" className="airmail mb-6 p-1"><span className="bg-background type-label block px-3 py-2">{C.banner}</span></p>
      <p className="type-label text-orange">{C.kicker}</p>
      <h1 className="text-primary text-5xl leading-[0.9] font-black sm:text-6xl">{C.title}</h1>
      <p className="mt-3 max-w-xl text-lg">{C.lead}</p>

      <FestiveInk kind="ornaments" className="mt-5 w-full max-w-lg" />
      <section className="mt-6" aria-label={C.startingLooks}>
        <h2 className="font-display text-xl font-black">{C.startingLooks}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{C.startingNote}</p>
        <div className="mt-3 grid max-w-lg grid-cols-3 gap-3" data-sfx="paper">
          {STARTING_LOOKS.map((preset) => <button key={preset.id} type="button" aria-pressed={preset.id === "characters" ? !!character : !character && (look.face ?? "soft") === preset.patch.face} className="paper-sheet min-w-0 p-2 text-center transition-transform hover:-rotate-1 aria-pressed:border-primary" onClick={() => change(preset.patch)}>
            <Portrait look={{ ...look, ...preset.patch }} crop="head" className="mx-auto w-20 max-w-full" />
            <span className="font-hand mt-1 block text-lg">{preset.label}</span>
          </button>)}
        </div>
      </section>
      <div className="mt-7 grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-10">
        {/* The portrait stays in view on phones while options scroll beneath it. */}
        <div className="bg-background sticky top-0 z-10 -mx-4 px-4 py-3 lg:top-6 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 lg:block">
            <div className="relative w-28 rotate-[-1.5deg] sm:w-40 lg:mx-auto lg:w-64">
              <StampFrame><Portrait look={look} title={`Portrait preview of ${shown}`} className="w-full" /></StampFrame>
              {postmark}
            </div>
            <div className="min-w-0 lg:mt-6 lg:text-center">
              <p className="font-display truncate text-2xl leading-tight font-black lg:text-3xl">{shown}</p>
              <p className="type-label text-muted-foreground">North Pole post · 25</p>
              <div className="mt-3 flex flex-wrap gap-2 lg:justify-center">
                <button type="button" className="btn btn-paper btn-sm" onClick={shuffle}>{C.shuffle}</button>
                <button type="button" className="btn btn-red btn-sm" data-sfx={onSave ? "none" : "stamp"} aria-busy={saving} onClick={() => void stamp()}>{saving ? ACCOUNT_COPY.saving : C.stamp}</button>
              </div>
              <p role="status" className="font-hand mt-2 min-h-7 text-xl leading-tight">{saving ? ACCOUNT_COPY.saving : stamped ? C.stamped : ""}</p>
              {problem ? <p role="alert" className="mt-2 text-sm text-primary">{problem}</p> : null}
            </div>
          </div>
        </div>

        <div className="min-w-0">
          {character ? <section className="paper-sheet p-4 sm:p-6" data-sfx="paper">
            <h2 className="font-display text-2xl font-black">{C.characters}</h2>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">{C.characterNote}</p>
            <fieldset className="mb-5 min-w-0">
              <legend className="type-label mb-2">{C.characterBackdrop}</legend>
              <div className="flex flex-wrap items-center gap-2">
                {BACKDROPS.map((item) => <button key={item.id} type="button" title={item.label} aria-label={item.label} aria-pressed={look.backdrop === item.id} onClick={() => change({ backdrop: item.id })} className="border-frost bg-paper h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 p-1 transition-transform hover:-rotate-6 aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2 aria-pressed:ring-offset-paper">
                  <PortraitBackdrop id={item.id} className="h-full w-full rounded-full" />
                </button>)}
                <span className="font-hand ml-1 text-xl">{BACKDROPS.find((item) => item.id === look.backdrop)?.label}</span>
              </div>
            </fieldset>
            <Group label={C.characterLabel}>
              {CHARACTER_LOOKS.map((item) => <Choice key={item.id} label={item.label} on={look.character === item.id} onPick={() => change({ character: item.id })}><Portrait look={{ ...look, character: item.id }} crop="head" className="w-full" /></Choice>)}
            </Group>
          </section> : <>
          <div ref={tabs} role="tablist" aria-label="Portrait options" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" onKeyDown={onTabKey}>
            {STUDIO_TABS.map((t) => (
              <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls="studio-panel" tabIndex={tab === t.id ? 0 : -1} aria-pressed={tab === t.id} className="chip type-label min-h-11 shrink-0" onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
          <div id="studio-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="paper-sheet mt-3 p-4 sm:p-6" data-sfx="paper">
            {tab === "skin" ? <Group label="Skin tone" cols="grid-cols-3 sm:grid-cols-6">
              {SKINS.map((s) => <Choice key={s.id} label={s.label} hideLabel on={look.skin === s.id} onPick={() => change({ skin: s.id })}><span className="mx-auto block aspect-square w-12 rounded-full border-2" style={{ background: s.fill, borderColor: s.ink }} /></Choice>)}
            </Group> : null}
            {tab === "hair" ? <>
              <Group label="Hair style">
                {HAIRS.map((h) => <Choice key={h.id} label={h.label} on={look.hair === h.id} onPick={() => change({ hair: h.id })}><Portrait look={{ ...look, hair: h.id, hat: "none" }} crop="head" className="w-full" /></Choice>)}
              </Group>
              <Group label="Hair colour" cols="grid-cols-3 sm:grid-cols-6" className="mt-6">
                {HAIR_COLORS.map((h) => <Choice key={h.id} label={h.label} on={look.hairColor === h.id} onPick={() => change({ hairColor: h.id })}><span className="mx-auto block aspect-square w-10 rounded-full border-2" style={{ background: h.fill, borderColor: h.ink }} /></Choice>)}
              </Group>
            </> : null}
            {tab === "mood" ? <>
              <Group label={C.faceShape} cols="grid-cols-3">
                {FACE_SHAPES.map((f) => <Choice key={f.id} label={f.label} on={(look.face ?? "soft") === f.id} onPick={() => change({ face: f.id })}><Portrait look={{ ...look, face: f.id }} crop="head" className="w-full" /></Choice>)}
              </Group>
              <Group label="Expression" className="mt-6">
                {MOODS.map((m) => <Choice key={m.id} label={m.label} on={look.mood === m.id} onPick={() => change({ mood: m.id })}><Portrait look={{ ...look, mood: m.id }} crop="head" className="w-full" /></Choice>)}
              </Group>
              <Group label={C.facialHair} className="mt-6">
                {FACIAL_HAIR.map((f) => {
                  const extras = look.extras.filter((id) => !FACIAL_HAIR.some((x) => x.id === id));
                  const preview = f.id === "none" ? extras : [...extras, f.id];
                  const selected = f.id === "none" ? extras.length === look.extras.length : look.extras.includes(f.id);
                  return <Choice key={f.id} label={f.label} on={selected} onPick={() => change({ extras: preview })}><Portrait look={{ ...look, extras: preview }} crop="head" className="w-full" /></Choice>;
                })}
              </Group>
            </> : null}
            {tab === "jumper" ? <Group label="Christmas jumper">
              {JUMPERS.map((j) => <Choice key={j.id} label={j.label} on={look.jumper === j.id} onPick={() => change({ jumper: j.id })}><Portrait look={{ ...look, jumper: j.id, extras: [] }} crop="chest" className="w-full" /></Choice>)}
            </Group> : null}
            {tab === "hat" ? <Group label="Hat">
              {HATS.map((h) => <Choice key={h.id} label={h.label} on={look.hat === h.id} onPick={() => change({ hat: h.id })}><Portrait look={{ ...look, hat: h.id }} crop="head" className="w-full" /></Choice>)}
            </Group> : null}
            {tab === "glasses" ? <Group label="Glasses">
              {GLASSES.map((g) => <Choice key={g.id} label={g.label} on={look.glasses === g.id} onPick={() => change({ glasses: g.id })}><Portrait look={{ ...look, glasses: g.id }} crop="head" className="w-full" /></Choice>)}
            </Group> : null}
            {tab === "extras" ? <Group label="Extras · wear as many as you like">
              {EXTRAS.map((x) => <Choice key={x.id} label={x.label} on={look.extras.includes(x.id)} onPick={() => toggleExtra(x.id)}><Portrait look={{ ...look, extras: [x.id] }} className="w-full" /></Choice>)}
            </Group> : null}
            {tab === "backdrop" ? <Group label="Behind you in the stamp">
              {BACKDROPS.map((b) => <Choice key={b.id} label={b.label} on={look.backdrop === b.id} onPick={() => change({ backdrop: b.id })}><Portrait look={{ ...look, backdrop: b.id }} className="w-full" /></Choice>)}
            </Group> : null}
          </div>

          </>}
          <section className="mt-8" aria-labelledby="samples-h">
            <h2 id="samples-h" className="font-display text-2xl font-black">{C.samples}</h2>
            <p className="text-muted-foreground text-sm">{C.samplesNote}</p>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {SAMPLE_LOOKS.map((s, i) => (
                <button key={s.name} type="button" className="group text-center" data-sfx="paper" onClick={() => change({ ...s.look, character: "person" })}>
                  <span className={`block transition-transform group-hover:-rotate-2 ${i % 2 ? "rotate-1" : "-rotate-1"}`}><StampFrame tone={i % 3}><Portrait look={s.look} className="w-full" /></StampFrame></span>
                  <span className="font-hand mt-1 block text-xl leading-none">{s.name}</span>
                  <span className="type-label text-muted-foreground block text-[0.6rem]">Sample</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="mt-12" aria-labelledby="appears-h">
        <h2 id="appears-h" className="font-display text-3xl font-black">{C.appears}</h2>
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div>
            <h3 className="type-label text-orange">{C.passport}</h3>
            <div className="scallop relative mt-2 -rotate-[0.5deg] p-4 sm:p-6">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 sm:gap-6">
                <div className="relative w-24 sm:w-32">
                  <div className="rotate-2"><StampFrame><Portrait look={look} className="w-full" /></StampFrame></div>
                  <p className="type-label mt-2 text-center text-[0.6rem]">No. {passportNumber ?? "SAMPLE"}</p>
                </div>
                <div className="min-w-0">
                  <p className="type-label text-muted-foreground">Bearer</p>
                  <p className="font-display truncate text-3xl leading-tight font-black sm:text-4xl">{shown}</p>
                  <p className="font-type text-sm">{character ? `${C.characterLabel}: ${character.label}` : `Jumper: ${JUMPERS.find((j) => j.id === look.jumper)?.label}`}</p>
                  {bio.trim() ? <p className="font-hand mt-2 text-xl leading-tight break-words sm:text-2xl">“{bio.trim()}”</p> : <p className="text-muted-foreground mt-2 text-sm">{C.noBio}</p>}
                </div>
              </div>
              {stamped ? <Art name="st-postmark" className="pointer-events-none absolute right-3 bottom-2 w-20 -rotate-12 opacity-60 mix-blend-multiply sm:w-24" /> : null}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="st-name" className="type-label block">Name on your passport</label>
                <input id="st-name" value={name} onChange={(e) => { setName(e.target.value); setStamped(0); }} maxLength={40} placeholder="Your name" className="field font-hand mt-1 text-2xl" />
              </div>
              <div>
                <label htmlFor="st-bio" className="type-label text-muted-foreground block">{C.bio}</label>
                <input id="st-bio" value={bio} onChange={(e) => { setBio(e.target.value); setStamped(0); }} maxLength={onSave ? 240 : 80} aria-describedby="st-bio-hint" className="field mt-1" />
                <p id="st-bio-hint" className="text-muted-foreground mt-1 text-xs">{C.bioHint}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="type-label text-orange">{C.gift}</h3>
            <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-end gap-3">
              <GiftBox wrap={{ paper: "dots", ribbon: "red", seal: "red", tag: "" } as never} className="w-28 sm:w-32" />
              {/* A luggage tag on string: the giver's portrait travels with the present. */}
              <div className="paper-sheet relative mb-3 rotate-2 py-3 pr-3 pl-7 [clip-path:polygon(1.25rem_0,100%_0,100%_100%,1.25rem_100%,0_50%)]">
                <span className="border-ink/40 absolute top-1/2 left-2 size-2 -translate-y-1/2 rounded-full border" />
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                  <Portrait look={look} crop="head" className="bg-background border-frost w-14 rounded-full border-2" />
                  <div className="min-w-0">
                    <p className="type-label text-muted-foreground text-[0.6rem]">Wrapped by</p>
                    <p className="font-hand truncate text-2xl leading-none">{shown}</p>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-muted-foreground mt-2 text-sm">{C.giftNote}</p>
            <h3 className="type-label text-orange mt-6">{C.small}</h3>
            <div className="mt-2 flex items-end gap-4">
              {["w-16", "w-11", "w-8"].map((w) => <Portrait key={w} look={look} crop="head" className={`bg-paper border-frost rounded-full border-2 ${w}`} />)}
            </div>
          </div>
        </div>
      </section>
    </fieldset>
  );
}

const TONES = ["bg-frost/45", "bg-butter/45", "bg-coral/20"];
/** A perforated postage-stamp frame, the same edge the passport and collection use. */
function StampFrame({ children, tone = 0 }: { children: ReactNode; tone?: number }) {
  return <div className="stamp-lift"><div className="stamp-paper"><div className={`${TONES[tone]} speckle`}>{children}</div></div></div>;
}

function Group({ label, cols = "grid-cols-3 sm:grid-cols-4", className = "", children }: { label: string; cols?: string; className?: string; children: ReactNode }) {
  return <fieldset className={className}><legend className="type-label">{label}</legend><div className={`mt-2 grid gap-2 sm:gap-3 ${cols}`}>{children}</div></fieldset>;
}

function Choice({ label, on, onPick, hideLabel = false, children }: { label: string; on: boolean; onPick: () => void; hideLabel?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} aria-label={label} className="chip min-h-11 p-2 text-center" onClick={onPick}>
      {children}
      {hideLabel ? null : <span className="mt-1 block text-xs leading-tight">{label}</span>}
    </button>
  );
}
