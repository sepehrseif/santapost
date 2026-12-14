/** Shows real clubs and the separately labelled practice mode. */
import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { gameToast as toast } from "@/components/GameToaster";
import { SignInNeeded } from "@/components/Account";
import { Art } from "@/components/Art";
import { PracticeClubs } from "@/components/club/PracticeClubs";
import { Says, Shell } from "@/components/Shell";
import { STATUS_LABELS, trouble } from "@/content/club";
import { useGame } from "@/game/store";
import { normaliseCode } from "@/lib/club-rules";
import { joinClub } from "@/lib/clubs.functions";
import { play } from "@/lib/sound";
import { seo } from "@/lib/seo";
import { useSession } from "@/lib/session";
import { useReady } from "@/lib/use-ready";
import { myClubsQuery } from "@/services/account";

export const Route = createFileRoute("/clubs")({
  validateSearch: (s: Record<string, unknown>): { code?: string } => {
    const code = typeof s["code"] === "string" ? normaliseCode(s["code"]) : "";
    return code ? { code } : {};
  },
  head: () => seo("Friends Clubs", "Start a private Secret Santa house for friends, family or coworkers, and invite each person with their own Christmas letter."),
  component: () => <Shell><Clubs /></Shell>,
});

function Clubs() {
  const { ready, user } = useSession();
  const search = Route.useSearch();
  const here = search.code ? `/clubs?code=${search.code}` : "/clubs";
  const hasGame = useGame().mode !== "none";
  const mounted = useReady();
  return (
    <div>
      <div className="grid items-end gap-6 md:grid-cols-[1fr_14rem]">
        <div>
          <p className="type-label text-orange">Private Secret Santa</p>
          <h1 className="text-4xl leading-none font-black sm:text-6xl">Friends clubs</h1>
          <p className="mt-3 max-w-xl">Every club is a little house. The organizer writes each friend a personal letter, everyone moves in, and names are drawn in secret.</p>
        </div>
        <Art name="house" className="anim-hop mx-auto w-36" />
      </div>

      <div className="mt-8">
        {!ready ? (
          <div className="min-h-40" role="status" aria-label="Loading" />
        ) : user ? (
          <RealClubs userId={user.id} code={search.code ?? ""} />
        ) : (
          <div className="grid items-start gap-6 md:grid-cols-2">
            <SignInNeeded title="Start a real club with friends" redirect={here}>
              <p>A real house works across everyone’s devices, so it needs to know who is who. Sign in to build one or to move into a friend’s.</p>
            </SignInNeeded>
            <JoinForm code={search.code ?? ""} signedIn={false} />
          </div>
        )}
      </div>

      {mounted && (hasGame || !user) ? (
        <section className="border-ink/25 mt-12 border-t border-dashed pt-7" aria-label="Practice houses">
          <h2 className="text-3xl font-black">Just practising?</h2>
          <p className="mt-1 mb-4 max-w-xl text-sm">Try a round with demo members. Nothing here is sent to anyone.</p>
          {hasGame ? <PracticeClubs /> : <p>Start the demo from the <Link to="/" className="link-ink">front page</Link> to build a practice house.</p>}
        </section>
      ) : null}
    </div>
  );
}

function JoinForm({ code: initial, signedIn }: { code: string; signedIn: boolean }) {
  const [code, setCode] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const join = useServerFn(joinClub);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const tidy = normaliseCode(code);
    if (!signedIn) return void navigate({ to: "/auth", search: { redirect: `/clubs?code=${tidy}` } });
    setBusy(true);
    setProblem(null);
    try {
      const result = await join({ data: { code: tidy } });
      if (!result.ok) return setProblem(trouble(result.code));
      play("bell");
      await queryClient.invalidateQueries({ queryKey: ["clubs"] });
      toast(result.already ? "You already live in this house." : "You’re officially on the nice list.");
      void navigate({ to: "/clubs/$clubId", params: { clubId: result.clubId } });
    } catch {
      setProblem(trouble("error"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="paper-sheet rotate-1 p-5" onSubmit={(e) => void submit(e)}>
      <h2 className="text-2xl font-black">Join with a club code</h2>
      <label htmlFor="code" className="type-label mt-3 block">Six letters and numbers</label>
      <input id="code" value={code} onChange={(e) => setCode(e.target.value)} maxLength={8} placeholder="ABC123" autoCapitalize="characters" autoComplete="off" className="field font-type mt-1 text-xl tracking-[0.300em] uppercase" />
      <button className="btn btn-paper mt-4" data-sfx="none" disabled={busy || normaliseCode(code).length !== 6}>{busy ? "Knocking..." : "Knock on the door"}</button>
      {!signedIn ? <p className="mt-3 text-sm">You will be asked to sign in first, then brought straight back here.</p> : null}
      {problem ? <p role="alert" className="bg-butter/60 border-primary mt-3 border-l-4 px-3 py-2 text-sm">{problem}</p> : null}
    </form>
  );
}

function RealClubs({ userId, code }: { userId: string; code: string }) {
  const clubs = useQuery(myClubsQuery(userId));
  return (
    <div>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <div className="paper-sheet -rotate-1 p-5">
          <h2 className="text-2xl font-black">Build a new house</h2>
          <p className="mt-2 text-sm">Name it, set the budget and the dates, then write each friend their own letter.</p>
          <Link to="/clubs/new" className="btn btn-red mt-4">Create a club</Link>
        </div>
        <JoinForm code={code} signedIn />
      </div>

      <h2 className="mt-10 text-3xl font-black">Your houses</h2>
      {clubs.isPending ? <div className="py-8 text-center" role="status"><Art name="reindeer" className="anim-jiggle mx-auto w-24" /><p className="font-hand mt-2 text-2xl">Sweeping the doorsteps...</p></div> : null}
      {clubs.isError ? <p role="alert" className="mt-3">{trouble("error")} <button type="button" className="link-ink" onClick={() => void clubs.refetch()}>Try again</button></p> : null}
      {clubs.data?.length === 0 ? <Says who="house" className="mt-4"><p>No houses yet. Build one, or knock on a friend’s door with their code.</p></Says> : null}
      <ul className="mt-5 space-y-5">
        {(clubs.data ?? []).map((c, i) => {
          const members = c.club_members.filter((m) => m.membership_status === "active").length;
          return (
            <li key={c.id}>
              <Link to="/clubs/$clubId" params={{ clubId: c.id }} className={`scallop group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-4 transition-transform hover:rotate-0 sm:p-5 ${i % 2 ? "rotate-[0.4deg]" : "-rotate-[0.4deg]"}`}>
                <Art name={c.emblem} className="h-14 w-14 object-contain transition-transform group-hover:-rotate-6 sm:h-16 sm:w-16" />
                <span className="min-w-0">
                  <span className="font-display block truncate text-2xl leading-tight font-black sm:text-3xl">{c.name}</span>
                  <span className="type-label mt-1 block">{c.organizer_id === userId ? "You organize" : "Member"} · {members} {members === 1 ? "person" : "people"} · {STATUS_LABELS[c.status] ?? c.status}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
