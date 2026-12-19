/** Introduces the game and sends visitors to the demo or welcome flow. */
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { StartHere } from "@/components/StartHere";
import { useSession } from "@/lib/session";
import { AccountLink } from "@/components/Account";
import { Art } from "@/components/Art";
import { SantaFlight } from "@/components/SantaFlight";
import { Envelope } from "@/components/Envelope";
import { Logo, SoundToggle, useClubChores } from "@/components/Shell";
import { MusicCredits } from "@/components/SoundPanel";
import { BRAND } from "@/content/christmas";
import { actions, useGame } from "@/game/store";
import { useReady } from "@/lib/use-ready";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Santa’s Surprise Club — Give a little mystery. Unwrap a little magic." },
      {
        name: "description",
        content:
          "An illustrated Christmas game: unwrap Santa’s forgotten gift, send a surprise postcard to someone new and grow your own hand-painted tree. Play alone or with friends.",
      },
      { property: "og:title", content: "Santa’s Surprise Club" },
      {
        property: "og:description",
        content: "Give a little mystery. Unwrap a little magic. Play alone or with friends.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { user } = useSession();
  const g = useGame();
  const ready = useReady();
  const navigate = useNavigate();
  useClubChores();
  const returning = ready && g.welcomeClaimed;

  const start = () => {
    if (returning) return void navigate({ to: "/tree" });
    actions.startPlayer();
    void navigate({ to: "/welcome" });
  };
  const demo = () => {
    actions.startDemo();
    void navigate({ to: returning ? "/tree" : "/welcome" });
  };

  if (user) return <StartHere />;

  return (
    <div className="relative mx-auto flex min-h-svh max-w-7xl flex-col overflow-hidden px-5 sm:px-8">
      <SantaFlight />
      <header className="relative z-20 flex items-center justify-between gap-4 py-4">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-4 text-sm sm:gap-6">
          <Link to="/how-it-works" className="link-ink hidden sm:inline">
            How It Works
          </Link>
          <SoundToggle />
          <AccountLink />
        </nav>
      </header>

      <main className="relative z-10 grid flex-1 items-center gap-6 pb-6 lg:grid-cols-[1.150fr_1fr] lg:gap-2">
        <section className="relative">
          <Art
            name="santa"
            alt="Engraved Santa emblem"
            className="w-16 -rotate-6 transition-transform duration-300 hover:rotate-6 sm:w-20"
          />
          <p className="type-label text-orange mt-3">
            The North Pole’s most forgetful post office · est. last Christmas
          </p>
          <h1 className="text-primary mt-2 text-[clamp(3.400rem,8.800vw,7.200rem)] leading-[0.84] font-black">
            <span className="block">Santa’s</span>
            <span className="block -rotate-1 pl-[0.400em] italic">Surprise</span>
            <span className="flex items-center gap-[0.200em]">
              Club <Art name="dec-stars" className="anim-twinkle w-[0.900em]" />
            </span>
          </h1>
          <p className="font-display mt-5 text-2xl leading-tight font-semibold italic sm:text-3xl">
            {BRAND.tagline[0]}
            <br />
            {BRAND.tagline[1]}
          </p>
          <Art name="fl-divider" className="mt-4 w-56" />
          <p className="mt-3 max-w-md text-base sm:text-lg">
            No friends to invite? No problem.{" "}
            <strong>There’s always room under our Christmas tree.</strong> Play alone or bring your
            people.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
            <button type="button" className="btn btn-red text-lg sm:text-xl" onClick={start}>
              {returning ? "Back to My Tree" : "Start Playing"}
            </button>
            <button type="button" className="btn btn-paper" onClick={demo}>
              Try a Demo
            </button>
          </div>
          <Link to="/clubs" className="group mt-5 inline-flex items-center gap-2">
            <Art name="house" className="w-11 transition-transform group-hover:rotate-6" />
            <span className="link-ink">Join a Friend’s Club</span>
          </Link>
          <Link to="/how-it-works" className="link-ink mt-4 block text-sm sm:hidden">
            How It Works
          </Link>
        </section>

        <section
          className="relative mx-auto h-[min(74svh,46rem)] w-full max-w-md lg:max-w-none"
          aria-label="A hand-painted Christmas tree with presents"
        >
          <Art
            name="tree"
            alt="Hand-painted Christmas tree"
            className="absolute bottom-[9%] left-1/2 h-[80%] -translate-x-1/2"
            fetchPriority="high"
          />
          <Art
            name="gifts"
            className="absolute bottom-[4%] left-1/2 w-[78%] max-w-md -translate-x-1/2"
          />
          <Art
            name="fl-curtain"
            className="absolute -top-[2%] left-1/2 w-full max-w-xl -translate-x-1/2"
          />
          <Art name="stella" className="anim-drift absolute top-[22%] left-0 w-[28%] max-w-40" />
          <Art
            name="obj-bird-ornament"
            className="anim-drift absolute top-[34%] right-0 w-[22%] max-w-32 [animation-delay:-2s]"
          />
          <Art
            name="dec-stars"
            className="anim-twinkle absolute top-[44%] left-[4%] w-[9%] [animation-delay:-3s]"
          />
          <button
            type="button"
            onClick={start}
            className="group absolute bottom-[5%] left-0 z-10 w-[40%] max-w-52 -rotate-6 text-left transition-transform hover:-rotate-3"
            aria-label="A mysterious letter with a red wax seal. Open it to start playing."
          >
            <Art
              name="obj-mouse-letter"
              className="anim-peek absolute -top-[38%] -left-[12%] w-[58%]"
            />
            <Envelope className="relative z-10 w-full" to="You" />
            <span className="font-hand bg-background/95 relative z-20 mt-2 block w-fit -rotate-2 rounded-sm px-2 py-1 text-base leading-tight whitespace-nowrap sm:absolute sm:-bottom-7 sm:left-2 sm:mt-0 sm:rotate-2 sm:text-xl">
              psst, a letter for you
            </span>
          </button>
        </section>
      </main>

      <footer className="type-label text-muted-foreground relative z-10 pb-2 text-right">
        <MusicCredits />
      </footer>

      <div
        className="anim-stroll pointer-events-none absolute bottom-1 left-0 z-0 w-16 sm:w-20"
        aria-hidden="true"
      >
        <Art name="pip" className="anim-hop w-full" />
      </div>
    </div>
  );
}
