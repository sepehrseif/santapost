/** Keeps simulated club play separate from real account clubs. */
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Art } from "@/components/Art";
import { Says } from "@/components/Shell";
import { STICKERS } from "@/content/christmas";
import { actions, useGame } from "@/game/store";
import type { Club } from "@/game/types";
import { play } from "@/lib/sound";

/**
 * The practice houses from the demo: they live on this device and are filled with clearly
 * labelled demo members. They never mix with real clubs, which live in the database.
 */
export function PracticeClubs() {
  const g = useGame();
  const [name, setName] = useState("");
  const [emblem, setEmblem] = useState("dec-wreath");
  return (
    <div>
      <p className="bg-butter type-label inline-block px-2 py-1">Practice · houses here live on this device, with demo members</p>
      <form className="paper-sheet mt-5 max-w-xl -rotate-1 p-5" onSubmit={(e) => { e.preventDefault(); actions.createClub(name, emblem); setName(""); play("bell"); }}>
        <h3 className="text-2xl font-black">Build a practice house</h3>
        <label htmlFor="club" className="type-label mt-3 block">Club name</label>
        <input id="club" value={name} onChange={(e) => setName(e.target.value)} maxLength={28} placeholder="The Cosy Cabin" className="sketch bg-background font-hand mt-1 w-full px-3 py-1 text-2xl" />
        <fieldset className="mt-3">
          <legend className="type-label">Emblem</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {STICKERS.map((s) => <button key={s.id} type="button" aria-pressed={emblem === s.id} aria-label={s.label} className="chip p-1" onClick={() => setEmblem(s.id)}><Art name={s.id} className="h-9 w-9 object-contain" /></button>)}
          </div>
        </fieldset>
        <button className="btn btn-paper mt-4">Create a practice house</button>
      </form>
      <div className="mt-8 space-y-8">
        {g.clubs.map((c) => <ClubHouse key={c.id} club={c} />)}
        {g.clubs.length === 0 ? <Says who="house"><p>No practice houses yet. Build one and try a round with demo members.</p></Says> : null}
      </div>
    </div>
  );
}

function ClubHouse({ club: c }: { club: Club }) {
  const g = useGame();
  const mine = c.assignments ? c.members.find((m) => m.id === c.assignments?.["me"]) : null;
  const iSent = c.sent.includes("me");
  const ready = c.members.filter((m) => m.ready).length;
  return (
    <section className="scallop p-5 sm:p-7" aria-label={c.name}>
      <div className="flex flex-wrap items-center gap-4">
        <Art name={c.emblem} className="h-16 w-16 object-contain" />
        <div className="min-w-0 flex-1 basis-56">
          <h2 className="text-3xl leading-none font-black">{c.name}</h2>
          <p className="type-label mt-1">Practice house · round {c.round || "not started"} · only on this device</p>
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap gap-4" aria-label="Members">
        {c.members.map((m) => (
          <li key={m.id} className="w-20 text-center">
            <Art name={m.avatar} className="bg-background sketch mx-auto w-16 p-1" />
            <p className="font-display leading-tight font-bold">{m.id === "me" ? "You" : m.name}</p>
            <p className="type-label text-muted-foreground">{m.demo ? "demo" : "host"} · {c.assignments ? (c.sent.includes(m.id) ? "sent" : "writing") : m.ready ? "ready" : "not ready"}</p>
          </li>
        ))}
      </ul>

      <div className="border-ink/25 mt-5 flex flex-wrap items-center gap-3 border-t border-dashed pt-4">
        <button type="button" className="btn btn-paper btn-sm" onClick={() => actions.addDemoMember(c.id)} disabled={c.members.length >= 5}>Add a demo member</button>
        <button type="button" className="btn btn-green btn-sm" disabled={c.members.length < 2 || (!!c.assignments && !iSent)} onClick={() => { actions.startRound(c.id); play("bell"); }}>{c.round ? "Start another round" : `Start the round (${ready} ready)`}</button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="accent-primary h-4 w-4" checked={c.guessing} onChange={(e) => actions.updateClub(c.id, (x) => ({ ...x, guessing: e.target.checked }))} />
          Let members guess their sender
        </label>
        <button type="button" className="link-ink ml-auto text-sm" onClick={() => { if (window.confirm(`Close ${c.name} for good?`)) actions.removeClub(c.id); }}>Close club</button>
      </div>
      {c.members.length < 2 ? <p className="mt-3 text-sm">A round needs two or more members.</p> : null}
      {c.members.length >= 2 && c.members.length < 4 ? <p className="mt-3 text-sm">Heads up: with fewer than four members it is easy to work out who sent what, so secrecy is limited.</p> : null}

      {c.assignments ? (
        <div className="bg-background sketch mt-5 p-4">
          <p className="type-label">Delivery progress · {c.sent.length} of {c.members.length} gifts sent (demo members send automatically)</p>
          {mine && !iSent && g.assignment?.clubId === c.id ? (
            <p className="mt-2">Your secret recipient is <strong>{mine.name}</strong>. Only you can see this. <Link to="/workshop" className="btn btn-red btn-sm ml-2">Create their gift</Link></p>
          ) : iSent ? (
            <p className="mt-2">Your gift is delivered. Gifts stay private unless the person who received one chooses to share it.</p>
          ) : (
            <p className="mt-2">Your recipient was replaced by a newer assignment. Start another round to draw again.</p>
          )}
        </div>
      ) : null}
    </section>
  );
}
