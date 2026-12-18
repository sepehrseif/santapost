/** The approved album connected to real earned events and the account's saved hinged stamps. */
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SignInNeeded } from "@/components/Account";
import { Shell } from "@/components/Shell";
import { Album } from "@/components/design/Album";
import { PostageCollection } from "@/components/PostageCollection";
import { JOURNEY as J } from "@/content/journey";
import { ONLINE_COPY as C, onlineProblem } from "@/content/online";
import { actions, useGame } from "@/game/store";
import { earnedAlbum } from "@/lib/album.functions";
import { useSession } from "@/lib/session";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/collection")({
  head: () => ({
    meta: [...seo(J.stampTitle, J.stampLead).meta, { name: "robots", content: "noindex" }],
  }),
  component: () => (
    <Shell>
      <Collection />
    </Shell>
  ),
});
function Collection() {
  const { user, ready } = useSession();
  const game = useGame();
  const query = useQuery({
    queryKey: ["earned-album", user?.id],
    queryFn: () => earnedAlbum(),
    enabled: !!user,
    refetchInterval: 30_000,
  });
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user)
    return (
      <SignInNeeded title="Your stamp album is waiting" redirect="/collection">
        <p>{J.stampLead}</p>
      </SignInNeeded>
    );
  return (
    <>
      <section className="paper-sheet mb-6 p-5">
        <h1 className="text-primary text-4xl font-black">{J.stampTitle}</h1>
        <p className="mt-3">{J.stampLead}</p>
      </section>
      <PostageCollection />
      {query.error || (query.data && !query.data.ok) ? (
        <p role="alert">
          {query.data && !query.data.ok ? onlineProblem(query.data.code) : C.error}
          <button className="link-ink ml-3" onClick={() => void query.refetch()}>
            {C.retry}
          </button>
        </p>
      ) : !query.data?.ok ? (
        <p role="status">{C.loading}</p>
      ) : (
        <Album
          embedded
          key={user.id}
          earned={query.data.earned}
          seen={game.albumSeen ?? []}
          onHinge={(id) => {
            if (query.data?.ok && query.data.earned[id]) actions.hingeAlbumStamp(id);
          }}
        />
      )}
    </>
  );
}
