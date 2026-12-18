/** Lets players view and edit their account profile. */
import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { gameToast as toast } from "@/components/GameToaster";
import { SignInNeeded, useSignOut } from "@/components/Account";
import { EmailPreferences } from "@/components/EmailPreferences";
import { Art } from "@/components/Art";
import { PlayerPortrait } from "@/components/avatar/PlayerPortrait";
import { avatarFromProfile } from "@/lib/avatar-rules";
import { TASTE_COPY } from "@/content/taste";
import { ACCOUNT_STUDIO_COPY } from "@/content/avatar";
import { Shell } from "@/components/Shell";
import { AVATARS } from "@/content/christmas";
import { LANGUAGES, trouble } from "@/content/club";
import { accountDb as supabase } from "@/services/app-database";
import { cleanText } from "@/lib/club-rules";
import { seo } from "@/lib/seo";
import { useSession } from "@/lib/session";
import { profileQuery } from "@/services/account";

export const Route = createFileRoute("/passport")({
  head: () => ({
    meta: [
      ...seo(
        "My Christmas Passport",
        "Your North Pole membership card: name, portrait and preferences.",
      ).meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <Shell>
      <Passport />
    </Shell>
  ),
});

function Passport() {
  const { ready, user } = useSession();
  const queryClient = useQueryClient();
  const signOut = useSignOut();
  const profile = useQuery({ ...profileQuery(user?.id ?? ""), enabled: !!user });
  const [animalChosen, setAnimalChosen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    display_name: "",
    username: "",
    avatar_id: "av-fox",
    bio: "",
    preferred_language: "en",
  });
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const p = profile.data;
  useEffect(() => {
    if (p)
      setForm({
        display_name: p.display_name,
        username: p.username,
        avatar_id: p.avatar_id,
        bio: p.bio,
        preferred_language: p.preferred_language,
      });
  }, [p]);

  if (!ready) return <div className="min-h-[50svh]" role="status" aria-label="Loading" />;
  if (!user) {
    return (
      <SignInNeeded title="Your passport is waiting at the desk" redirect="/passport">
        <p>Sign in to see your North Pole membership card.</p>
      </SignInNeeded>
    );
  }
  if (profile.isError)
    return (
      <p role="alert" className="py-10 text-center">
        {trouble("error")}{" "}
        <button type="button" className="link-ink" onClick={() => void profile.refetch()}>
          Try again
        </button>
      </p>
    );
  if (!p)
    return (
      <div className="min-h-[50svh] py-10 text-center" role="status">
        <Art name="reindeer" className="anim-jiggle mx-auto w-28" />
        <p className="font-hand mt-3 text-2xl">Finding your passport...</p>
      </div>
    );

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setProblem(null);
    const username = form.username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(username))
      return setProblem("Usernames are 3 to 24 small letters, numbers or underscores.");
    const display_name = cleanText(form.display_name);
    if (!display_name) return setProblem("The elves need a name to write on your card.");
    setBusy(true);
    const columns = {
      username,
      display_name,
      avatar_id: form.avatar_id,
      bio: cleanText(form.bio),
      preferred_language: form.preferred_language,
      ...(animalChosen ? { avatar_look: null } : {}),
    };
    const { error } = await supabase.from("profiles").update(columns).eq("id", user.id);
    setBusy(false);
    if (error) return setProblem(trouble(error.code === "23505" ? "username" : "error"));
    await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
    setEditing(false);
    setAnimalChosen(false);
    toast("Passport updated.");
  };
  const since = new Date(p.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const language =
    LANGUAGES.find((l) => l.id === p.preferred_language)?.label ?? p.preferred_language;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="type-label text-orange">North Pole membership · issued by the elves</p>
      <h1 className="text-primary text-5xl leading-[0.9] font-black sm:text-6xl">
        My Christmas Passport
      </h1>

      <section
        className="scallop relative mt-7 -rotate-[0.5deg] p-5 sm:p-7"
        aria-label="Membership card"
      >
        <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-7">
          <div className="mx-auto w-36 sm:mx-0">
            <div className="stamp-edge bg-primary rotate-2">
              <PlayerPortrait
                look={avatarFromProfile(p)}
                fallback={p.avatar_id}
                label="Your Christmas portrait"
                className="bg-paper w-full"
              />
            </div>
            <p className="type-label mt-3 text-center">No. {p.id.slice(0, 6).toUpperCase()}</p>
          </div>
          <div className="min-w-0">
            <p className="type-label text-muted-foreground">Bearer</p>
            <p className="font-display truncate text-4xl leading-tight font-black">
              {p.display_name}
            </p>
            <p className="font-type text-sm">@{p.username}</p>
            {p.bio ? (
              <p className="font-hand mt-3 text-2xl leading-tight">“{p.bio}”</p>
            ) : (
              <p className="text-muted-foreground mt-3 text-sm">
                No introduction yet. A line about you makes a nice hello.
              </p>
            )}
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <div>
                <dt className="type-label text-muted-foreground">Member since</dt>
                <dd>{since}</dd>
              </div>
              <div>
                <dt className="type-label text-muted-foreground">Language</dt>
                <dd>{language}</dd>
              </div>
              <div className="col-span-2">
                <dt className="type-label text-muted-foreground">
                  Email · private, only you see this
                </dt>
                <dd className="truncate">{user.email}</dd>
              </div>
            </dl>
          </div>
        </div>
        <Art
          name="st-postmark"
          className="pointer-events-none absolute right-3 bottom-2 w-24 -rotate-12 opacity-50 mix-blend-multiply sm:w-28"
        />
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/portrait" className="btn btn-green btn-sm">
          {ACCOUNT_STUDIO_COPY.open}
        </Link>
        <button
          type="button"
          className="btn btn-red btn-sm"
          aria-expanded={editing}
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? "Close the editor" : "Edit my passport"}
        </button>
        <Link to="/taste" className="btn btn-paper btn-sm">
          {TASTE_COPY.open}
        </Link>
        <Link to="/clubs" className="btn btn-paper btn-sm">
          My clubs
        </Link>
        <button type="button" className="btn btn-paper btn-sm" onClick={() => void signOut()}>
          Sign out
        </button>
      </div>

      {editing ? (
        <form onSubmit={(e) => void save(e)} className="paper-sheet mt-6 space-y-4 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pp-name" className="type-label block">
                Display name
              </label>
              <input
                id="pp-name"
                value={form.display_name}
                onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                maxLength={40}
                required
                className="field font-hand mt-1 text-2xl"
              />
            </div>
            <div>
              <label htmlFor="pp-username" className="type-label block">
                Username
              </label>
              <input
                id="pp-username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })}
                maxLength={24}
                required
                autoCapitalize="none"
                className="field font-type mt-1"
              />
            </div>
          </div>
          <fieldset>
            <legend className="type-label">Portrait</legend>
            <div className="mt-1 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {AVATARS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={form.avatar_id === a.id}
                  aria-label={a.label}
                  className="chip p-1"
                  data-sfx="paper"
                  onClick={() => {
                    setAnimalChosen(true);
                    setForm({ ...form, avatar_id: a.id });
                  }}
                >
                  <Art name={a.id} className="w-full" />
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="pp-bio" className="type-label block">
              A short introduction · optional
            </label>
            <textarea
              id="pp-bio"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              maxLength={240}
              rows={2}
              className="field mt-1"
            />
          </div>
          <div>
            <label htmlFor="pp-lang" className="type-label block">
              Preferred language
            </label>
            <select
              id="pp-lang"
              value={form.preferred_language}
              onChange={(e) => setForm({ ...form, preferred_language: e.target.value })}
              className="field mt-1 sm:w-60"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
            <p className="text-muted-foreground mt-1 text-xs">
              Saved for later. The club itself speaks English for now.
            </p>
          </div>
          {problem ? (
            <p role="alert" className="bg-butter/60 border-primary border-l-4 px-3 py-2 text-sm">
              {problem}
            </p>
          ) : null}
          <button className="btn btn-red btn-sm" disabled={busy}>
            {busy ? "Saving..." : "Save my passport"}
          </button>
        </form>
      ) : null}

      <section className="mt-9">
        <h2 className="text-2xl font-black">Post from the club</h2>
        <div className="mt-3">
          <EmailPreferences />
        </div>
      </section>

      <section className="border-ink/25 mt-9 border-t border-dashed pt-6">
        <h2 className="text-2xl font-black">Your Christmas keepsakes</h2>
        <p className="mt-2 max-w-xl">
          Your signed-in tree, gifts, ornaments and stamps follow your account across devices. Check
          the saving status above before leaving. Guest practice stays separate on this device.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link to="/tree" className="link-ink">
            My tree
          </Link>
          <Link to="/scrapbook" className="link-ink">
            Scrapbook
          </Link>
          <Link to="/stamps" className="link-ink">
            Stamps
          </Link>
        </div>
      </section>
    </div>
  );
}
