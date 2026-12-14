/** Draws the envelope and wax seal used for letters. */
import type { ReactNode } from "react";
import { Art } from "./Art";

/** A slightly crooked envelope: stamps, an overdue mark and a wax seal. */
export function Envelope({ to = "You (yes, you)", seal, className = "", overdue = true, note = "somewhere cosy, hopefully" }: { to?: string; seal?: ReactNode; className?: string; overdue?: boolean; note?: string }) {
  return (
    <div className={`@container paper-sheet bg-parchment relative aspect-[3/2] ${className}`} style={{ clipPath: "polygon(0.500% 1%, 99.400% 0, 100% 98.600%, 0 100%)" }}>
      <svg viewBox="0 0 300 200" className="text-ink/45 absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none">
        <path d="M2 3 150 112 298 2M2 198 108 82M298 198 192 82" fill="none" stroke="currentColor" strokeWidth="1.500" />
      </svg>
      <div className="absolute top-[6%] right-[4%] flex w-[30%] gap-[4%]">
        <Art name="st-helper" className="w-1/2 -rotate-3" />
        <Art name="st-collector" className="w-1/2 rotate-2" />
      </div>
      {overdue ? <Art name="st-overdue" className="absolute top-[9%] left-[5%] w-[36%] -rotate-12 mix-blend-multiply" /> : <Art name="st-postmark" className="absolute top-[7%] left-[6%] w-[26%] -rotate-12 opacity-70 mix-blend-multiply" />}
      <div className="absolute bottom-[8%] left-[7%]">
        <p className="font-type text-[2.600cqw] opacity-70">DELIVER TO</p>
        <p className="font-hand text-[7cqw] leading-none">{to}</p>
        <p className="font-hand text-[4.500cqw] leading-none opacity-80">{note}</p>
      </div>
      <div className="absolute top-[56%] left-1/2 w-[19%] -translate-x-1/2 -translate-y-1/2">{seal ?? <WaxSeal />}</div>
    </div>
  );
}

export function WaxSeal() {
  return (
    <span className="bg-primary text-primary-foreground font-display border-ink/30 flex aspect-square w-full items-center justify-center border-2 text-[9cqw] font-black" style={{ borderRadius: "47% 53% 50% 50% / 52% 48% 53% 47%", boxShadow: "inset -3px -4px 0 color-mix(in oklab, var(--ink) 22%, transparent)" }}>
      S
    </span>
  );
}
