/** Private account taste questions, using the existing game question design and artwork. */
import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SignInNeeded } from "@/components/Account";
import { Shell, Says } from "@/components/Shell";
import { QUESTIONS } from "@/content/christmas";
import { JOURNEY as J } from "@/content/journey";
import { PUBLIC_TASTE_TAGS } from "@/content/taste";
import { TASTE_COPY as C } from "@/content/taste";
import { myTaste, saveTaste } from "@/lib/tastes.functions";
import { seo } from "@/lib/seo";
import { useSession } from "@/lib/session";
import { play } from "@/lib/sound";
export const Route = createFileRoute("/taste")({
  head: () => ({ meta: [...seo(C.title, C.privacy).meta, { name: "robots", content: "noindex" }] }),
  component: () => (
    <Shell>
      <Taste />
    </Shell>
  ),
});
function Taste() {
  const { user, ready } = useSession();
  const query = useQuery({
    queryKey: ["taste", user?.id],
    queryFn: () => myTaste(),
    enabled: !!user,
  });
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user)
    return (
      <SignInNeeded title={C.signIn} redirect="/taste">
        <p>{C.privacy}</p>
      </SignInNeeded>
    );
  if (query.isError || (query.data && !query.data.ok))
    return (
      <p role="alert">
        {query.data && !query.data.ok && query.data.code === "setup" ? C.setup : C.error}{" "}
        <button className="link-ink" onClick={() => void query.refetch()}>
          Try again
        </button>
      </p>
    );
  if (!query.data?.ok) return <p role="status">{C.loading}</p>;
  return (
    <TasteForm
      key={user.id}
      initial={query.data.answers}
      initialHints={query.data.publicHints}
      userId={user.id}
    />
  );
}
function TasteForm({
  initial,
  initialHints,
  userId,
}: {
  initial: Record<string, string>;
  initialHints: string[];
  userId: string;
}) {
  const cache = useQueryClient();
  const [answers, setAnswers] = useState(initial);
  const [publicHints, setPublicHints] = useState(
    initialHints.filter((h) => (PUBLIC_TASTE_TAGS as readonly string[]).includes(h)),
  );
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const lock = useRef(false);
  const save = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setStatus("");
    try {
      const result = await saveTaste({
        data: { answers, publicHints: publicHints as (typeof PUBLIC_TASTE_TAGS)[number][] },
      });
      if (!result.ok) {
        setStatus(result.code === "setup" ? C.setup : C.error);
        return;
      }
      play("stamp");
      setStatus(J.summarySaved);
      await cache.invalidateQueries({ queryKey: ["taste", userId] });
    } catch {
      setStatus(C.error);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const answer = (id: string, value: string) => {
    setAnswers((old) => ({ ...old, [id]: value }));
    setStatus("");
  };
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-primary text-4xl font-black sm:text-5xl">{C.title}</h1>
      <p className="mt-3 text-lg">{C.lead}</p>
      <Says className="mt-6">
        <p>{C.privacy}</p>
      </Says>
      <fieldset disabled={busy} className="min-w-0 space-y-6 border-0 p-0">
        {QUESTIONS.map((q) => (
          <fieldset key={q.id} className="paper-sheet p-5">
            <legend className="font-display px-2 text-2xl font-bold">{q.text}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="chip text-left"
                  aria-pressed={answers[q.id] === option}
                  onClick={() => answer(q.id, option)}
                >
                  {option}
                </button>
              ))}
            </div>
            <label htmlFor={`taste-${q.id}`} className="type-label mt-4 block">
              {C.own}
            </label>
            <textarea
              id={`taste-${q.id}`}
              className="field font-hand mt-1 text-xl"
              rows={2}
              maxLength={300}
              value={answers[q.id] ?? ""}
              onChange={(e) => answer(q.id, e.target.value)}
            />
            <p className="text-muted-foreground text-xs">{C.hint}</p>
            <button className="link-ink mt-2 text-sm" onClick={() => answer(q.id, "")}>
              {C.skip}
            </button>
          </fieldset>
        ))}
        <fieldset className="scallop p-5">
          <legend className="font-display px-2 text-2xl font-bold">{J.summaryTitle}</legend>
          <p>{J.summaryLead}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {PUBLIC_TASTE_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                className="chip"
                aria-pressed={publicHints.includes(tag)}
                disabled={!publicHints.includes(tag) && publicHints.length >= 5}
                onClick={() => {
                  setPublicHints((old) =>
                    old.includes(tag) ? old.filter((x) => x !== tag) : [...old, tag],
                  );
                  setStatus("");
                }}
              >
                {tag}
              </button>
            ))}
          </div>
          <p className="font-hand mt-4 text-xl">{publicHints.join(" · ") || J.summaryNone}</p>
        </fieldset>
        <button className="btn btn-red" aria-busy={busy} onClick={() => void save()}>
          {busy ? C.saving : J.summarySave}
        </button>
      </fieldset>
      <p role="status" className="font-hand mt-3 text-xl">
        {status}
      </p>
      <Link to="/passport" className="link-ink mt-4 inline-block">
        My passport
      </Link>
    </div>
  );
}
