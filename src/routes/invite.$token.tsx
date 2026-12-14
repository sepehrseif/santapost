/** Opens a private invitation and handles the decision to join. */
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "motion/react";
import { useSignOut } from "@/components/Account";
import { Art } from "@/components/Art";
import { InviteLetter, Seal } from "@/components/club/InviteLetter";
import { Envelope } from "@/components/Envelope";
import { Logo, SoundToggle } from "@/components/Shell";
import { GIFT_LABELS, INVITE_TROUBLE, trouble } from "@/content/club";
import { duckMusic } from "@/lib/audio";
import { acceptInvitation, declineInvitation, openInvitation, viewInvitation } from "@/lib/invitations.functions";
import { rememberDestination, useSession } from "@/lib/session";
import { play } from "@/lib/sound";
import { useCalm } from "@/lib/use-ready";

export const Route = createFileRoute("/invite/$token")({
  head: () => ({
    meta: [
      { title: "A letter for you · Santa’s Surprise Club" },
      { name: "description", content: "Someone has sent you a little Christmas magic." },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: InvitePage,
});

const ACCEPT_KEY = "ssc.accept";
const wantsToAccept = (token: string) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(ACCEPT_KEY) ?? "null") as { token?: string; at?: number } | null;
    return !!saved && saved.token === token && typeof saved.at === "number" && Date.now() - saved.at < 7_200_000;
  } catch {
    return false;
  }
};
const setWantsToAccept = (token: string | null) => {
  try {
    if (token) window.localStorage.setItem(ACCEPT_KEY, JSON.stringify({ token, at: Date.now() }));
    else window.localStorage.removeItem(ACCEPT_KEY);
  } catch {
    /* storage blocked: the player presses the button once more after signing in */
  }
};

type Step = "envelope" | "letter" | "decline" | "declined" | "account" | "joined";

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col px-4">
      <header className="flex items-center justify-between py-3">
        <Logo small />
        <SoundToggle />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center py-6">{children}</main>
    </div>
  );
}

function Trouble({ kind }: { kind: string }) {
  const t = INVITE_TROUBLE[kind] ?? INVITE_TROUBLE["error"];
  return (
    <Frame>
      <div className="max-w-md text-center" role="alert">
        <Art name="reindeer" className="anim-jiggle mx-auto w-36" />
        <h1 className="mt-4 text-3xl leading-tight font-black sm:text-4xl">{t?.title}</h1>
        <p className="mt-3">{t?.body}</p>
        <Link to="/" className="btn btn-paper btn-sm mt-6">Visit Santa’s Surprise Club</Link>
      </div>
    </Frame>
  );
}

function InvitePage() {
  const params = Route.useParams();
  const calm = useCalm();
  const { ready, user } = useSession();
  const signOut = useSignOut();
  const queryClient = useQueryClient();
  const view = useServerFn(viewInvitation);
  const open = useServerFn(openInvitation);
  const accept = useServerFn(acceptInvitation);
  const decline = useServerFn(declineInvitation);
  // Shared links keep the secret after the # so it never reaches server logs or visit statistics.
  const [token, setToken] = useState<string | null>(params.token === "open" ? null : params.token);
  useEffect(() => {
    if (params.token === "open") setToken(window.location.hash.slice(1));
  }, [params.token]);

  const letter = useQuery({ queryKey: ["invitation", token, user?.id ?? null], queryFn: () => view({ data: { token: token ?? "" } }), enabled: ready && token !== null, retry: false, staleTime: Infinity });
  const [step, setStep] = useState<Step>("envelope");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [joined, setJoined] = useState<{ clubId: string; clubName: string } | null>(null);
  const resumed = useRef(false);

  // The music steps back while the letter is on the table.
  const reading = step === "envelope" || step === "letter";
  useEffect(() => (reading ? duckMusic() : undefined), [reading]);

  const join = async () => {
    if (!token) return;
    setProblem(null);
    if (!user) {
      setWantsToAccept(token);
      rememberDestination(`/invite/${params.token}${params.token === "open" ? `#${token}` : ""}`);
      return setStep("account");
    }
    setBusy(true);
    try {
      const result = await accept({ data: { token } });
      if (!result.ok) return setProblem(result.code);
      setWantsToAccept(null);
      play("chime");
      await queryClient.invalidateQueries({ queryKey: ["clubs"] });
      setJoined({ clubId: result.clubId, clubName: result.clubName });
      setStep("joined");
    } catch {
      setProblem("error");
    } finally {
      setBusy(false);
    }
  };

  // Back from signing in after pressing "Count me in!": finish what the player asked for.
  const data = letter.data;
  useEffect(() => {
    if (resumed.current || !user || !token || data?.kind !== "letter" || data.state !== "open" || !wantsToAccept(token)) return;
    resumed.current = true;
    setStep("letter");
    void join();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, token, data]);

  if (!ready || token === null || letter.isPending) {
    return <Frame><div className="text-center" role="status"><Art name="postbird" className="anim-drift mx-auto w-28" /><p className="font-hand mt-3 text-3xl">The Post Bird is on her way...</p></div></Frame>;
  }
  if (letter.isError || !data) return <Trouble kind={token.length < 16 ? "invalid" : letter.isError ? "invalid" : "error"} />;
  if (data.kind !== "letter") return <Trouble kind={data.kind} />;

  const { club } = data;
  const date = (iso: string | null) => {
    if (!iso) return "To be announced";
    try {
      return new Date(iso).toLocaleString("en-GB", { timeZone: club.timezone, weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    } catch {
      return new Date(iso).toLocaleString("en-GB");
    }
  };
  const budget = club.budget === null ? "No set budget" : new Intl.NumberFormat("en-GB", { style: "currency", currency: club.currency, maximumFractionDigits: 2 }).format(club.budget);
  const breakSeal = () => {
    play("envelope");
    void open({ data: { token } }).catch(() => undefined);
    setStep("letter");
  };
  const declineNow = async () => {
    setBusy(true);
    try {
      const result = await decline({ data: { token } });
      if (!result.ok) setProblem(result.code);
      else {
        setWantsToAccept(null);
        setStep("declined");
      }
    } catch {
      setProblem("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Frame>
      <AnimatePresence mode="wait">
        {step === "envelope" ? (
          <motion.div key="envelope" className="w-full max-w-lg text-center" initial={calm ? false : { y: -420, rotate: -20 }} animate={{ y: 0, rotate: -2 }} exit={{ scale: 0.85, opacity: 0 }} transition={{ type: "spring", bounce: 0.35, duration: 1.2 }}>
            <p className="font-hand mb-5 rotate-1 text-3xl leading-tight sm:text-4xl">Psst... someone has sent you a little Christmas magic.</p>
            <Envelope
              to={data.recipientName}
              overdue={false}
              note={`from ${data.signature}, by Post Bird`}
              className="w-full"
              seal={
                <button type="button" onClick={breakSeal} data-sfx="none" className="anim-jiggle block w-full rounded-full" aria-label="Break the wax seal and open my letter">
                  <Seal id={data.stationery.seal} className="w-full text-[9cqw]" />
                </button>
              }
            />
            <button type="button" autoFocus className="btn btn-red mt-7" data-sfx="none" onClick={breakSeal}>Open my letter</button>
            <p className="type-label text-muted-foreground mt-3">A private invitation · opening it does not sign you up for anything</p>
          </motion.div>
        ) : null}

        {step === "letter" || step === "decline" || step === "account" ? (
          <motion.div key="letter" className="w-full max-w-xl" initial={calm ? false : { y: 60, scaleY: 0.2, opacity: 0.4 }} animate={{ y: 0, scaleY: 1, opacity: 1 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.7, ease: [0.2, 1.1, 0.4, 1] }} style={{ transformOrigin: "top" }}>
            <InviteLetter message={data.message} clubName={club.name} stationery={data.stationery} className="-rotate-[0.5deg]" />

            <section className="scallop mt-7 p-5 sm:p-6" aria-label="About this club">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
                <Art name={club.emblem} className="h-12 w-12 object-contain" />
                <div className="min-w-0">
                  <p className="type-label text-orange">You are invited to</p>
                  <h1 className="text-3xl leading-none font-black break-words">{club.name}</h1>
                </div>
              </div>
              <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                <div><dt className="type-label text-muted-foreground">Organizer</dt><dd>{club.organizer}</dd></div>
                <div><dt className="type-label text-muted-foreground">Gifts</dt><dd>{GIFT_LABELS[club.giftType] ?? club.giftType}</dd></div>
                <div><dt className="type-label text-muted-foreground">Budget</dt><dd>{budget}</dd></div>
                <div><dt className="type-label text-muted-foreground">Join by</dt><dd>{date(club.joinDeadline)}</dd></div>
                <div className="sm:col-span-2"><dt className="type-label text-muted-foreground">Gift exchange</dt><dd>{date(club.exchangeDate)}</dd></div>
              </dl>
            </section>

            <div className="mt-6">
              {data.state === "accepted" ? (
                <p role="status">This invitation has already been answered with a yes. {user ? <Link to="/clubs/$clubId" params={{ clubId: club.id }} className="link-ink">Visit the club</Link> : <Link to="/auth" className="link-ink">Sign in to visit the club</Link>}</p>
              ) : data.state === "declined" ? (
                <p role="status">This invitation was answered with “maybe next Christmas”. Ask {data.signature} for a new one if you changed your mind.</p>
              ) : step === "decline" ? (
                <div className="paper-sheet p-5" role="alertdialog" aria-labelledby="decline-title">
                  <h2 id="decline-title" className="text-2xl font-black">Sit this one out?</h2>
                  <p className="mt-1 text-sm">{data.signature} will see that you passed, and this letter will stop working.</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" className="btn btn-paper btn-sm" disabled={busy} onClick={() => void declineNow()}>Yes, maybe next Christmas</button>
                    <button type="button" autoFocus className="btn btn-red btn-sm" onClick={() => setStep("letter")}>Wait, keep my letter</button>
                  </div>
                </div>
              ) : step === "account" ? (
                <div className="paper-sheet p-5" role="status">
                  <h2 className="text-2xl font-black">One last thing: who shall we put on the list?</h2>
                  <p className="mt-1 text-sm">Create an account or sign in, and you will be brought straight back to move in.{data.addressedTo ? ` This letter was addressed to ${data.addressedTo}, so use that email.` : ""}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link to="/auth" search={{ mode: "signup" }} className="btn btn-red btn-sm">Create my account</Link>
                    <Link to="/auth" className="btn btn-paper btn-sm">Sign in</Link>
                    <button type="button" className="link-ink text-sm" onClick={() => { setWantsToAccept(null); setStep("letter"); }}>Back to the letter</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  <button type="button" className="btn btn-red text-lg" data-sfx="none" disabled={busy} onClick={() => void join()}>{busy ? "Moving you in..." : "Count me in!"}</button>
                  <button type="button" className="btn btn-paper btn-sm" disabled={busy} onClick={() => { setProblem(null); setStep("decline"); }}>Maybe next Christmas</button>
                </div>
              )}
              {problem ? (
                <div role="alert" className="bg-butter/60 border-primary mt-4 border-l-4 px-3 py-2 text-sm">
                  <p>{trouble(problem)}{problem === "email" && data.addressedTo ? ` It was sent to ${data.addressedTo}.` : ""}</p>
                  {problem === "email" && user ? <button type="button" className="link-ink mt-1" onClick={() => { setWantsToAccept(token); rememberDestination(`/invite/${params.token}${params.token === "open" ? `#${token}` : ""}`); void signOut(); }}>Sign out and use the other address</button> : null}
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}

        {step === "declined" ? (
          <motion.div key="declined" className="max-w-md text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} role="status">
            <Art name="postbird" className="anim-drift mx-auto w-28" />
            <h1 className="mt-4 text-4xl leading-tight font-black">Maybe next Christmas, then.</h1>
            <p className="mt-3">The Post Bird will let {data.signature} know. There is always room under our tree if you change your mind.</p>
            <Link to="/" className="btn btn-paper btn-sm mt-6">Have a look around</Link>
          </motion.div>
        ) : null}

        {step === "joined" && joined ? (
          <motion.div key="joined" className="max-w-lg text-center" initial={calm ? false : { scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} role="status">
            <Art name="stella" className="anim-drift mx-auto w-32" />
            <p className="type-label text-orange mt-4">Welcome to {joined.clubName}</p>
            <h1 className="text-primary mt-1 text-5xl leading-[0.92] font-black sm:text-6xl">You’re officially on the nice list.</h1>
            <p className="mt-4">Next, say hello in the club and pick your portrait. Names are drawn once everyone has arrived.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/clubs/$clubId" params={{ clubId: joined.clubId }} className="btn btn-red">See my club</Link>
              <Link to="/passport" className="btn btn-paper">My Christmas Passport</Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Frame>
  );
}
