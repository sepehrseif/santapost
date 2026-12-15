/** Private account taste questions, using the existing game question design and artwork. */
import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SignInNeeded } from "@/components/Account";
import { Shell, Says } from "@/components/Shell";
import { QUESTIONS } from "@/content/christmas";
import { TASTE_COPY as C } from "@/content/taste";
import { myTaste, saveTaste } from "@/lib/tastes.functions";
import { seo } from "@/lib/seo";
import { useSession } from "@/lib/session";
import { play } from "@/lib/sound";
export const Route = createFileRoute("/taste")({ head: () => ({ meta: [...seo(C.title, C.privacy).meta, { name: "robots", content: "noindex" }] }), component: () => <Shell><Taste /></Shell> });
function Taste() {
  const { user, ready } = useSession();
  const query = useQuery({ queryKey: ["taste", user?.id], queryFn: () => myTaste(), enabled: !!user });
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user) return <SignInNeeded title={C.signIn} redirect="/taste"><p>{C.privacy}</p></SignInNeeded>;
  if (query.isError || (query.data && !query.data.ok)) return <p role="alert">{query.data && !query.data.ok && query.data.code === "setup" ? C.setup : C.error} <button className="link-ink" onClick={() => void query.refetch()}>Try again</button></p>;
  if (!query.data?.ok) return <p role="status">{C.loading}</p>;
  return <TasteForm key={user.id} initial={query.data.answers} userId={user.id} />;
}
function TasteForm({ initial, userId }: { initial: Record<string, string>; userId: string }) {
  const cache = useQueryClient();
  const [answers, setAnswers] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const lock = useRef(false);
  const save = async () => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setStatus("");
    try {
      const result = await saveTaste({ data: answers });
      if (!result.ok) { setStatus(result.code === "setup" ? C.setup : C.error); return; }
      play("stamp"); setStatus(C.saved); await cache.invalidateQueries({ queryKey: ["taste", userId] });
    } catch { setStatus(C.error); } finally { lock.current = false; setBusy(false); }
  };
  const answer = (id: string, value: string) => { setAnswers((old) => ({ ...old, [id]: value })); setStatus(""); };
  return <div className="mx-auto max-w-3xl">
    <h1 className="text-primary text-4xl font-black sm:text-5xl">{C.title}</h1><p className="mt-3 text-lg">{C.lead}</p>
    <Says className="mt-6"><p>{C.privacy}</p></Says>
    <fieldset disabled={busy} className="min-w-0 space-y-6 border-0 p-0">{QUESTIONS.map((q) => <fieldset key={q.id} className="paper-sheet p-5"><legend className="font-display px-2 text-2xl font-bold">{q.text}</legend>
      <div className="grid gap-2 sm:grid-cols-2">{q.options.map((option) => <button key={option} type="button" className="chip text-left" aria-pressed={answers[q.id] === option} onClick={() => answer(q.id, option)}>{option}</button>)}</div>
      <label htmlFor={`taste-${q.id}`} className="type-label mt-4 block">{C.own}</label><textarea id={`taste-${q.id}`} className="field font-hand mt-1 text-xl" rows={2} maxLength={300} value={answers[q.id] ?? ""} onChange={(e) => answer(q.id, e.target.value)} /><p className="text-muted-foreground text-xs">{C.hint}</p>
      <button className="link-ink mt-2 text-sm" onClick={() => answer(q.id, "")}>{C.skip}</button>
    </fieldset>)}<button className="btn btn-red" aria-busy={busy} onClick={() => void save()}>{busy ? C.saving : C.save}</button></fieldset>
    <p role="status" className="font-hand mt-3 text-xl">{status}</p><Link to="/passport" className="link-ink mt-4 inline-block">My passport</Link>
  </div>;
}
