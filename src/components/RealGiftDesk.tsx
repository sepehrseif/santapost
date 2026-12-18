/** A real account's outgoing assignments sit alongside, never inside, the local practice workshop. */
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/session";
import { assignmentsQuery } from "@/services/online";
import { JOURNEY as J } from "@/content/journey";
import { useGame } from "@/game/store";
import { ONLINE_COPY as C } from "@/content/online";
export function RealGiftDesk() {
  const game = useGame();
  const { user } = useSession();
  const query = useQuery({ ...assignmentsQuery(user?.id ?? ""), enabled: !!user });
  if (!user) return null;
  return (
    <section className="scallop mb-8 p-5">
      <h2 className="text-3xl font-black">{J.saveName}</h2>
      <p className="mt-2">{J.deskLead}</p>
      {query.isPending ? <p role="status">{C.loading}</p> : null}
      {query.error ? (
        <p role="alert" className="mt-3">
          {query.error.message}{" "}
          <button className="link-ink" onClick={() => void query.refetch()}>
            {C.retry}
          </button>
        </p>
      ) : null}
      {query.data?.length === 0 ? <p className="mt-4">{J.noDraft}</p> : null}
      <div className="mt-4 flex flex-wrap gap-3">
        {query.data?.map((a) => (
          <Link
            key={a.id}
            to="/send"
            search={{ assignment: a.id }}
            className="btn btn-green btn-sm"
          >
            {game.parcelDrafts?.[a.id] ? J.draft : C.prepare}: {a.nickname}
          </Link>
        ))}
        <Link to="/surprises" className="btn btn-paper btn-sm">
          {J.recipient}
        </Link>
        <Link to="/clubs" className="btn btn-paper btn-sm">
          {J.friends}
        </Link>
      </div>
    </section>
  );
}
