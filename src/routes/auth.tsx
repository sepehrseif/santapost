/** Handles sign-up, sign-in and the return to an intended page. */
import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { gameToast as toast } from "@/components/GameToaster";
import { AccountLetter, GoogleG, authTrouble } from "@/components/AccountLetter";
import { AUTH_COPY } from "@/content/club";
import { useGame } from "@/game/store";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { safeRedirect } from "@/lib/club-rules";
import { seo } from "@/lib/seo";
import { rememberDestination, takeDestination, useSession } from "@/lib/session";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string; mode?: "signup" } => {
    const redirect = safeRedirect(s["redirect"]);
    return {
      ...(redirect ? { redirect } : {}),
      ...(s["mode"] === "signup" ? { mode: "signup" as const } : {}),
    };
  },
  head: () => ({
    meta: [
      ...seo(
        "Sign in",
        "Sign in to Santa’s Surprise Club to start a private club, accept an invitation and keep your Christmas Passport.",
      ).meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signIn" | "signUp" | "forgot" | "sentSignUp" | "sentReset";

function AuthPage() {
  const search = Route.useSearch();
  const router = useRouter();
  const { ready, user } = useSession();
  const player = useGame().player;
  const [mode, setMode] = useState<Mode>(search.mode === "signup" ? "signUp" : "signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // Once a session exists, carry on to wherever the player was heading.
  useEffect(() => {
    if (!ready || !user) return;
    router.history.replace(search.redirect ?? takeDestination() ?? "/");
  }, [ready, user, router, search.redirect]);

  const google = async () => {
    setProblem(null);
    if (search.redirect) rememberDestination(search.redirect);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) setProblem("Google sign-in did not finish. Please try again.");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setProblem(null);
    setBusy(true);
    try {
      if (mode === "signIn") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) setProblem(authTrouble(error));
      } else if (mode === "signUp") {
        const back = `${window.location.origin}/auth${search.redirect ? `?redirect=${encodeURIComponent(search.redirect)}` : ""}`;
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: back,
            data: {
              display_name: name.trim() || player?.name || AUTH_COPY.publicName,
              avatar_id: player?.avatar ?? "av-fox",
            },
          },
        });
        if (error) setProblem(authTrouble(error));
        else if (!data.session) setMode("sentSignUp");
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) setProblem(authTrouble(error));
        else setMode("sentReset");
      }
    } catch {
      setProblem(authTrouble({}));
    } finally {
      setBusy(false);
    }
  };

  if (mode === "sentSignUp" || mode === "sentReset") {
    return (
      <AccountLetter title={AUTH_COPY.checkEmail.title} lead={AUTH_COPY.checkEmail.lead}>
        <p className="mt-4" role="status">
          {mode === "sentSignUp"
            ? "It went to "
            : "If that address has an account, a reset letter went to "}
          <strong>{email.trim()}</strong>. It can take a minute, and sometimes hides in the spam
          folder.
        </p>
        <button
          type="button"
          className="link-ink mt-5 text-sm"
          onClick={() => {
            setMode("signIn");
            toast("Welcome back whenever you are ready.");
          }}
        >
          Back to sign in
        </button>
      </AccountLetter>
    );
  }

  const copy = AUTH_COPY[mode];
  return (
    <AccountLetter title={copy.title} lead={copy.lead}>
      {mode !== "forgot" ? (
        <>
          <button
            type="button"
            className="btn btn-google mt-6 w-full"
            onClick={() => void google()}
          >
            <GoogleG />
            Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3" aria-hidden="true">
            <span className="border-ink/25 flex-1 border-t border-dashed" />
            <span className="type-label text-muted-foreground">or by post</span>
            <span className="border-ink/25 flex-1 border-t border-dashed" />
          </div>
        </>
      ) : (
        <div className="mt-5" />
      )}
      <form onSubmit={(e) => void submit(e)} className="space-y-3">
        {mode === "signUp" ? (
          <div>
            <label htmlFor="auth-name" className="type-label block">
              What should the elves call you?
            </label>
            <input
              id="auth-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              autoComplete="nickname"
              placeholder={player?.name ?? "Little Santa"}
              className="field font-hand mt-1 text-2xl"
            />
          </div>
        ) : null}
        <div>
          <label htmlFor="auth-email" className="type-label block">
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="field mt-1"
          />
        </div>
        {mode !== "forgot" ? (
          <div>
            <label htmlFor="auth-password" className="type-label block">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signUp" ? "new-password" : "current-password"}
              className="field mt-1"
              aria-describedby={mode === "signUp" ? "auth-password-hint" : undefined}
            />
            {mode === "signUp" ? (
              <p id="auth-password-hint" className="text-muted-foreground mt-1 text-xs">
                Eight characters or more.
              </p>
            ) : null}
          </div>
        ) : null}
        {problem ? (
          <p role="alert" className="bg-butter/60 border-primary border-l-4 px-3 py-2 text-sm">
            {problem}
          </p>
        ) : null}
        <button className="btn btn-red w-full" disabled={busy}>
          {busy ? "One moment..." : copy.submit}
        </button>
      </form>
      <div className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-2 text-sm">
        {mode === "signIn" ? (
          <>
            <button
              type="button"
              className="link-ink"
              onClick={() => {
                setProblem(null);
                setMode("signUp");
              }}
            >
              New here? Create an account
            </button>
            <button
              type="button"
              className="link-ink"
              onClick={() => {
                setProblem(null);
                setMode("forgot");
              }}
            >
              Forgot password?
            </button>
          </>
        ) : (
          <button
            type="button"
            className="link-ink"
            onClick={() => {
              setProblem(null);
              setMode("signIn");
            }}
          >
            I already have an account
          </button>
        )}
      </div>
    </AccountLetter>
  );
}
