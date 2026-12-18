/** A signed-in starting point; the approved artwork remains the navigation language. */
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Shell } from "@/components/Shell";
import { Art } from "@/components/Art";
import { FestiveInk } from "@/components/design/FestiveInk";
import { JOURNEY as C } from "@/content/journey";
import { useGame } from "@/game/store";
import { useSession } from "@/lib/session";
import { assignmentsQuery } from "@/services/online";

export function StartHere() {
  const { user } = useSession();
  const game = useGame();
  const query = useQuery({ ...assignmentsQuery(user?.id ?? ""), enabled: !!user });
  const waiting = game.gifts.filter((g) => g.direction === "in" && !g.openedAt && !g.simulated);
  return (
    <Shell>
      <section className="mx-auto max-w-4xl">
        <FestiveInk kind="garland" className="mx-auto mb-5 w-full max-w-xl" />
        <h1 className="text-primary text-4xl font-black sm:text-6xl">{C.title}</h1>
        <p className="mt-4 max-w-2xl text-lg">{C.lead}</p>
        <ol className="mt-5 flex flex-wrap gap-3" aria-label={C.progress}>
          {C.steps.map((s, i) => (
            <li className="type-label border-ink/25 border-b border-dashed py-2" key={s}>
              {i + 1}. {s}
            </li>
          ))}
        </ol>
        <div className="mt-7 grid gap-6 sm:grid-cols-2">
          {[
            { to: "/surprises", title: C.worldwide, text: C.worldwideLead, art: "obj-globe" },
            { to: "/clubs", title: C.friends, text: C.friendsLead, art: "house" },
          ].map((p) => (
            <Link key={p.to} to={p.to} className="paper-sheet group p-6">
              <Art
                name={p.art}
                className="mb-4 h-24 w-24 object-contain transition-transform group-hover:-rotate-6"
              />
              <h2 className="text-primary text-2xl font-black">{p.title}</h2>
              <p className="mt-3">{p.text}</p>
            </Link>
          ))}
        </div>
        {waiting.length ? (
          <section className="scallop mt-7 p-5">
            <h2 className="text-2xl font-black">
              {C.pending} · {waiting.length}
            </h2>
            <Link to="/tree" className="btn btn-red mt-4">
              {C.open}
            </Link>
          </section>
        ) : null}
        <section className="paper-sheet mt-7 p-5">
          <h2 className="text-2xl font-black">{C.drafts}</h2>
          {query.isPending ? (
            <p role="status">{C.loading}</p>
          ) : query.error ? (
            <p role="alert">
              {C.error}{" "}
              <button className="link-ink" onClick={() => void query.refetch()}>
                {C.retry}
              </button>
            </p>
          ) : query.data?.length ? (
            <ul className="mt-3 space-y-3">
              {query.data.map((a) => (
                <li key={a.id}>
                  <Link to="/send" search={{ assignment: a.id }} className="link-ink">
                    {C.draft} {a.nickname}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3">{C.noDraft}</p>
          )}
        </section>
        <h2 className="mt-9 text-3xl font-black">{C.guide}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {C.corners.map((p) => (
            <Link to={p.to} key={p.to} className="flex items-start gap-4 p-3">
              <Art name={p.art} className="h-14 w-14 shrink-0 object-contain" />
              <div>
                <h3 className="font-display text-xl font-bold">{p.title}</h3>
                <p className="mt-1 text-sm">{p.text}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-sm">
          {C.practiceLead}{" "}
          <Link to="/recipients" className="link-ink">
            {C.practice}
          </Link>
        </p>
      </section>
    </Shell>
  );
}
