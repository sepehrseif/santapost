/** Provides shared navigation, notifications and the page layout. */
import { useEffect, useRef, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ClubNavigation } from "./ClubNavigation";
import { gameToast as toast } from "@/components/GameToaster";
import { actions, useGame } from "@/game/store";
import { play } from "@/lib/sound";
import { useReady } from "@/lib/use-ready";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/session";
import { NOTIFICATION_COPY } from "@/content/notifications";
import { COLLECTION_COPY } from "@/content/club";
import { friendActivity } from "@/lib/friends.functions";
import { notificationsQuery } from "@/services/account";
import { AccountLink } from "./Account";
import { Art } from "./Art";
import { MusicCredits, SoundToggle } from "./SoundPanel";

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2" aria-label="Santa’s Surprise Club, home">
      <Art
        name="santa"
        className={`${small ? "w-9" : "w-11"} transition-transform group-hover:-rotate-12`}
      />
      <span className="font-display text-primary text-lg leading-[0.95] font-black">
        Santa’s
        <br />
        Surprise Club
      </span>
    </Link>
  );
}

export { SoundToggle };

/** Runs the little background chores every screen shares. */
export function useClubChores() {
  const g = useGame();
  const navigate = useNavigate();
  const seen = useRef<string | null>(null);
  useEffect(() => {
    document.documentElement.classList.toggle("calm", g.settings.calm);
  }, [g.settings.calm]);
  useEffect(() => {
    const t = window.setInterval(() => actions.deliverDue(), 1500);
    return () => window.clearInterval(t);
  }, []);
  const newest = g.notices.find((n) => !n.read);
  useEffect(() => {
    if (!newest) return;
    if (
      seen.current &&
      seen.current !== newest.id &&
      Date.now() - new Date(newest.at).getTime() < 4000
    ) {
      const openStamp = () => {
        actions.readNotice(newest.id);
        void navigate({ to: "/stamps" });
      };
      toast(
        newest.kind === "stamp" ? <button type="button" className="text-left" onClick={openStamp}>{newest.text}</button> : newest.text,
        newest.kind === "stamp"
          ? {
              action: {
                label: NOTIFICATION_COPY.seeStamp,
                onClick: (event) => {
                  event.stopPropagation();
                  openStamp();
                },
              },
            }
          : undefined,
      );
      // A gift arriving gets its own recognisable chime; other news gets a single bell.
      play(newest.kind === "gift" ? "chime" : "bell");
    }
    seen.current = newest.id;
  }, [newest, navigate]);
}

export function Shell({ children }: { children: ReactNode }) {
  const g = useGame();
  const ready = useReady();
  useClubChores();
  const { user } = useSession();
  const post = useQuery({ ...notificationsQuery(user?.id ?? ""), enabled: !!user });
  const chat = useQuery({
    queryKey: ["friend-activity", user?.id],
    queryFn: () => friendActivity(),
    enabled: !!user,
    refetchInterval: 15_000,
  });
  const pathname = useLocation({ select: (location) => location.pathname });
  const chatUnread = chat.data?.ok ? chat.data.invitations + chat.data.unread : 0;
  const unread =
    (ready ? g.notices.filter((n) => !n.read).length : 0) +
    (user ? (post.data ?? []).filter((n) => !n.read_at).length : 0);
  return (
    <div className="mx-auto flex min-h-svh max-w-6xl flex-col px-4 sm:px-6">
      <header className="flex items-center justify-between gap-3 py-3">
        <Logo small />
        <div className="flex items-center gap-3 sm:gap-4">
          <SoundToggle />
          <Link to="/settings" className="link-ink hidden text-sm sm:inline">
            Settings
          </Link>
          <AccountLink />
        </div>
      </header>
      <ClubNavigation
        pathname={pathname}
        signedIn={!!user}
        postUnread={unread}
        chatUnread={chatUnread}
      />
      <main className="flex-1 py-6 sm:py-8">{children}</main>
      <footer className="type-label text-muted-foreground flex flex-wrap justify-between gap-2 py-5">
        <span>
          {user
            ? COLLECTION_COPY.accountOnly
            : "Santa’s Surprise Club · your tree and gifts are kept on this device"}
        </span>
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          <MusicCredits />
          <Link to="/settings" className="hover:text-primary">
            Settings
          </Link>
          <Link to="/how-it-works" className="hover:text-primary">
            How it works
          </Link>
        </span>
      </footer>
    </div>
  );
}

/** A character with a speech bubble: the club's way of giving hints. */
export function Says({
  who = "pip",
  children,
  className = "",
}: {
  who?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <Art name={who} className="anim-jiggle w-20 shrink-0 sm:w-24" />
      <div className="scallop relative mb-6 max-w-md px-4 py-3">{children}</div>
    </div>
  );
}

export function NeedsPlayer({ children }: { children: ReactNode }) {
  const g = useGame();
  const ready = useReady();
  if (!ready) return <div className="min-h-[50svh]" />;
  if (g.mode !== "none") return <>{children}</>;
  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      <Art name="pip" className="anim-hop mx-auto w-32" />
      <h1 className="mt-4 text-4xl font-black">You have not joined the club yet</h1>
      <p className="mt-3">There is a letter waiting for you. Open it to find your tree.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/welcome" className="btn btn-red" onClick={() => actions.startPlayer()}>
          Start Playing
        </Link>
        <Link to="/welcome" className="btn btn-paper" onClick={() => actions.startDemo()}>
          Try a Demo
        </Link>
      </div>
    </div>
  );
}

/**
 * Integration point for the official Merry Shipmas user counter.
 * Drop the hackathon's embed inside this element; it stays empty until then
 * so the club never shows made-up numbers.
 */
export function MerryShipmasCounter() {
  return <div id="merry-shipmas-counter" data-slot="merry-shipmas-counter" />;
}
