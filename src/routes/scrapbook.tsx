/** Displays saved gifts and reactions. */
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Art } from "@/components/Art";
import { GiftDialog } from "@/components/GiftDialog";
import { PostcardFront } from "@/components/Postcard";
import { NeedsPlayer, Shell } from "@/components/Shell";
import { ACHIEVEMENTS } from "@/content/christmas";
import { useGame } from "@/game/store";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/scrapbook")({
  head: () => seo("Memory Scrapbook", "Your profile and every postcard you have received and sent, kept in a vintage scrapbook."),
  component: () => <Shell><NeedsPlayer><Scrapbook /></NeedsPlayer></Shell>,
});

function Scrapbook() {
  const g = useGame();
  const [tab, setTab] = useState<"in" | "out">("in");
  const [picked, setPicked] = useState<string | null>(null);
  const received = g.gifts.filter((x) => x.direction === "in" && x.openedAt);
  const sent = g.gifts.filter((x) => x.direction === "out");
  const unopened = g.gifts.filter((x) => x.direction === "in" && !x.openedAt).length;
  const list = tab === "in" ? received : sent;
  const notes = g.gifts.filter((x) => x.thankYou);

  return (
    <div>
      <header className="flex flex-wrap items-center gap-5">
        <Art name={g.player?.avatar ?? "av-fox"} alt="Your avatar" className="sketch bg-paper w-24 rotate-3 p-2" />
        <div className="min-w-0">
          <p className="type-label text-orange">{g.mode === "demo" ? "Demo visitor" : "Club member"}</p>
          <h1 className="text-4xl leading-none font-black sm:text-6xl">{g.player?.name ?? "Guest"}’s Scrapbook</h1>
          <p className="mt-2 text-sm">
            {received.length} received · {sent.length} sent · {unopened} still wrapped · {Object.keys(g.stamps).length} of {ACHIEVEMENTS.length} stamps ·{" "}
            <Link to="/settings" className="link-ink">Edit profile</Link>
          </p>
        </div>
      </header>

      <Art name="fl-snow" className="mt-4 w-48" />
      <div role="tablist" aria-label="Postcards" className="border-ink/25 mt-6 flex gap-2 border-b border-dashed">
        {([["in", `Received (${received.length})`], ["out", `Sent (${sent.length})`]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`font-display px-4 py-2 text-lg font-bold ${tab === id ? "bg-paper border-ink border-2 border-b-0" : "text-muted-foreground"}`}>{label}</button>
        ))}
      </div>

      <div className="bg-paper grain border-ink/20 border border-t-0 p-5 sm:p-8">
        {list.length === 0 ? (
          <div className="py-8 text-center">
            <Art name="obj-scrapbook" className="mx-auto w-28" />
            <p className="font-hand mt-2 text-3xl">{tab === "in" ? "No memories glued in yet." : "You have not sent a gift yet."}</p>
            <Link to={tab === "in" ? "/tree" : "/workshop"} className="btn btn-red btn-sm mt-4">{tab === "in" ? "Check under my tree" : "Create a gift"}</Link>
          </div>
        ) : (
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((x, i) => (
              <li key={x.id} style={{ rotate: `${((i * 7) % 5) - 2}deg` }} className="relative">
                <span className="border-ink/60 absolute -top-3 left-6 z-10 h-8 w-3 rounded-full border-2" aria-hidden="true" />
                <button type="button" onClick={() => setPicked(x.id)} className="paper-sheet block w-full text-left transition-transform hover:-translate-y-1" aria-label={`Open postcard: ${x.title}`}>
                  <PostcardFront card={x} />
                </button>
                <p className="font-hand mt-2 text-xl leading-tight">
                  {new Date(x.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })} · {tab === "in" ? `from ${x.fromName}` : `to ${x.toName}`}
                </p>
                <p className="type-label text-muted-foreground">
                  No. {String(x.number).padStart(5, "0")}{x.source === "welcome" ? " · welcome gift" : x.simulated ? " · demo" : ""}{x.reactions.length ? ` · ${x.reactions.length} reaction${x.reactions.length > 1 ? "s" : ""}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {notes.length ? (
        <section className="mt-8">
          <h2 className="text-2xl font-black">Thank-you notes</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {notes.map((x) => (
              <li key={x.id} className="paper-sheet -rotate-1 p-4">
                <p className="font-hand text-2xl">{x.thankYou}</p>
                <p className="type-label text-muted-foreground mt-1">For “{x.title}”</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <GiftDialog gift={g.gifts.find((x) => x.id === picked) ?? null} onClose={() => setPicked(null)} />
    </div>
  );
}
