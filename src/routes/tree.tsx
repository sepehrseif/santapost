/** Connects saved gifts to the tree and unwrapping interface. */
import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { ONLINE_COPY } from "@/content/online";
import { Parcel } from "@/components/design/Parcel";
import { Art } from "@/components/Art";
import { GiftBox } from "@/components/GiftBox";
import { GiftDialog } from "@/components/GiftDialog";
import { NeedsPlayer, Says, Shell } from "@/components/Shell";
import { Tree } from "@/components/Tree";
import { Unwrap } from "@/components/Unwrap";
import { actions, useGame } from "@/game/store";
import type { Gift } from "@/game/types";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/tree")({
  head: () => seo("My Christmas Tree", "Your personal hand-painted tree. Every gift you unwrap becomes an ornament to keep."),
  component: () => <Shell><NeedsPlayer><TreePage /></NeedsPlayer></Shell>,
});

function TreePage() {
  const g = useGame();
  const [giftError, setGiftError] = useState("");
  const openLock = useRef(false);
  const [opening, setOpening] = useState<Gift | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const waiting = g.gifts.filter((x) => x.direction === "in" && !x.openedAt);
  const hung = g.gifts.filter((x) => x.direction === "in" && x.openedAt);
  const sent = g.gifts.filter((x) => x.direction === "out");
  const name = g.player?.name ?? "Guest";

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
      <section className="relative">
        <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
          <h1 className="scallop font-hand text-forest -rotate-2 px-5 py-1 text-4xl font-bold sm:text-5xl">{name}{name.endsWith("s") ? "’" : "’s"} Christmas Tree</h1>
          {g.mode === "demo" ? <span className="type-label bg-butter px-2 py-1">Demo visit</span> : null}
        </div>
        <Tree gifts={g.gifts} justHung={g.justHung} onPick={(x) => setPicked(x.id)} />
        <div className="relative -mt-[9%] flex min-h-28 flex-wrap items-end justify-center gap-2">
          {waiting.map((x, i) => (
            <button key={x.id} type="button" onClick={() => setOpening(x)} className="group text-center" aria-label={`Unopened present${x.source === "welcome" ? " from Santa" : ""}. Unwrap it.`}>
              {x.parcel ? <Parcel look={x.parcel} stage={5} calm className="h-32 w-28 sm:h-40 sm:w-32" /> : <GiftBox wrap={x.wrap} className={`h-32 w-28 transition-transform group-hover:-translate-y-2 sm:h-40 sm:w-32 ${i % 2 ? "anim-hop" : "anim-jiggle"}`} />}
              <span className="font-hand bg-background/90 -mt-1 block text-xl">{x.wrap.tag || "Open me"}</span>
            </button>
          ))}
        </div>
      </section>

      <aside className="space-y-6">
        {waiting.length ? (
          <Says><p><strong>Psst.</strong> {waiting.length === 1 ? "There is a present" : `There are ${waiting.length} presents`} under your tree. Tap one to unwrap it.</p></Says>
        ) : g.assignment ? (
          <Says>
            <p>Your recipient <strong>{g.assignment.name}</strong>{g.assignment.demo ? " (demo recipient)" : ""} is waiting for a surprise.</p>
            <Link to="/workshop" className="btn btn-red btn-sm mt-3">Go to the workshop</Link>
          </Says>
        ) : g.pending.some((p) => p.gift) ? (
          <Says who="reindeer"><p>The elves are sorting the post. Something is on its way to your tree.</p></Says>
        ) : (
          <Says>
            <p>Your tree is up to date. Make someone’s day and a new surprise may come back.</p>
            <Link to="/workshop" className="btn btn-red btn-sm mt-3">Create a gift</Link>
          </Says>
        )}
        <dl className="border-ink/25 grid grid-cols-3 border-y border-dashed py-3 text-center">
          {[["Ornaments", hung.length], ["Under the tree", waiting.length], ["Gifts sent", sent.length]].map(([k, v]) => (
            <div key={k}><dd className="font-display text-3xl font-black">{v}</dd><dt className="type-label text-muted-foreground">{k}</dt></div>
          ))}
        </dl>
        <p className="text-sm">Drag an ornament to move it. Click one to read its postcard. <Link to="/scrapbook" className="link-ink">Prefer a list? Open the scrapbook.</Link></p>
        {hung.length === 0 && waiting.length === 0 ? (
          <div className="text-center">
            <Art name="reindeer" className="mx-auto w-28" />
            <p className="font-hand text-2xl">A bare tree is just a tree with potential.</p>
          </div>
        ) : null}
      </aside>

      {giftError ? <p role="alert" className="mt-3 text-primary">{giftError}</p> : null}
      <AnimatePresence>
        {opening ? <Unwrap key={opening.id} gift={opening} onCancel={() => setOpening(null)} onDone={async () => {
          if (openLock.current) return; openLock.current = true; setGiftError("");
          try { await actions.openGift(opening.id); setOpening(null); window.scrollTo({ top: 0 }); }
          catch { setGiftError(ONLINE_COPY.reactionsFailed); }
          finally { openLock.current = false; }
        }} /> : null}
      </AnimatePresence>
      <GiftDialog gift={g.gifts.find((x) => x.id === picked) ?? null} onClose={() => setPicked(null)} />
    </div>
  );
}
