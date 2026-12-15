/** Real delivery reuses the approved wrapping table; the assignment is checked again on send. */
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { SignInNeeded } from "@/components/Account";
import { Shell } from "@/components/Shell";
import { WrappingTable } from "@/components/design/WrappingTable";
import { ONLINE_COPY as C, onlineProblem } from "@/content/online";
import { DEFAULT_WRAP, type WrapLook } from "@/content/wrapping";
import { actions, refreshAccountCollection, useGame } from "@/game/store";
import { suggestAccountGift } from "@/lib/gift-writer.functions";
import { sendAccountGift } from "@/lib/gifts.functions";
import { useSession } from "@/lib/session";
import { seo } from "@/lib/seo";
import { assignmentsQuery } from "@/services/online";
export const Route = createFileRoute("/send")({ validateSearch: (input) => ({ assignment: z.uuid().catch("").parse(input["assignment"]) }), head: () => ({ meta: [...seo(C.prepare, C.deskLead).meta, { name: "robots", content: "noindex" }] }), component: () => <Shell><Send /></Shell> });
function Send() {
  const { user, ready } = useSession();
  const { assignment } = Route.useSearch();
  const game = useGame();
  const [delivered, setDelivered] = useState(false);
  const cache = useQueryClient();
  const query = useQuery({ ...assignmentsQuery(user?.id ?? ""), enabled: !!user && !delivered });
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user) return <SignInNeeded title={C.prepare} redirect={`/send?assignment=${assignment}`}><p>{C.deskLead}</p></SignInNeeded>;
  if (query.error) return <p role="alert">{query.error.message}</p>;
  if (query.isPending) return <p role="status">{C.loading}</p>;
  const recipient = query.data?.find((r) => r.id === assignment);
  if (!recipient) return <p role="alert">{C.unavailable}</p>;
  const send = async (parcel: WrapLook) => {
    const result = await sendAccountGift({ data: { assignmentId: assignment, parcel, approved: true } });
    if (!result.ok) throw new Error(onlineProblem(result.code));
    setDelivered(true);
    actions.saveParcelDraft(assignment, null);
    try { await refreshAccountCollection(); } catch { /* the persisted receipt remains valid; the collection can refresh later */ }
    void cache.invalidateQueries({ queryKey: ["notifications", user.id] });
    void cache.invalidateQueries({ queryKey: ["assignments", user.id] });
    return result.gift;
  };
  const suggest = async () => {
    const result = await suggestAccountGift({ data: { assignmentId: assignment } });
    if (!result.ok) throw new Error(C.aiUnavailable);
    return result.ideas.map((idea) => idea.message);
  };
  return <WrappingTable key={assignment} recipient={recipient.nickname} initial={game.parcelDrafts?.[assignment] ?? { ...DEFAULT_WRAP, message: "" }} onDraftChange={(look) => actions.saveParcelDraft(assignment, look)} onSend={send} onSuggest={suggest} />;
}
