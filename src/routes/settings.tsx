/** Controls local preferences and account options. */
import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { gameToast as toast } from "@/components/GameToaster";
import { AccountSection } from "@/components/Account";
import { EmailPreferences } from "@/components/EmailPreferences";
import { Art } from "@/components/Art";
import { Shell } from "@/components/Shell";
import { AVATARS } from "@/content/christmas";
import { actions, useGame } from "@/game/store";
import { seo } from "@/lib/seo";
import { useReady } from "@/lib/use-ready";

export const Route = createFileRoute("/settings")({
  head: () => seo("Settings", "Sound, calm motion, your profile and saved progress."),
  component: () => (
    <Shell>
      <Settings />
    </Shell>
  ),
});

function Settings() {
  const g = useGame();
  const ready = useReady();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("av-fox");
  useEffect(() => {
    if (ready && g.player) {
      setName(g.player.name);
      setAvatar(g.player.avatar);
    }
  }, [ready, g.player]);

  const toggles = [
    {
      key: "sound" as const,
      label: "Sound",
      note: "Music and small sound effects. Off by default. Tap the bell at the top of any page for separate volumes.",
    },
    {
      key: "calm" as const,
      label: "Calm motion",
      note: "Stops the wiggles and skips the unwrapping animation.",
    },
  ];
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl leading-none font-black sm:text-6xl">Settings</h1>

      <section className="mt-8 space-y-4">
        {toggles.map((t) => (
          <label key={t.key} className="paper-sheet flex items-center gap-4 p-4">
            <input
              type="checkbox"
              role="switch"
              className="accent-primary h-6 w-6"
              checked={ready && g.settings[t.key]}
              onChange={(e) => actions.setSetting(t.key, e.target.checked)}
            />
            <span>
              <span className="font-display block text-xl font-bold">{t.label}</span>
              <span className="text-sm">{t.note}</span>
            </span>
          </label>
        ))}
        <EmailPreferences />
      </section>

      {ready && g.player ? (
        <form
          className="mt-10"
          onSubmit={(e) => {
            e.preventDefault();
            if (g.player) {
              actions.savePlayer({ ...g.player, name: name.trim() || g.player.name, avatar });
              toast("Profile saved.");
            }
          }}
        >
          <h2 className="text-2xl font-black">Your profile</h2>
          <label htmlFor="pname" className="type-label mt-3 block">
            Club name
          </label>
          <input
            id="pname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            className="sketch bg-paper font-hand mt-1 w-full px-3 py-1 text-3xl"
          />
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
            {AVATARS.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={avatar === a.id}
                aria-label={a.label}
                className="chip p-1"
                onClick={() => setAvatar(a.id)}
              >
                <Art name={a.id} className="w-full" />
              </button>
            ))}
          </div>
          <button className="btn btn-red btn-sm mt-4">Save profile</button>
        </form>
      ) : null}

      <AccountSection />

      <section className="border-ink/25 mt-10 border-t border-dashed pt-6">
        <h2 className="text-2xl font-black">Start over</h2>
        <p className="mt-2 text-sm">
          Clears your tree, gifts, clubs and stamps from this device. This cannot be undone.
        </p>
        <button
          type="button"
          className="btn btn-paper btn-sm mt-3"
          onClick={() => {
            if (window.confirm("Clear all progress on this device?")) {
              actions.reset();
              void navigate({ to: "/" });
            }
          }}
        >
          Clear my progress
        </button>
      </section>
    </div>
  );
}
