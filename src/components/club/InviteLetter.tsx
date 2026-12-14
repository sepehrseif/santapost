/** Displays a decorated invitation letter. */
import { Art } from "@/components/Art";
import { PAPERS, SEALS } from "@/content/christmas";

export interface LetterStationery {
  paper: string;
  stamp: string;
  seal: string;
}

/** A wax seal in the colour the organizer chose. */
export function Seal({ id, className = "" }: { id: string; className?: string }) {
  const seal = SEALS.find((s) => s.id === id) ?? SEALS[0];
  return (
    <span
      className={`font-display border-ink/30 flex aspect-square items-center justify-center border-2 font-black ${className}`}
      style={{ background: seal?.color, color: id === "gold" ? "var(--ink)" : "var(--background)", borderRadius: "47% 53% 50% 50% / 52% 48% 53% 47%", boxShadow: "inset -3px -4px 0 color-mix(in oklab, var(--ink) 22%, transparent)" }}
      aria-hidden="true"
    >
      S
    </span>
  );
}

/** The personal invitation, on the stationery the organizer picked. Used for the live preview and for the real letter. */
export function InviteLetter({ message, clubName, stationery, className = "" }: { message: string; clubName: string; stationery: LetterStationery; className?: string }) {
  const paper = PAPERS.find((p) => p.id === stationery.paper) ?? PAPERS[1];
  return (
    <article className={`paper-sheet speckle relative ${className}`} style={{ backgroundColor: paper?.bg, color: paper?.fg }}>
      <div className="airmail h-2" aria-hidden="true" />
      <div className="px-5 pt-4 pb-16 sm:px-8">
        <div className="flex items-start justify-between gap-3 border-b border-dashed border-current/30 pb-3">
          <p className="type-label">Santa’s Surprise Club<br />A private invitation · {clubName || "your club"}</p>
          <Art name={stationery.stamp} alt="" className="w-14 shrink-0 rotate-3" />
        </div>
        <p className="font-hand mt-4 text-[1.45rem] leading-snug break-words whitespace-pre-line sm:text-[1.6rem]">{message}</p>
      </div>
      <Seal id={stationery.seal} className="absolute right-6 bottom-4 w-12 rotate-6 text-2xl" />
      <Art name="st-postmark" className="pointer-events-none absolute bottom-2 left-4 w-20 -rotate-12 opacity-50 mix-blend-multiply" />
    </article>
  );
}
