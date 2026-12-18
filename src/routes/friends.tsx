/** A persistent friends list and person-by-person correspondence, in Santa's paper style. */
import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { SignInNeeded } from "@/components/Account";
import { Shell } from "@/components/Shell";
import { PlayerPortrait } from "@/components/avatar/PlayerPortrait";
import { DEFAULT_LOOK } from "@/content/avatar";
import { FRIENDS_COPY as C, friendProblem } from "@/content/friends";
import { myGiftFriends, friendHistory, actOnFriendship } from "@/lib/friends.functions";
import type { FriendAction } from "@/lib/friends-rules";
import { useSession } from "@/lib/session";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/friends")({
  head: () => ({ meta: [...seo(C.title, C.lead).meta, { name: "robots", content: "noindex" }] }),
  component: () => (
    <Shell>
      <Friends />
    </Shell>
  ),
});
function Friends() {
  const { user, ready } = useSession();
  const query = useQuery({
    queryKey: ["gift-friends", user?.id],
    queryFn: () => myGiftFriends(),
    enabled: !!user,
    refetchInterval: 15_000,
  });
  const [picked, setPicked] = useState<string | null>(null);
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user)
    return (
      <SignInNeeded title={C.signIn} redirect="/friends">
        <p>{C.lead}</p>
      </SignInNeeded>
    );
  const threads = query.data?.ok ? query.data.threads : [];
  const selected = threads.find((t) => t.id === picked);
  return (
    <section>
      <h1 className="text-primary text-4xl font-black sm:text-5xl">{C.title}</h1>
      <p className="mt-4 max-w-3xl">{C.lead}</p>
      {query.isPending ? (
        <p role="status" className="mt-5">
          {C.loading}
        </p>
      ) : null}
      {query.error || (query.data && !query.data.ok) ? (
        <p role="alert" className="mt-5">
          {C.error}{" "}
          <button className="link-ink" onClick={() => void query.refetch()}>
            {C.retry}
          </button>
        </p>
      ) : null}
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="paper-sheet p-3 lg:sticky lg:top-4">
          <h2 className="font-display px-2 py-2 text-2xl font-bold">{C.title}</h2>
          <ul className="space-y-2">
            {threads.map((t) => (
              <li key={t.id}>
                <button
                  className="chip flex w-full items-center gap-3 text-left"
                  aria-pressed={t.id === picked}
                  onClick={() => setPicked(t.id)}
                >
                  <PlayerPortrait look={t.look ?? DEFAULT_LOOK} className="w-12 shrink-0" />
                  <span className="min-w-0">
                    <span className="font-display block break-words text-xl font-bold">
                      {t.nickname}
                    </span>
                    <span className="text-xs">
                      {t.blocked
                        ? C.blocked
                        : t.status === "pending"
                          ? t.canAccept
                            ? C.incoming
                            : C.waiting
                          : `${t.unread} ${C.unread}`}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {!query.isPending && !query.error && query.data?.ok && !threads.length ? (
            <p className="p-3 text-sm">{C.noFriends}</p>
          ) : null}
        </aside>
        {selected ? (
          <Conversation key={selected.id} thread={selected} userId={user.id} />
        ) : (
          <p className="scallop p-6 font-hand text-2xl">{C.select}</p>
        )}
      </div>
    </section>
  );
}
type Thread = Extract<Awaited<ReturnType<typeof myGiftFriends>>, { ok: true }>["threads"][number];
function Conversation({ thread: t, userId }: { thread: Thread; userId: string }) {
  const cache = useQueryClient();
  const [body, setBody] = useState("");
  const [report, setReport] = useState("");
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const lock = useRef(false);
  const messageId = useRef(crypto.randomUUID());
  const history = useInfiniteQuery({
    queryKey: ["gift-history", userId, t.id],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      friendHistory({ data: { threadId: t.id, ...(pageParam ? { before: pageParam } : {}) } }),
    getNextPageParam: (last) =>
      last.ok && last.messages.length === 100 ? last.messages[0]?.id : undefined,
    enabled: t.status === "accepted" && !t.blocked,
    refetchInterval: 10_000,
  });
  const act = async (data: FriendAction) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setStatus("");
    try {
      const result = await actOnFriendship({ data });
      if (!result.ok) {
        setStatus(friendProblem(result.code));
        return;
      }
      if (data.action === "send") {
        setBody("");
        messageId.current = crypto.randomUUID();
      }
      if (data.action === "report") {
        setReport("");
        setStatus(C.reported);
      }
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["gift-friends", userId] }),
        cache.invalidateQueries({ queryKey: ["friend-activity", userId] }),
        cache.invalidateQueries({ queryKey: ["gift-history", userId, t.id] }),
      ]);
    } catch {
      setStatus(C.error);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const messages = [...(history.data?.pages ?? [])]
    .reverse()
    .flatMap((p) => (p.ok ? p.messages : []));
  return (
    <section className="paper-sheet min-w-0 p-5">
      <div className="flex items-center gap-4">
        <PlayerPortrait look={t.look ?? DEFAULT_LOOK} className="w-20 shrink-0" />
        <div>
          <h2 className="font-display break-words text-3xl font-black">{t.nickname}</h2>
          <p className="type-label mt-2">{C.fromGift}</p>
        </div>
      </div>
      {t.blocked ? (
        <p role="status" className="mt-5">
          {C.blocked}
        </p>
      ) : t.status === "pending" ? (
        <div className="scallop mt-5 p-4">
          <p>{t.canAccept ? C.incoming : C.waiting}</p>
          {t.canAccept ? (
            <>
              <p className="mt-3 text-sm">{C.consent}</p>
              <button
                className="btn btn-green mt-4"
                disabled={busy}
                onClick={() => void act({ action: "accept", threadId: t.id })}
              >
                {C.accept}
              </button>
            </>
          ) : null}
        </div>
      ) : (
        <>
          {history.isPending ? (
            <p role="status" className="mt-4">
              {C.loading}
            </p>
          ) : null}
          {history.error || history.data?.pages.some((p) => !p.ok) ? (
            <p role="alert" className="mt-4">
              {C.error}{" "}
              <button className="link-ink" onClick={() => void history.refetch()}>
                {C.retry}
              </button>
            </p>
          ) : null}
          {history.hasNextPage ? (
            <button
              className="link-ink mt-4"
              disabled={history.isFetchingNextPage}
              onClick={() => void history.fetchNextPage()}
            >
              {C.history}
            </button>
          ) : null}
          <ol className="mt-5 space-y-4" aria-label={C.title}>
            {messages.map((m) => (
              <li key={m.id} className={`scallop max-w-full p-4 ${m.mine ? "ml-5" : "mr-5"}`}>
                <p className="type-label text-orange">
                  {m.mine ? C.you : t.nickname} · {new Date(m.at).toLocaleString()}
                </p>
                <p className="font-hand mt-2 whitespace-pre-wrap break-words text-xl">{m.body}</p>
              </li>
            ))}
          </ol>
          {!history.isPending && !messages.length && !history.error ? (
            <p className="font-hand mt-5 text-2xl">{C.empty}</p>
          ) : null}
          {t.unread ? (
            <button
              className="link-ink mt-4 text-sm"
              disabled={busy}
              onClick={() => void act({ action: "read", threadId: t.id })}
            >
              {C.read}
            </button>
          ) : null}
          <form
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (body.trim())
                void act({ action: "send", threadId: t.id, messageId: messageId.current, body });
            }}
          >
            <label htmlFor="friend-message" className="type-label">
              {C.message}
            </label>
            <textarea
              id="friend-message"
              value={body}
              onChange={(e) => {
                // An edited draft is a new intent; unchanged retries keep their original id.
                if (e.target.value !== body) messageId.current = crypto.randomUUID();
                setBody(e.target.value);
              }}
              maxLength={1000}
              rows={4}
              disabled={busy}
              className="field font-hand mt-2 w-full text-xl"
            />
            <p className="mt-2 text-xs">{C.privacy}</p>
            <button className="btn btn-red mt-4" disabled={busy || !body.trim()}>
              {C.send}
            </button>
          </form>
        </>
      )}
      <p role="status" className="mt-4 text-sm">
        {status}
      </p>
      {!t.blocked ? (
        <div className="border-ink/25 mt-6 space-y-3 border-t border-dashed pt-4">
          <button className="link-ink text-sm" disabled={busy} onClick={() => setBlock(true)}>
            {C.block}
          </button>
          {block ? (
            <div>
              <p className="text-sm">{C.blockNote}</p>
              <button
                className="btn btn-paper btn-sm mt-2"
                disabled={busy}
                onClick={() => void act({ action: "block", threadId: t.id })}
              >
                {C.confirmBlock}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <details className="mt-5">
        <summary className="link-ink cursor-pointer text-sm">{C.report}</summary>
        <label htmlFor="friend-report" className="type-label mt-3 block">
          {C.reportLabel}
        </label>
        <textarea
          id="friend-report"
          maxLength={500}
          rows={2}
          className="field mt-2"
          value={report}
          onChange={(e) => setReport(e.target.value)}
        />
        <button
          className="btn btn-paper btn-sm mt-3"
          disabled={busy || !report.trim()}
          onClick={() => void act({ action: "report", threadId: t.id, body: report })}
        >
          {C.report}
        </button>
      </details>
    </section>
  );
}
