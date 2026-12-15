/** Rubber-stamp postmarks and perforated collectible stamps shared by the design previews. */
import { useId } from "react";
import { Art } from "@/components/Art";

/** A round ink cancellation mark with text around the rim. Colour follows `currentColor`. */
export function InkStamp({ top, bottom, center, className = "" }: { top: string; bottom: string; center: string; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <path id={`${uid}t`} d="M24 60 A36 36 0 0 1 96 60" />
        <path id={`${uid}b`} d="M16 60 A44 44 0 0 0 104 60" />
        <filter id={`${uid}f`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.100" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" result="s" />
          <feTurbulence type="fractalNoise" baseFrequency="0.05" seed="2" result="w" />
          <feDisplacementMap in="s" in2="w" scale="2.500" />
        </filter>
      </defs>
      <g filter={`url(#${uid}f)`} fill="currentColor" stroke="currentColor">
        <circle cx="60" cy="60" r="56" fill="none" strokeWidth="3.500" />
        <circle cx="60" cy="60" r="46" fill="none" strokeWidth="1.500" />
        <path d="M26 49 H94 M26 71 H94" strokeWidth="1.500" />
        <text fontFamily="var(--font-type)" fontSize="10" letterSpacing="1.200" stroke="none">
          <textPath href={`#${uid}t`} startOffset="50%" textAnchor="middle">{top}</textPath>
        </text>
        <text fontFamily="var(--font-type)" fontSize="10" letterSpacing="1.200" stroke="none">
          <textPath href={`#${uid}b`} startOffset="50%" textAnchor="middle">{bottom}</textPath>
        </text>
        <text x="60" y="65.500" fontFamily="var(--font-type)" fontSize="15" textAnchor="middle" stroke="none">{center}</text>
      </g>
    </svg>
  );
}

/** A perforated collectible stamp: painted vignette, face value and post office line. */
export function CollectStamp({ art, value, office, className = "" }: { art: string; value: string; office: string; className?: string }) {
  return (
    <div className={`stamp-lift ${className}`}>
      <div className="stamp-paper @container">
        <div className="relative border border-[color-mix(in_oklab,var(--ink)_20%,transparent)] p-[5%]">
          <Art name={art} width={360} height={360} loading="lazy" className="block aspect-square w-full object-cover" />
          <span className="absolute left-[8%] top-[6%] font-display text-[13cqw] font-semibold leading-none text-primary">{value}</span>
          <span className="mt-[4%] block text-center font-type text-[7.5cqw] uppercase leading-none tracking-[0.12em] text-foreground/80">{office}</span>
        </div>
      </div>
    </div>
  );
}
