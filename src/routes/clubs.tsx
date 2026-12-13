import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Art } from "@/components/Art";
import { NeedsPlayer, Says, Shell } from "@/components/Shell";
import { STICKERS } from "@/content/christmas";
import { actions, useGame } from "@/game/store";
import type { Club } from "@/game/types";
import { play } from "@/lib/sound";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/clubs")({
  head: () => seo("Friends Clubs", "Start a private Secret Santa house for friends, family or coworkers with a room code and an invitation link."),
  component: () => <Shell><NeedsPlayer><Clubs /></NeedsPlayer></Shell>,
});

function Clubs() {
  const g = useGame();
  const [name, setName] = useState("");
  const [emblem, setEmblem] = useState("dec-wreath");
  const [code, setCode] = useState("");
  const [joinMsg, setJoinMsg] = useState<string | null>(null);

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    const c = g.clubs.find((x) => x.code === code.trim().toUpperCase());
    setJoinMsg(c ? `You are already in ${c.name}. It is listed below.` : "That house is not on this device. Joining a friend’s club from another device arrives once online accounts are switched on.");
  };

  return (
    <div>
      <div className="grid items-end gap-6 md:grid-cols-[1fr_14rem]">
        <div>
          <p className="type-label text-orange">Private Secret Santa</p>
          <h1 className="text-4xl leading-none font-black sm:text-6xl">Friends clubs</h1>
          <p className="mt-3 max-w-xl">Every club is a little house. The host gets a room code and an invitation link, starts the round, and everyone draws one person in secret.</p>
        </div>
        <Art name="house" className="anim-hop mx-auto w-36" />
      </div>
      <p className="bg-butter type-label mt-4 inline-block px-2 py-1">First version · clubs live on this device, so try a round with demo members</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <form className="paper-sheet -rotate-1 p-5" onSubmit={(e) => { e.preventDefault(); actions.createClub(name, emblem); setName(""); play("bell"); }}>
          <h2 className="text-2xl font-black">Build a new house</h2>
          <label htmlFor="club" className="type-label mt-3 block">Club name</label>
          <input id="club" value={name} onChange={(e) => setName(e.target.value)} maxLength={28} placeholder="The Cosy Cabin" className="sketch bg-background font-hand mt-1 w-full px-3 py-1 text-2xl" />
          <fieldset className="mt-3">
            <legend className="type-label">Emblem</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {STICKERS.map((s) => <button key={s.id} type="button" aria-pressed={emblem === s.id} aria-label={s.label} className="chip p-1" onClick={() => setEmblem(s.id)}><Art name={s.id} className="h-9 w-9 object-contain" /></button>)}
            </div>
          </fieldset>
          <button className="btn btn-red mt-4">Create my club</button>
        </form>
        <form className="paper-sheet rotate-1 p-5" onSubmit={join}>
          <h2 className="text-2xl font-black">Join with a room code</h2>
          <label htmlFor="code" className="type-label mt-3 block">Room code</label>
          <input id="code" value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} placeholder="ABC123" className="sketch bg-background font-type mt-1 w-full px-3 py-2 text-xl tracking-[0.300em] uppercase" />
          <button className="btn btn-paper mt-4" disabled={code.trim().length < 4}>Knock on the door</button>
          {joinMsg ? <p role="status" className="mt-3 text-sm">{joinMsg}</p> : null}
        </form>
      </div>

      <div className="mt-10 space-y-8">
        {g.clubs.map((c) => <ClubHouse key={c.id} club={c} />)}
        {g.clubs.length === 0 ? <Says who="house"><p>No houses yet. Build one and I will keep the lights on.</p></Says> : null}
      </div>
    </div>
  );
}

function ClubHouse({ club: c }: { club: Club }) {
  const g = useGame();
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/clubs?code=${c.code}`;
  const mine = c.assignments ? c.members.find((m) => m.id === c.assignments?.["me"]) : null;
  const iSent = c.sent.includes("me");
  const ready = c.members.filter((m) => m.ready).length;
  const copy = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); toast(`${what} copied.`); } catch { toast(text); }
  };
  return (
    <section className="scallop p-5 sm:p-7" aria-label={c.name}>
      <div className="flex flex-wrap items-center gap-4">
        <Art name={c.emblem} className="h-16 w-16 object-contain" />
        <div className="min-w-0 flex-1 basis-56">
          <h2 className="text-3xl leading-none font-black">{c.name}</h2>
          <p className="type-label mt-1">Room code <button type="button" className="bg-background border-ink border px-2 py-0.5 tracking-[0.250em]" onClick={() => copy(c.code, "Room code")}>{c.code}</button> · round {c.round || "not started"} · you are the host</p>
        </div>
        <button type="button" className="btn btn-paper btn-sm" onClick={() => copy(link, "Invitation link")}>Copy invitation link</button>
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
