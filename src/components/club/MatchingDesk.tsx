/** The organizer starts a real round; each member sees only their own recipient. */
import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ONLINE_COPY as C, onlineProblem } from "@/content/online";
import { startClubMatching } from "@/lib/matching.functions";
import { useSession } from "@/lib/session";
import { assignmentsQuery } from "@/services/online";
import { play } from "@/lib/sound";
export function MatchingDesk({ clubId, organizer, status }: { clubId: string; organizer: boolean; status: string }) {
  const { user } = useSession();
  const query = useQuery({ ...assignmentsQuery(user?.id ?? ""), enabled: !!user });
  const cache = useQueryClient();
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const lock = useRef(false);
  const mine = query.data?.find((a) => a.clubId === clubId);
  const match = async () => {
    if (!approved || lock.current) return;
    lock.current = true; setBusy(true); setProblem("");
    try {
      const result = await startClubMatching({ data: { clubId } });
      if (!result.ok) { setProblem(onlineProblem(result.code)); return; }
      play("stamp");
      await Promise.all([cache.invalidateQueries({ queryKey: ["club", clubId] }), cache.invalidateQueries({ queryKey: ["assignments", user?.id] })]);
    } catch { setProblem(C.error); } finally { lock.current = false; setBusy(false); }
  };
  return <section className="paper-sheet mt-6 p-5">
    {mine ? <><p className="type-label text-orange">{C.yourRecipient}</p><p className="font-hand mt-2 text-3xl">{mine.nickname}</p><p className="mt-2 text-sm">{mine.hints.join(" · ")}</p><Link to="/send" search={{ assignment: mine.id }} className="btn btn-green btn-sm mt-4">{C.prepare}</Link></> : status === "matched" || status === "completed" ? <p>{C.matchReady}</p> : null}
    {organizer && (status === "open" || status === "closed") ? <><label className="flex items-start gap-3"><input type="checkbox" checked={approved} disabled={busy} onChange={(e) => setApproved(e.target.checked)} className="mt-1" /><span>{C.matchConfirm}</span></label><button className="btn btn-red btn-sm mt-4" disabled={!approved || busy} aria-busy={busy} onClick={() => void match()}>{busy ? C.matching : C.clubMatch}</button></> : null}
    {problem || query.error ? <p role="alert" className="mt-3 text-primary">{problem || query.error?.message}</p> : null}
  </section>;
}
