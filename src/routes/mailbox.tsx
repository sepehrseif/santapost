/** Shows local game notices and signed-in account notifications. */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSession } from "@/lib/session";
import { JOURNEY } from "@/content/journey";
import { Art } from "@/components/Art";
import { AccountPost } from "@/components/club/AccountPost";
import { NeedsPlayer, Shell } from "@/components/Shell";
import { MAILBOX } from "@/content/christmas";
import { actions, useGame } from "@/game/store";
import type { Notice } from "@/game/types";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/mailbox")({
  head: () =>
    seo(
      "Magical Mailbox",
      "Incoming gifts, thank-you notes, reactions and invitations, delivered by the Post Bird.",
    ),
  component: MailboxPage,
});

function MailboxPage() {
  const { user } = useSession();
  return (
    <Shell>
      {user ? (
        <AccountPost />
      ) : (
        <NeedsPlayer>
          <p className="type-label mb-5">{JOURNEY.demoOnly}</p>
          <Mailbox />
        </NeedsPlayer>
      )}
    </Shell>
  );
}

const TILT = ["-rotate-1", "rotate-[0.6deg]", "-rotate-[0.4deg]", "rotate-1"];

function Mailbox() {
  const g = useGame();
  // Remember which letters were new when the mailbox was opened, then mark them read.
  const [fresh] = useState(() => new Set(g.notices.filter((n) => !n.read).map((n) => n.id)));
  useEffect(() => {
    const t = window.setTimeout(() => actions.readNotices(), 1200);
    return () => window.clearTimeout(t);
  }, [g.notices.length]);
  const isNew = (n: Notice) => fresh.has(n.id) || !n.read;
  const justIn = g.notices.filter(isNew);
  const earlier = g.notices.filter((n) => !isNew(n));
  const waiting = g.gifts.filter((x) => x.direction === "in" && !x.openedAt).length;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,24rem)_1fr] lg:gap-12">
      <section className="lg:sticky lg:top-4">
        <p className="type-label text-orange">North Pole post · delivered by wing</p>
        <h1 className="text-primary text-6xl leading-[0.85] font-black sm:text-7xl">
          {MAILBOX.title}
        </h1>
        <p className="font-hand mt-2 -rotate-1 text-2xl">{MAILBOX.lead}</p>
        <div className="relative mx-auto mt-2 max-w-60 sm:max-w-sm lg:max-w-none">
          <Art
            name="scene-postbox"
            alt={MAILBOX.sceneAlt}
            className="w-full"
            fetchPriority="high"
          />
          <Art name="postbird" className="anim-drift absolute top-[2%] left-[2%] w-[30%]" />
          {justIn.length ? (
            <span
              className="bg-butter font-type border-ink/40 absolute top-[30%] right-0 rotate-6 border border-dashed px-2 py-1 text-sm"
              aria-hidden="true"
            >
              {justIn.length} new
            </span>
          ) : null}
        </div>
        {waiting ? (
          <p className="mt-3 text-center">
            {waiting === 1 ? "One present is" : `${waiting} presents are`} waiting under your tree.{" "}
            <Link to="/tree" className="link-ink">
              Go and unwrap
            </Link>
          </p>
        ) : null}
        <p className="type-label text-muted-foreground mt-3 text-center">{MAILBOX.emailNote}</p>
      </section>

      <section className="min-w-0" aria-label="Your post">
        {g.notices.length === 0 ? (
          <div className="pt-6 text-center lg:pt-24">
            <Art name="fl-divider" className="mx-auto w-48" />
            <p className="font-hand mt-4 text-3xl">{MAILBOX.empty}</p>
            <p className="mt-2 text-sm">{MAILBOX.emptyHint}</p>
            <Link to="/workshop" className="btn btn-red btn-sm mt-5">
              Go to the workshop
            </Link>
          </div>
        ) : (
          <>
            {justIn.length ? <Pile title={MAILBOX.fresh} notices={justIn} fresh /> : null}
            {earlier.length ? <Pile title={MAILBOX.earlier} notices={earlier} /> : null}
          </>
        )}
      </section>
    </div>
  );
}

function Pile({
  title,
  notices,
  fresh = false,
}: {
  title: string;
  notices: Notice[];
  fresh?: boolean;
}) {
  return (
    <div className="mb-10">
      <h2 className="border-ink/25 mb-5 flex items-baseline justify-between gap-3 border-b border-dashed pb-1">
        <span className="font-display text-2xl font-black">{title}</span>
        <span className="type-label text-muted-foreground">
          {notices.length} {notices.length === 1 ? "letter" : "letters"}
        </span>
      </h2>
      <ul className="space-y-5">
        {notices.map((n, i) => (
          <Letter key={n.id} notice={n} fresh={fresh} tilt={TILT[i % TILT.length] ?? ""} />
        ))}
      </ul>
    </div>
  );
}

/** One piece of post, drawn as a small envelope: airmail edge, stamp, handwriting and a postmark. */
function Letter({ notice: n, fresh, tilt }: { notice: Notice; fresh: boolean; tilt: string }) {
  const kind = MAILBOX.kinds[n.kind];
  const date = new Date(n.at).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  return (
    <li className={`paper-sheet relative overflow-hidden ${tilt} ${fresh ? "" : "opacity-90"}`}>
      <div className="airmail h-2" aria-hidden="true" />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 px-4 pt-3 pb-4 sm:gap-5 sm:px-5">
        <div className="min-w-0">
          <p className="type-label flex flex-wrap items-center gap-x-2 gap-y-1">
            {fresh ? (
              <span className="bg-primary text-primary-foreground px-1.5 py-0.5">New</span>
            ) : null}
            <span className="text-orange">{kind.label}</span>
            <span className="text-muted-foreground">· {date}</span>
          </p>
          <p className="font-hand mt-1 text-2xl leading-tight sm:text-[1.7rem]">{n.text}</p>
          {n.kind === "gift" ? (
            <Link to="/tree" className="link-ink mt-2 inline-block text-sm">
              To my tree
            </Link>
          ) : null}
          {n.kind === "stamp" ? (
            <Link to="/stamps" className="link-ink mt-2 inline-block text-sm">
              See my stamps
            </Link>
          ) : null}
          {n.kind === "match" ? (
            <Link to="/workshop" className="link-ink mt-2 inline-block text-sm">
              Go to the workshop
            </Link>
          ) : null}
          {n.kind === "reaction" || n.kind === "thanks" ? (
            <Link to="/scrapbook" className="link-ink mt-2 inline-block text-sm">
              Open the scrapbook
            </Link>
          ) : null}
        </div>
        <div className="relative w-16 shrink-0 sm:w-20">
          <Art name={kind.stamp} className="w-full rotate-3" />
          <Art
            name="st-postmark"
            className="absolute -bottom-3 -left-7 w-16 -rotate-12 opacity-60 mix-blend-multiply sm:w-20"
          />
        </div>
      </div>
    </li>
  );
}
