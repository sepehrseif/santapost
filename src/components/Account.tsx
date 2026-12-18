/** Connects account login state and sound preferences to the rest of the app. */
import { useEffect, useRef, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { actions, useGame } from "@/game/store";
import { setSession, useSession } from "@/lib/session";
import { profileQuery } from "@/services/account";
import { Art } from "./Art";
import { PlayerPortrait } from "./avatar/PlayerPortrait";
import { avatarFromProfile } from "@/lib/avatar-rules";

/** The one place that listens for sign-in and sign-out. Mounted once in the root route. */
export function AuthHost() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session?.user ?? null);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);
  return <PreferenceSync />;
}

/**
 * Carries music and effects choices between devices. The master "sound on" switch stays per
 * device, because a browser only lets sound start after a tap on that device.
 */
function PreferenceSync() {
  const { user } = useSession();
  const { music, sfx, musicVolume, sfxVolume } = useGame().settings;
  const loadedFor = useRef<string | null>(null);
  const userId = user?.id;
  useEffect(() => {
    loadedFor.current = null;
    if (!userId) return;
    let cancelled = false;
    void supabase
      .from("user_preferences")
      .select("music_enabled, sound_effects_enabled, music_volume, effects_volume")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled || !data) return;
        const untouched =
          data.music_enabled &&
          data.sound_effects_enabled &&
          Number(data.music_volume) === 0.4 &&
          Number(data.effects_volume) === 0.7;
        // A brand-new account keeps what the guest already chose on this device.
        if (!untouched) {
          actions.setSetting("music", data.music_enabled);
          actions.setSetting("sfx", data.sound_effects_enabled);
          actions.setSetting("musicVolume", Number(data.music_volume));
          actions.setSetting("sfxVolume", Number(data.effects_volume));
        }
        loadedFor.current = userId;
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);
  useEffect(() => {
    if (!userId) return;
    const t = window.setTimeout(() => {
      if (loadedFor.current !== userId) return;
      void supabase
        .from("user_preferences")
        .update({
          music_enabled: music,
          sound_effects_enabled: sfx,
          music_volume: musicVolume,
          effects_volume: sfxVolume,
        })
        .eq("user_id", userId)
        .then(() => undefined);
    }, 1200);
    return () => window.clearTimeout(t);
  }, [userId, music, sfx, musicVolume, sfxVolume]);
  return null;
}

/** Sign In for visitors, the player's own portrait once signed in. */
export function AccountLink() {
  const { ready, user } = useSession();
  const profile = useQuery({ ...profileQuery(user?.id ?? ""), enabled: !!user });
  if (!ready || !user)
    return (
      <Link to="/auth" className="link-ink text-sm whitespace-nowrap">
        Sign In
      </Link>
    );
  return (
    <Link
      to="/passport"
      className="group flex items-center gap-1.5 text-sm"
      aria-label="My Christmas Passport"
    >
      <PlayerPortrait
        look={avatarFromProfile(profile.data)}
        fallback={profile.data?.avatar_id ?? "av-fox"}
        className="sketch bg-paper h-9 w-9 object-contain p-0.5 transition-transform group-hover:-rotate-6"
      />
      <span className="link-ink hidden sm:inline">Passport</span>
    </Link>
  );
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/", replace: true });
  };
}

/** Shown in place of a page that needs a real account. Guests keep everything they have on this device. */
export function SignInNeeded({
  title,
  children,
  redirect,
}: {
  title: string;
  children: ReactNode;
  redirect: string;
}) {
  return (
    <div className="scallop mx-auto max-w-xl p-6 text-center sm:p-8">
      <Art name="postbird" className="anim-drift mx-auto w-24" />
      <h2 className="mt-3 text-3xl leading-tight font-black">{title}</h2>
      <div className="mt-2">{children}</div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link to="/auth" search={{ redirect, mode: "signup" }} className="btn btn-red">
          Create my account
        </Link>
        <Link to="/auth" search={{ redirect }} className="btn btn-paper">
          Sign in
        </Link>
      </div>
      <p className="type-label text-muted-foreground mt-4">
        The demo stays free to play without an account
      </p>
    </div>
  );
}

export function AccountSection() {
  const { ready, user } = useSession();
  const signOut = useSignOut();
  return (
    <section id="account" className="mt-10 scroll-mt-6">
      <h2 className="text-2xl font-black">Your account</h2>
      {ready && user ? (
        <>
          <p className="mt-2">
            Signed in as <strong>{user.email}</strong>. Your passport, clubs and invitations follow
            you to any device. Your signed-in tree, gifts and stamps are saved to your account.
            Guest practice stays separate on this device.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link to="/passport" className="btn btn-paper btn-sm">
              My Christmas Passport
            </Link>
            <button type="button" className="btn btn-paper btn-sm" onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2">
            You do not need an account to play. An account lets you start a real club with friends,
            accept an invitation and keep your passport on every device. Nothing saved in this
            browser is removed when you sign in.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link to="/auth" search={{ mode: "signup" }} className="btn btn-red btn-sm">
              Create my account
            </Link>
            <Link to="/auth" className="btn btn-paper btn-sm">
              Sign in
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
