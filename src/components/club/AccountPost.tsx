/** Displays notifications belonging to a signed-in account. */
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Art } from "@/components/Art";
import { NOTICE_KINDS } from "@/content/club";
import { useSession } from "@/lib/session";
import { markNotificationsRead, notificationsQuery } from "@/services/account";

/** Post for the signed-in player's account: invitations, new members and club news. Hidden for guests. */
export function AccountPost() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const userId = user?.id ?? "";
  const post = useQuery({ ...notificationsQuery(userId), enabled: !!user });
  const letters = post.data ?? [];
  const unread = letters.filter((n) => !n.read_at).length;
  // Letters that were new when the mailbox opened keep their "New" label for this visit.
  const [fresh, setFresh] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    if (!userId || !unread) return;
    setFresh((old) => new Set([...old, ...letters.filter((n) => !n.read_at).map((n) => n.id)]));
    const t = window.setTimeout(() => {
      void markNotificationsRead(userId).then(() => queryClient.invalidateQueries({ queryKey: ["notifications", userId] }));
    }, 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, unread]);

  if (!user || post.isPending) return null;
  return (
    <section className="mb-10" aria-label="Club post for your account">
      <h2 className="border-ink/25 mb-5 flex items-baseline justify-between gap-3 border-b border-dashed pb-1">
        <span className="font-display text-2xl font-black">Club post</span>
        <span className="type-label text-muted-foreground">for your account · {letters.length} {letters.length === 1 ? "letter" : "letters"}</span>
      </h2>
      {post.isError ? <p role="alert">The Post Bird could not reach your account post. <button type="button" className="link-ink" onClick={() => void post.refetch()}>Try again</button></p> : null}
      {!post.isError && letters.length === 0 ? <p className="font-hand text-2xl">Nothing from your clubs yet. Invitations and club news land here.</p> : null}
      <ul className="grid gap-5 md:grid-cols-2">
        {letters.map((n, i) => {
          const kind = NOTICE_KINDS[n.type] ?? { label: "Club post", stamp: "st-collector" };
          const isNew = fresh.has(n.id) || !n.read_at;
          return (
            <li key={n.id} className={`paper-sheet relative overflow-hidden ${i % 2 ? "rotate-[0.5deg]" : "-rotate-[0.5deg]"}`}>
              <div className="airmail h-2" aria-hidden="true" />
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 px-4 pt-3 pb-4">
                <div className="min-w-0">
                  <p className="type-label flex flex-wrap items-center gap-x-2 gap-y-1">
                    {isNew ? <span className="bg-primary text-primary-foreground px-1.5 py-0.5">New</span> : null}
                    <span className="text-orange">{kind.label}</span>
                    <span className="text-muted-foreground">· {new Date(n.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</span>
                  </p>
                  <p className="font-hand mt-1 text-2xl leading-tight">{n.title}</p>
                  {n.message ? <p className="mt-1 text-sm">{n.message}</p> : null}
                  {n.related_entity_id && n.type === "invitation_received" ? <Link to="/invite/$token" params={{ token: n.related_entity_id }} className="link-ink mt-2 inline-block text-sm">Open my letter</Link> : null}
                  {n.related_entity_id && ["gift_received", "gift_opened", "gift_reaction", "gift_thanks"].includes(n.type) ? <Link to="/tree" className="link-ink mt-2 inline-block text-sm">Open my tree</Link> : null}
                  {n.related_entity_id && n.type !== "invitation_received" && !["gift_received", "gift_opened", "gift_reaction", "gift_thanks"].includes(n.type) ? <Link to="/clubs/$clubId" params={{ clubId: n.related_entity_id }} className="link-ink mt-2 inline-block text-sm">Visit the club</Link> : null}
                </div>
                <Art name={kind.stamp} className="w-14 shrink-0 rotate-3" />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
