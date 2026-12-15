/** Shows the current worldwide exchange state. */
import { createFileRoute, Link } from "@tanstack/react-router";
import { ONLINE_COPY } from "@/content/online";
import { Art } from "@/components/Art";
import { NeedsPlayer, Shell } from "@/components/Shell";
import { DEMO_RECIPIENTS } from "@/content/samples";
import { actions, useGame } from "@/game/store";
import { play } from "@/lib/sound";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/exchange")({
  head: () => seo("Worldwide Secret Santa", "Join the worldwide gift exchange alone: draw a recipient, send a surprise and receive one from someone else."),
  component: () => <Shell><NeedsPlayer><Exchange /></NeedsPlayer></Shell>,
});

const FLOW = ["Join the worldwide exchange", "Draw one real recipient, in secret", "Create, wrap and send a gift", "A different person sends one to you", "Unwrap it and hang its ornament"];

function Exchange() {
  const g = useGame();
  const waiting = g.exchange === "waiting";
  return (
    <div className="grid gap-10 md:grid-cols-[1fr_20rem]">
      <div>
        <Link to="/surprises" className="btn btn-green mb-6">{ONLINE_COPY.yourRecipient}</Link>
        <p className="type-label text-orange">No friends required</p>
        <h1 className="text-4xl leading-none font-black sm:text-6xl">Worldwide Secret Santa</h1>
        <p className="mt-3 max-w-xl">Join alone and the elves pair you with someone, somewhere. Nobody draws themselves, everybody gives one gift and receives one, and pairs never simply swap when three or more people play.</p>
        <ol className="mt-6 space-y-2">
          {FLOW.map((f, i) => (
            <li key={f} className="flex items-baseline gap-3"><span className="font-display text-primary text-3xl font-black">{i + 1}</span><span className="text-lg">{f}</span></li>
          ))}
        </ol>

        {waiting ? (
          <div className="paper-sheet mt-8 -rotate-1 p-6 text-center" role="status">
            <Art name="scene-parade" alt="Four little characters carrying one enormous present" className="mx-auto w-full max-w-sm" />
            <h2 className="mt-3 text-3xl font-black">The elves are looking for your perfect match.</h2>
            <p className="font-hand text-2xl">Good things take a little Christmas magic.</p>
            <p className="mx-auto mt-3 max-w-md text-sm">You are on the list on this device. Real matching between players starts when the club’s online post office opens, and no one is ever invented to fill the gap.</p>
            <button type="button" className="link-ink mt-4 text-sm" onClick={() => actions.setExchange("idle")}>Leave the waiting list</button>
          </div>
        ) : (
          <button type="button" className="btn btn-red mt-8 text-xl" onClick={() => { actions.setExchange("waiting"); play("bell"); }}>Join the worldwide exchange</button>
        )}
      </div>

      <aside className="scallop self-start p-5">
        <Art name="obj-globe" className="mx-auto w-28" />
        <h2 className="mt-2 text-2xl font-black">Cannot wait?</h2>
        <p className="mt-1 text-sm">Practise the whole loop now with a sample recipient. Everything about it is clearly marked as a demo.</p>
        <Link to="/workshop" className="btn btn-green btn-sm mt-4" onClick={() => { if (!g.assignment) actions.setAssignment(DEMO_RECIPIENTS[g.counter % DEMO_RECIPIENTS.length] ?? null); }}>Send a practice gift</Link>
      </aside>
    </div>
  );
}
