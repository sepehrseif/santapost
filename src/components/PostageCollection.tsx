/** Owner-scoped reusable postage, separate from earned album rewards. */
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PostageArt } from "@/components/PostageArt";
import { MARKET_COPY as C, MARKET_STAMPS } from "@/content/market";
import { POSTAGE } from "@/content/christmas";
import { myWallet } from "@/lib/market.functions";
import { useSession } from "@/lib/session";

export function PostageCollection() {
  const { user } = useSession();
  const wallet = useQuery({
    queryKey: ["wallet", user?.id],
    queryFn: () => myWallet(),
    enabled: !!user,
    refetchInterval: 30_000,
  });
  if (!user) return null;
  const pocket = wallet.data?.ok ? wallet.data : null;
  const bought = MARKET_STAMPS.filter((stamp) => pocket?.owned.includes(stamp.id));
  return (
    <section className="paper-sheet mb-8 p-5 sm:p-7" aria-label={C.yourPostage}>
      <h2 className="text-primary text-3xl font-black">{C.yourPostage}</h2>
      <p className="mt-3 max-w-2xl">{C.yourPostageLead}</p>
      {wallet.isPending ? (
        <p role="status" className="mt-3">
          {C.loading}
        </p>
      ) : !pocket ? (
        <p role="alert" className="mt-3">
          {C.error}{" "}
          <button className="link-ink" onClick={() => void wallet.refetch()}>
            {C.retry}
          </button>
        </p>
      ) : !bought.length ? (
        <p className="mt-3 text-sm">{C.boughtEmpty}</p>
      ) : null}
      <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {[...POSTAGE, ...bought].map((stamp) => (
          <li key={stamp.id} className="flex flex-col items-center text-center">
            <div className="flex min-h-40 items-center">
              <PostageArt name={stamp.id} className="mx-auto w-28 object-contain" />
            </div>
            <h3 className="font-display mt-3 text-xl font-bold">{stamp.label}</h3>
            <p className="type-label mt-2">
              {POSTAGE.some((free) => free.id === stamp.id) ? C.free : C.bought}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-4">
        <Link to="/workshop" className="btn btn-green btn-sm">
          {C.use}
        </Link>
        <Link to="/shop" className="btn btn-paper btn-sm">
          {C.browse}
        </Link>
      </div>
    </section>
  );
}
