/** Reusable stamps bought with server-owned virtual coins; the sending flow remains free. */
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SignInNeeded } from "@/components/Account";
import { Shell } from "@/components/Shell";
import { CoinAmount } from "@/components/CoinAmount";
import { Art } from "@/components/Art";
import { PostageArt } from "@/components/PostageArt";
import { POSTAGE } from "@/content/christmas";
import { MARKET_COPY as C, MARKET_STAMPS } from "@/content/market";
import { useSession } from "@/lib/session";
import { myWallet, buyPostage } from "@/lib/market.functions";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/shop")({
  head: () => seo(C.title, C.lead),
  component: () => (
    <Shell>
      <Shop />
    </Shell>
  ),
});
function Shop() {
  const { user, ready } = useSession();
  const cache = useQueryClient();
  const wallet = useQuery({
    queryKey: ["wallet", user?.id],
    queryFn: () => myWallet(),
    enabled: !!user,
  });
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user)
    return (
      <SignInNeeded title={C.title} redirect="/shop">
        <p>{C.lead}</p>
      </SignInNeeded>
    );
  const pocket = wallet.data?.ok ? wallet.data : null;
  const item = MARKET_STAMPS.find((s) => s.id === selected);
  const purchase = async () => {
    if (!item || busy) return;
    setBusy(true);
    setStatus("");
    try {
      const result = await buyPostage({ data: { itemId: item.id } });
      if (!result.ok) setStatus(result.code === "insufficient" ? C.insufficient : C.error);
      else {
        await cache.invalidateQueries({ queryKey: ["wallet", user.id] });
        setSelected(null);
        setStatus(C.success);
      }
    } catch {
      setStatus(C.error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="mx-auto max-w-4xl">
      <p className="type-label text-orange">{C.shop}</p>
      <h1 className="text-primary mt-2 text-4xl font-black sm:text-5xl">{C.title}</h1>
      <p className="mt-4 max-w-2xl">{C.lead}</p>
      <div className="scallop mt-6 p-4" role="status">
        {wallet.isPending ? (
          C.loading
        ) : pocket ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-display text-xl font-bold">{C.balance}</span>
            <CoinAmount amount={pocket.coins} large />
          </div>
        ) : (
          C.error
        )}
        {!wallet.isPending && !pocket ? (
          <button className="link-ink ml-3" onClick={() => void wallet.refetch()}>
            {C.retry}
          </button>
        ) : null}
      </div>
      <div className="mt-5 flex flex-wrap gap-4">
        <Link to="/collection" className="link-ink">
          {C.collection}
        </Link>
        <Link to="/workshop" className="link-ink">
          {C.use}
        </Link>
      </div>
      <h2 className="mt-8 text-3xl font-black">{C.myStamps}</h2>
      <p className="mt-3">{C.collectionLead}</p>
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {POSTAGE.map((s) => (
          <li key={s.id} className="paper-sheet p-4 text-center">
            <Art name={s.id} className="mx-auto h-24 w-24 object-contain" />
            <h3 className="font-display mt-3 text-xl font-bold">{s.label}</h3>
            <p className="type-label mt-2">{C.free}</p>
          </li>
        ))}
      </ul>
      <h2 className="mt-9 text-3xl font-black">{C.shop}</h2>
      <p className="mt-3">{C.shopLead}</p>
      <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MARKET_STAMPS.map((s) => (
          <li key={s.id} className="paper-sheet p-5">
            <PostageArt name={s.id} className="mx-auto w-36 object-contain" />
            <h3 className="font-display mt-3 text-2xl font-bold">{s.label}</h3>
            <p className="mt-2 text-sm">{s.description}</p>
            {pocket?.owned.includes(s.id) ? (
              <div className="mt-4">
                <p className="type-label">{C.owned}</p>
                <Link to="/workshop" className="link-ink mt-2 inline-block">
                  {C.ownedUse}
                </Link>
              </div>
            ) : (
              <button
                className="btn btn-paper mt-4"
                disabled={!pocket || busy || pocket.coins < s.price}
                onClick={() => {
                  setSelected(s.id);
                  setStatus("");
                }}
              >
                {C.buy} <CoinAmount amount={s.price} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {item && pocket ? (
        <section className="scallop mt-6 p-5" aria-label={C.review}>
          <h2 className="text-2xl font-black">{C.review}</h2>
          <p className="mt-3">
            {item.label} · <CoinAmount amount={item.price} />
          </p>
          <p className="mt-2">
            {C.after}: <CoinAmount amount={pocket.coins - item.price} />
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="btn btn-red"
              disabled={busy || pocket.coins < item.price}
              onClick={() => void purchase()}
            >
              {C.confirm}
            </button>
            <button className="btn btn-paper" disabled={busy} onClick={() => setSelected(null)}>
              {C.cancel}
            </button>
          </div>
        </section>
      ) : null}
      <p role="status" className="font-hand mt-4 text-xl">
        {status}
      </p>
    </section>
  );
}
