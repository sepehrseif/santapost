/** Real opt-in discovery uses the approved three-letter screen with no invented fill-ins. */
import { useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SignInNeeded } from "@/components/Account";
import { Shell } from "@/components/Shell";
import { Recipients } from "@/components/design/Recipients";
import { PUBLIC_TASTE_TAGS } from "@/content/taste";
import { JOURNEY as J } from "@/content/journey";
import { ONLINE_COPY as C, onlineProblem } from "@/content/online";
import {
  worldStatus,
  setWorldStatus,
  mysteryCandidates,
  chooseMysteryRecipient,
} from "@/lib/worldwide.functions";
import { useSession } from "@/lib/session";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/surprises")({
  head: () => ({
    meta: [...seo(C.yourRecipient, C.mysteryBanner).meta, { name: "robots", content: "noindex" }],
  }),
  component: () => (
    <Shell>
      <Surprises />
    </Shell>
  ),
});
function Surprises() {
  const { user, ready } = useSession();
  const cache = useQueryClient();
  const navigate = useNavigate();
  const [interest, setInterest] = useState<(typeof PUBLIC_TASTE_TAGS)[number] | undefined>(
    undefined,
  );
  const status = useQuery({
    queryKey: ["world-status", user?.id],
    queryFn: () => worldStatus(),
    enabled: !!user,
  });
  const candidates = useQuery({
    queryKey: ["world-people", user?.id, interest],
    queryFn: () => mysteryCandidates({ data: { ...(interest ? { interest } : {}) } }),
    enabled: !!user && !!status.data?.ok && status.data.available,
    refetchOnWindowFocus: false,
  });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [alias, setAlias] = useState("");
  const [consent, setConsent] = useState(false);
  const lock = useRef(false);
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user)
    return (
      <SignInNeeded title={C.yourRecipient} redirect="/surprises">
        <p>{C.mysteryBanner}</p>
      </SignInNeeded>
    );
  if (status.isPending) return <p role="status">{C.loading}</p>;
  if (status.error || (status.data && !status.data.ok))
    return (
      <p role="alert">
        {status.data && !status.data.ok ? onlineProblem(status.data.code) : C.error}
        <button className="link-ink ml-3" onClick={() => void status.refetch()}>
          {C.retry}
        </button>
      </p>
    );
  const available = !!status.data?.ok && status.data.available;
  const save = async (on: boolean) => {
    if (lock.current || (on && !consent)) return;
    lock.current = true;
    setBusy(true);
    setProblem("");
    try {
      const result = await setWorldStatus({
        data: {
          alias: alias.trim() || (status.data?.ok ? status.data.alias : C.secret),
          available: on,
        },
      });
      if (!result.ok) {
        setProblem(onlineProblem(result.code));
        return;
      }
      await cache.invalidateQueries({ queryKey: ["world-status", user.id] });
      await cache.invalidateQueries({ queryKey: ["world-people", user.id] });
    } catch {
      setProblem(C.error);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const choose = async (id: string, by: "you" | "santa") => {
    const result = await chooseMysteryRecipient({
      data: { recipientId: id, bySanta: by === "santa" },
    });
    if (!result.ok) throw new Error(onlineProblem(result.code));
    await cache.invalidateQueries({ queryKey: ["assignments", user.id] });
    await navigate({ to: "/send", search: { assignment: result.assignmentId } });
  };
  return (
    <>
      <section className="scallop mx-auto max-w-3xl p-5">
        <h1 className="text-primary text-3xl font-black">{C.availability}</h1>
        {available ? (
          <>
            <p className="mt-3">{C.waiting}</p>
            <button
              className="btn btn-paper btn-sm mt-4"
              disabled={busy}
              onClick={() => void save(false)}
            >
              {C.leave}
            </button>
          </>
        ) : (
          <>
            <label htmlFor="world-alias" className="type-label mt-4 block">
              {C.nickname}
            </label>
            <input
              id="world-alias"
              className="field font-hand mt-1 text-2xl"
              maxLength={32}
              placeholder={C.secret}
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
            />
            <label className="mt-4 flex items-start gap-3">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1"
              />
              <span>{C.consent}</span>
            </label>
            <button
              className="btn btn-red mt-4"
              disabled={!consent || busy}
              onClick={() => void save(true)}
            >
              {C.join}
            </button>
          </>
        )}
        <div className="mt-4 flex flex-wrap gap-4">
          <Link to="/taste" className="link-ink">
            {C.tastes}
          </Link>
          <Link to="/portrait" className="link-ink">
            {C.portrait}
          </Link>
        </div>
        {problem ? (
          <p role="alert" className="mt-3 text-primary">
            {problem}
          </p>
        ) : null}
      </section>
      {available ? (
        <section className="paper-sheet mx-auto mt-6 max-w-3xl p-5">
          <label htmlFor="recipient-interest" className="type-label block">
            {J.filterInterest}
          </label>
          <select
            id="recipient-interest"
            className="field mt-2"
            value={interest ?? ""}
            onChange={(e) => setInterest((e.target.value || undefined) as typeof interest)}
          >
            <option value="">{J.allInterests}</option>
            {PUBLIC_TASTE_TAGS.map((tag) => (
              <option value={tag} key={tag}>
                {tag}
              </option>
            ))}
          </select>
        </section>
      ) : null}
      {available && candidates.isPending ? (
        <p role="status" className="mt-5">
          {C.loading}
        </p>
      ) : null}
      {available && (candidates.error || (candidates.data && !candidates.data.ok)) ? (
        <p role="alert" className="mt-5">
          {candidates.data && !candidates.data.ok ? onlineProblem(candidates.data.code) : C.error}
        </p>
      ) : null}
      {available && candidates.data?.ok ? (
        candidates.data.people.length ? (
          <Recipients
            key={candidates.data.people.map((p) => p.id).join(":")}
            people={candidates.data.people}
            onContinue={choose}
          />
        ) : (
          <p role="status" className="paper-sheet mx-auto mt-8 max-w-3xl p-5">
            {interest ? J.noInterestMatch : C.empty}
          </p>
        )
      ) : null}
      {available ? (
        <button
          className="link-ink mt-5"
          disabled={candidates.isFetching}
          onClick={() => void candidates.refetch()}
        >
          {C.candidates}
        </button>
      ) : null}
      <Link to="/recipients" className="link-ink ml-5 mt-5 inline-block">
        {C.sample}
      </Link>
    </>
  );
}
