import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Art } from "@/components/Art";
import { NeedsPlayer, Shell } from "@/components/Shell";
import { actions, useGame } from "@/game/store";
import type { Notice } from "@/game/types";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/mailbox")({
  head: () => seo("Magical Mailbox", "Incoming gifts, thank-you notes, reactions and invitations, delivered by the Post Bird."),
  component: () => <Shell><NeedsPlayer><Mailbox /></NeedsPlayer></Shell>,
});

const LABEL: Record<Notice["kind"], string> = { gift: "Incoming gift", thanks: "Thank-you note", reaction: "Reaction", invite: "Invitation", match: "Match", stamp: "New stamp" };

function Mailbox() {
  const g = useGame();
  // Remember which slips were new when the mailbox was opened, then mark them read.
  const [fresh] = useState(() => new Set(g.notices.filter((n) => !n.read).map((n) => n.id)));
  useEffect(() => {
    const t = window.setTimeout(() => actions.readNotices(), 1200);
    return () => window.clearTimeout(t);
  }, [g.notices.length]);
  const has = g.notices.some((n) => !n.read) || fresh.size > 0;

  return (
    <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
      <div className="text-center md:sticky md:top-4 md:self-start">
        <div className="relative mx-auto w-44">
          <Art name={has ? "obj-mailbox-full" : "obj-mailbox"} alt={has ? "Mailbox with its flag up" : "Empty mailbox"} className="w-full" />
          <Art name="postbird" className="anim-drift absolute -top-10 -right-12 w-24" />
        </div>
        <h1 className="mt-3 text-4xl font-black">Mailbox</h1>
        <p className="mt-2 text-sm">Email alerts are off. Nothing leaves this page in this version.</p>
      </div>
      <div>
        {g.notices.length === 0 ? (
          <p className="font-hand pt-10 text-center text-3xl">No post yet. The Post Bird is stretching her wings.</p>
        ) : (
          <ul className="space-y-3">
            {g.notices.map((n, i) => (
              <li key={n.id} className="paper-sheet flex items-center gap-4 px-4 py-3" style={{ rotate: `${(i % 3) - 1}deg` }}>
                <span className={`type-label shrink-0 px-2 py-1 ${fresh.has(n.id) ? "bg-primary text-primary-foreground" : "bg-parchment"}`}>{LABEL[n.kind]}</span>
                <p className="min-w-0 flex-1">{n.text}</p>
                <span className="font-type text-muted-foreground hidden shrink-0 text-xs sm:block">{new Date(n.at).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</span>
                {n.kind === "gift" ? <Link to="/tree" className="link-ink shrink-0 text-sm">To my tree</Link> : null}
                {n.kind === "stamp" ? <Link to="/stamps" className="link-ink shrink-0 text-sm">See stamps</Link> : null}
                {n.kind === "match" ? <Link to="/workshop" className="link-ink shrink-0 text-sm">Workshop</Link> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
