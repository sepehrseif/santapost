/** Account-only folders, with deliberate read actions and real sent/received gift status. */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { GIFT_EMAIL } from "@/content/email";
import { FRIENDS_COPY } from "@/content/friends";
import { friendActivity } from "@/lib/friends.functions";
import { myGiftReceipts, retryGiftEmail } from "@/lib/gifts.functions";
import { Art } from "@/components/Art";
import { JOURNEY as C } from "@/content/journey";
import { NOTICE_KINDS } from "@/content/club";
import { ONLINE_COPY, onlineProblem } from "@/content/online";
import { useSession } from "@/lib/session";
import { useGame } from "@/game/store";
import { matchesRead, noticeFolder, type MailFolder, type ReadFilter } from "@/lib/mailbox-rules";
import { readAccountNotice } from "@/lib/notifications.functions";
import { notificationsQuery } from "@/services/account";
const folders: MailFolder[] = ["gifts", "invitations", "updates", "sent"];
const filters: ReadFilter[] = ["all", "unread", "read"];
const stamp = "st-collector";
export function AccountPost() {
  const { user } = useSession();
  const game = useGame();
  const cache = useQueryClient();
  const post = useQuery({ ...notificationsQuery(user?.id ?? ""), enabled: !!user });
  const activity = useQuery({
    queryKey: ["friend-activity", user?.id],
    queryFn: () => friendActivity(),
    enabled: !!user,
  });
  const receipts = useQuery({
    queryKey: ["gift-receipts", user?.id],
    queryFn: () => myGiftReceipts(),
    enabled: !!user,
  });
  const [folder, setFolder] = useState<MailFolder>("gifts");
  const [filter, setFilter] = useState<ReadFilter>("all");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  if (!user) return null;
  const gifts = game.gifts.filter(
    (g) =>
      !g.simulated &&
      (g.source === "club" || (g.source === "welcome" && folder === "gifts")) &&
      g.direction === (folder === "sent" ? "out" : "in"),
  );
  const shownGifts = gifts.filter((g) =>
    matchesRead(folder === "sent" ? !!g.reactions.length || !!g.thankYou : !!g.openedAt, filter),
  );
  const letters = (post.data ?? []).filter(
    (n) => noticeFolder(n.type) === folder && matchesRead(!!n.read_at, filter),
  );
  const retryMail = async (giftId: string) => {
    if (busy) return;
    setBusy(true);
    setProblem("");
    try {
      await retryGiftEmail({ data: { giftId } });
      await cache.invalidateQueries({ queryKey: ["gift-receipts", user.id] });
    } catch {
      setProblem(ONLINE_COPY.error);
    } finally {
      setBusy(false);
    }
  };
  const mark = async (noticeId: string) => {
    if (busy) return;
    setBusy(true);
    setProblem("");
    try {
      const result = await readAccountNotice({ data: { noticeId } });
      if (!result.ok) setProblem(onlineProblem(result.code));
      else await cache.invalidateQueries({ queryKey: ["notifications", user.id] });
    } catch {
      setProblem(ONLINE_COPY.error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="mx-auto max-w-5xl">
      <div className="flex items-center gap-5">
        <Art name="obj-mailbox-full" className="hidden h-28 w-28 object-contain sm:block" />
        <div>
          <p className="type-label text-orange">{C.accountOnly}</p>
          <h1 className="text-primary text-4xl font-black sm:text-6xl">{C.yourPost}</h1>
          <p className="mt-3 max-w-2xl">{C.postLead}</p>
        </div>
      </div>
      <nav aria-label={C.yourPost} className="mt-7 flex flex-wrap gap-2">
        {folders.map((id, i) => (
          <button
            key={id}
            className="chip"
            aria-pressed={folder === id}
            onClick={() => {
              setFolder(id);
              setFilter("all");
            }}
          >
            {C.tabs[i]}
          </button>
        ))}
      </nav>
      {folder !== "sent" ? (
        <div className="mt-4 flex flex-wrap gap-3">
          {filters.map((id, i) => (
            <button
              key={id}
              className="link-ink text-sm"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {C.filters[i]}
            </button>
          ))}
        </div>
      ) : null}
      {post.isPending ? (
        <p role="status" className="mt-5">
          {C.loading}
        </p>
      ) : null}
      {post.error ? (
        <p role="alert" className="mt-5">
          {ONLINE_COPY.error}{" "}
          <button className="link-ink" onClick={() => void post.refetch()}>
            {C.retry}
          </button>
        </p>
      ) : null}
      {problem ? (
        <p role="alert" className="mt-5">
          {problem}
        </p>
      ) : null}
      {folder === "invitations" && activity.data?.ok && activity.data.invitations > 0 ? (
        <Link to="/friends" className="btn btn-green mt-5">
          {FRIENDS_COPY.open} · {activity.data.invitations}
        </Link>
      ) : null}
      <ul className="mt-6 grid gap-5 md:grid-cols-2">
        {folder === "gifts" || folder === "sent"
          ? shownGifts.map((g) => (
              <li key={g.id} className="paper-sheet overflow-hidden">
                <div className="airmail h-2" />
                <div className="p-5">
                  <p className="type-label text-orange">
                    {folder === "sent" ? C.sent : C.received} ·{" "}
                    {new Date(g.createdAt).toLocaleString()}
                  </p>
                  <div className="mt-3 flex items-start gap-4">
                    <Art
                      name={g.openedAt ? g.ornament : "gifts"}
                      className="h-20 w-20 shrink-0 object-contain"
                    />
                    <div className="min-w-0">
                      <h2 className="font-display text-2xl font-bold">
                        {folder === "gifts" && !g.openedAt ? C.giftTitle : g.title}
                      </h2>
                      <p className="mt-2 text-sm">
                        {folder === "sent" ? C.to : C.from}:{" "}
                        {folder === "sent" ? g.toName : g.fromName}
                      </p>
                      <p className="type-label mt-2">
                        {folder === "sent"
                          ? g.recipientOpenedAt
                            ? C.opened
                            : C.awaiting
                          : g.openedAt
                            ? C.read
                            : C.unread}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={folder === "gifts" && !g.openedAt ? "/tree" : "/scrapbook"}
                    className="btn btn-paper btn-sm mt-4"
                  >
                    {folder === "gifts" && !g.openedAt ? C.openGift : C.viewGift}
                  </Link>
                  {folder === "sent" && receipts.data?.ok ? (
                    <div className="mt-3 text-sm">
                      <p>
                        {GIFT_EMAIL.statuses[
                          (receipts.data.receipts.find((r) => r.giftId === g.id)?.email ??
                            "not_requested") as keyof typeof GIFT_EMAIL.statuses
                        ] ?? GIFT_EMAIL.statuses.pending}
                      </p>
                      {["failed", "disabled"].includes(
                        receipts.data.receipts.find((r) => r.giftId === g.id)?.email ?? "",
                      ) ? (
                        <button
                          className="link-ink mt-2"
                          disabled={busy}
                          onClick={() => void retryMail(g.id)}
                        >
                          {GIFT_EMAIL.retry}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </li>
            ))
          : letters.map((n) => (
              <li key={n.id} className="paper-sheet overflow-hidden">
                <div className="airmail h-2" />
                <div className="flex items-start gap-4 p-5">
                  <div className="min-w-0 flex-1">
                    <p className="type-label text-orange">
                      {n.read_at ? C.read : C.unread} · {new Date(n.created_at).toLocaleString()}
                    </p>
                    <p className="type-label mt-2">
                      {folder === "invitations" ? C.invitation : C.system}
                    </p>
                    <h2 className="font-hand mt-2 text-2xl">{n.title}</h2>
                    {n.message ? <p className="mt-2 text-sm">{n.message}</p> : null}
                    {n.related_entity_id && folder === "invitations" ? (
                      <Link
                        to="/invite/$token"
                        params={{ token: n.related_entity_id }}
                        className="link-ink mt-3 block"
                      >
                        {C.openInvite}
                      </Link>
                    ) : null}
                    {n.related_entity_id &&
                    ["member_joined", "club_updated", "invitation_accepted"].includes(n.type) ? (
                      <Link
                        to="/clubs/$clubId"
                        params={{ clubId: n.related_entity_id }}
                        className="link-ink mt-3 block"
                      >
                        {C.visitClub}
                      </Link>
                    ) : null}
                    {n.type.startsWith("gift_") ? (
                      <Link to="/scrapbook" className="link-ink mt-3 block">
                        {C.giftUpdate}
                      </Link>
                    ) : null}
                    {!n.read_at ? (
                      <button
                        className="btn btn-paper btn-sm mt-4"
                        disabled={busy}
                        onClick={() => void mark(n.id)}
                      >
                        {C.markRead}
                      </button>
                    ) : null}
                  </div>
                  <Art name={NOTICE_KINDS[n.type]?.stamp ?? stamp} className="w-14 shrink-0" />
                </div>
              </li>
            ))}
      </ul>
      {!post.isPending &&
      !post.error &&
      (folder === "gifts" || folder === "sent" ? !shownGifts.length : !letters.length) ? (
        <p className="paper-sheet mt-6 p-6 font-hand text-2xl">{C.empty}</p>
      ) : null}
    </section>
  );
}
