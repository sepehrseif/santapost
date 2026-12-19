/** Real delivery reuses the approved wrapping table; the assignment is checked again on send. */
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { SignInNeeded } from "@/components/Account";
import { Shell } from "@/components/Shell";
import { WrappingTable } from "@/components/design/WrappingTable";
import { GIFT_EMAIL } from "@/content/email";
import { MARKET_STAMPS } from "@/content/market";
import { POSTAGE } from "@/content/christmas";
import { myWallet } from "@/lib/market.functions";
import { JOURNEY as J } from "@/content/journey";
import type { GiftMood } from "@/lib/gift-concepts";
import { ONLINE_COPY as C, onlineProblem, giftIdeaProblem } from "@/content/online";
import { DEFAULT_WRAP, type WrapLook } from "@/content/wrapping";
import { actions, refreshAccountCollection, useGame } from "@/game/store";
import { suggestAccountGift } from "@/lib/gift-writer.functions";
import { retryGiftEmail, sendAccountGift } from "@/lib/gifts.functions";
import { useSession } from "@/lib/session";
import { seo } from "@/lib/seo";
import { assignmentsQuery } from "@/services/online";
export const Route = createFileRoute("/send")({
  validateSearch: (input) => ({ assignment: z.uuid().catch("").parse(input["assignment"]) }),
  head: () => ({
    meta: [...seo(C.prepare, C.deskLead).meta, { name: "robots", content: "noindex" }],
  }),
  component: () => (
    <Shell>
      <Send />
    </Shell>
  ),
});
function Send() {
  const { user, ready } = useSession();
  const { assignment } = Route.useSearch();
  const game = useGame();
  const [receipt, setReceipt] = useState<{ giftId: string; email: string } | null>(null);
  const [retryingMail, setRetryingMail] = useState(false);
  const wallet = useQuery({
    queryKey: ["wallet", user?.id],
    queryFn: () => myWallet(),
    enabled: !!user,
  });
  const [delivered, setDelivered] = useState(false);
  const cache = useQueryClient();
  const query = useQuery({ ...assignmentsQuery(user?.id ?? ""), enabled: !!user && !delivered });
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user)
    return (
      <SignInNeeded title={C.prepare} redirect={`/send?assignment=${assignment}`}>
        <p>{C.deskLead}</p>
      </SignInNeeded>
    );
  if (query.error) return <p role="alert">{query.error.message}</p>;
  if (query.isPending) return <p role="status">{C.loading}</p>;
  const recipient = query.data?.find((r) => r.id === assignment);
  if (!recipient)
    return (
      <section className="paper-sheet mx-auto max-w-2xl p-6">
        <h1 className="font-display text-primary text-3xl font-bold">{C.aiTitle}</h1>
        <p role="alert" className="mt-3">
          {C.aiAssignment}
        </p>
        <Link to="/workshop" className="btn btn-red mt-4">
          {J.saveName}
        </Link>
      </section>
    );
  const send = async (parcel: WrapLook) => {
    const result = await sendAccountGift({
      data: { assignmentId: assignment, parcel, approved: true },
    });
    if (!result.ok) throw new Error(onlineProblem(result.code));
    setReceipt({ giftId: result.giftId, email: result.email });
    setDelivered(true);
    actions.saveParcelDraft(assignment, null);
    try {
      await refreshAccountCollection();
    } catch {
      /* the persisted receipt remains valid; the collection can refresh later */
    }
    void cache.invalidateQueries({ queryKey: ["notifications", user.id] });
    void cache.invalidateQueries({ queryKey: ["assignments", user.id] });
    return result.gift;
  };
  const suggest = async (mood: GiftMood) => {
    const result = await suggestAccountGift({ data: { assignmentId: assignment, mood } }).catch(
      () => {
        throw new Error(C.aiUnavailable);
      },
    );
    if (!result.ok) throw new Error(giftIdeaProblem(result.code));
    return result.ideas;
  };
  const retryMail = async () => {
    if (!receipt || retryingMail) return;
    setRetryingMail(true);
    try {
      const result = await retryGiftEmail({ data: { giftId: receipt.giftId } });
      setReceipt({ ...receipt, email: result.ok ? result.email : "failed" });
    } catch {
      setReceipt({ ...receipt, email: "failed" });
    } finally {
      setRetryingMail(false);
    }
  };
  const owned = wallet.data?.ok ? wallet.data.owned : [];
  const receiptNote = receipt ? (
    <div className="mt-4">
      <p role="status">
        {GIFT_EMAIL.statuses[receipt.email as keyof typeof GIFT_EMAIL.statuses] ??
          GIFT_EMAIL.statuses.pending}
      </p>
      {receipt.email === "failed" ? (
        <button
          className="btn btn-paper mt-4"
          disabled={retryingMail}
          onClick={() => void retryMail()}
        >
          {GIFT_EMAIL.retry}
        </button>
      ) : null}
    </div>
  ) : null;
  return (
    <>
      {!delivered ? (
        <section className="paper-sheet mx-auto max-w-4xl p-5">
          <p className="type-label text-orange">{J.progress}</p>
          <h1 className="mt-3 text-primary text-3xl font-black">
            {J.for} {recipient.nickname}
          </h1>
          <h2 className="type-label mt-4">{J.interests}</h2>
          <p className="font-hand mt-2 text-2xl">{recipient.hints.join(" · ") || J.noInterests}</p>
          <p className="mt-3 text-sm">{J.noSend}</p>
        </section>
      ) : null}
      <WrappingTable
        receiptNote={receiptNote}
        availablePostage={[...POSTAGE, ...MARKET_STAMPS.filter((s) => owned.includes(s.id))]}
        key={assignment}
        recipient={recipient.nickname}
        initial={game.parcelDrafts?.[assignment] ?? { ...DEFAULT_WRAP, message: "" }}
        onDraftChange={(look) => actions.saveParcelDraft(assignment, look)}
        onSend={send}
        onSuggest={suggest}
      />
      <Link to="/workshop" className="link-ink">
        {J.saveName}
      </Link>
    </>
  );
}
