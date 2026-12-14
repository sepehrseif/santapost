/** Handles the password recovery screen. */
import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { gameToast as toast } from "@/components/GameToaster";
import { AccountLetter, authTrouble } from "@/components/AccountLetter";
import { AUTH_COPY } from "@/content/club";
import { supabase } from "@/integrations/supabase/client";
import { seo } from "@/lib/seo";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [...seo("Choose a new password", "Set a new password for your Santa’s Surprise Club account.").meta, { name: "robots", content: "noindex" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const { ready, user } = useSession();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== again) return setProblem("Those two passwords are not twins yet.");
    setBusy(true);
    setProblem(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setProblem(authTrouble(error));
    toast("New password saved. Welcome back.");
    void navigate({ to: "/passport", replace: true });
  };

  return (
    <AccountLetter title={AUTH_COPY.reset.title} lead={AUTH_COPY.reset.lead}>
      {!ready ? (
        <p className="mt-6" role="status">Opening your reset letter...</p>
      ) : !user ? (
        <div className="mt-6">
          <p role="alert">This reset letter has gone back to the North Pole. They only last a little while.</p>
          <Link to="/auth" className="btn btn-paper btn-sm mt-4">Ask for a new one</Link>
        </div>
      ) : (
        <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-3">
          <div>
            <label htmlFor="new-password" className="type-label block">New password</label>
            <input id="new-password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" className="field mt-1" />
          </div>
          <div>
            <label htmlFor="new-password-again" className="type-label block">Once more</label>
            <input id="new-password-again" type="password" required minLength={8} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" className="field mt-1" />
          </div>
          {problem ? <p role="alert" className="bg-butter/60 border-primary border-l-4 px-3 py-2 text-sm">{problem}</p> : null}
          <button className="btn btn-red w-full" disabled={busy}>{busy ? "One moment..." : "Save my new password"}</button>
        </form>
      )}
    </AccountLetter>
  );
}
