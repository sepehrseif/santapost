/** Displays achievement stamps earned by the player. */
import { createFileRoute, Link } from "@tanstack/react-router";
import { Art } from "@/components/Art";
import { NeedsPlayer, Shell } from "@/components/Shell";
import { ACHIEVEMENTS, CHALLENGES } from "@/content/christmas";
import { actions, useGame } from "@/game/store";
import { play } from "@/lib/sound";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/stamps")({
  head: () => seo("Collectible Stamps", "Collect illustrated North Pole postage stamps for kindness and creativity. No streaks, no penalties."),
  component: () => <Shell><NeedsPlayer><Stamps /></NeedsPlayer></Shell>,
});

function Stamps() {
  const g = useGame();
  const today = new Date();
  const day = today.toISOString().slice(0, 10);
  const challenge = CHALLENGES[(today.getDate() + today.getMonth()) % CHALLENGES.length];
  const done = !!g.challenges[day];
  return (
    <div>
      <p className="type-label text-orange">Stamp album</p>
      <h1 className="text-4xl leading-none font-black sm:text-6xl">Collectible stamps</h1>
      <p className="mt-3 max-w-xl">Earned for small kind and creative things. There are no streaks to keep and nothing is ever taken away.</p>

      <section className="scallop mt-6 flex max-w-2xl flex-wrap items-center gap-4 p-5 -rotate-1">
        <Art name="stella" className="w-20" />
        <div className="min-w-0 flex-1">
          <p className="type-label">Today’s optional challenge</p>
          <p className="font-display text-2xl font-bold">{challenge}</p>
        </div>
        {done ? <span className="font-hand text-primary text-3xl">Done. Lovely.</span> : (
          <div className="flex items-center gap-3">
            <Link to="/workshop" className="btn btn-red btn-sm">To the workshop</Link>
            <button type="button" className="link-ink text-sm" onClick={() => { actions.doChallenge(day); play("stamp"); }}>I did it</button>
          </div>
        )}
      </section>

      <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {ACHIEVEMENTS.map((a, i) => {
          const at = g.stamps[a.id];
          return (
            <li key={a.id} className="text-center" style={{ rotate: `${(i % 3) - 1}deg` }}>
              <div className={`mx-auto flex aspect-square w-full max-w-44 items-center justify-center ${at ? "" : "border-ink/40 border-2 border-dashed"}`}>
                <Art name={a.art} alt={at ? `${a.name} stamp, earned` : `${a.name} stamp, not yet earned`} className={`w-full ${at ? "" : "scale-90 opacity-20 grayscale"}`} />
              </div>
              <h2 className="mt-3 text-xl leading-tight font-black">{a.name}</h2>
              <p className="text-sm">{a.how}</p>
              {a.unlocks ? <p className="text-muted-foreground text-xs">Unlocks: {a.unlocks}</p> : null}
              <p className="type-label mt-1">{at ? `Earned ${new Date(at).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}` : "Not yet"}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
