/** A decorative ink arrow; its tip sits just above the welcome seal. */
export function SealOpeningArrow({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false" className={className} fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M77 9 C23 3 19 34 47 43 C72 51 68 70 48 86 M34 71 L48 86 L63 72" />
  </svg>;
}

/** Original lightweight ink motifs inspired by reference sheets 14–17, never copied from their artwork. */
export function FestiveInk({ kind, wide = false, className = "" }: { kind: "garland" | "theatre" | "pastel" | "ornaments"; wide?: boolean; className?: string }) {
  return <svg viewBox={kind === "garland" && wide ? "-168 0 696 104" : "0 0 360 104"} aria-hidden="true" data-testid={`ink-${kind}`} className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {kind === "garland" ? <>
      {wide ? <>
        {/* Continue the original swags to small gold pins, so the ends feel attached. */}
        <path d="M-160 10 Q-78 87 8 10 M352 8 Q438 85 520 10" stroke="var(--primary)" strokeWidth="2" />
        <path d="M-160 24 Q-78 101 8 24 M352 22 Q438 99 520 24" stroke="var(--frost)" strokeWidth="4" strokeDasharray="1 9" />
        {[-160, 520].map((x) => <circle key={x} cx={x} cy="10" r="3" fill="var(--butter)" stroke="var(--primary)" strokeWidth="1" />)}
        {[-78, 438].map((x) => <path key={x} transform={`translate(${x} 49)`} d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill="var(--butter)" stroke="var(--butter)" strokeWidth="1.7" />)}
      </> : <>
        <circle cx="8" cy="10" r="3" fill="var(--butter)" stroke="var(--primary)" strokeWidth="1" />
        <circle cx="352" cy="8" r="3" fill="var(--butter)" stroke="var(--primary)" strokeWidth="1" />
      </>}
      <path d="M8 10 Q90 87 176 12 Q260 84 352 8" stroke="var(--primary)" strokeWidth="2" />
      <path d="M8 24 Q92 101 176 26 Q262 98 352 22" stroke="var(--frost)" strokeWidth="4" strokeDasharray="1 9" />
      {[38, 112, 222, 316].map((x) => <g key={x} transform={`translate(${x} ${x % 3 ? 45 : 40})`} stroke="var(--butter)" strokeWidth="1.7"><path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill="var(--butter)" /></g>)}
      <path d="M178 15 v32 m0 -3 c-28 -24 -29 5 -2 2 c-10 14 -12 24 -17 28 m19 -30 c28 -24 29 5 2 2 c10 14 12 24 17 28" stroke="var(--primary)" strokeWidth="1.7" />
    </> : kind === "theatre" ? <>
      <path d="M8 8 H352 M8 8 Q54 50 90 8 M90 8 Q180 62 270 8 M270 8 Q306 50 352 8" stroke="var(--primary)" strokeWidth="2" />
      <path d="M8 8 V82 L30 74 L38 82 L48 76 L48 34 M352 8 V82 L330 74 L322 82 L312 76 L312 34" fill="var(--primary)" stroke="var(--primary)" />
      <path d="M15 17 V69 M26 24 V68 M338 17 V69 M327 24 V68" stroke="var(--butter)" />
      <g transform="translate(169 30)" stroke="var(--forest)" strokeWidth="1.3">
        <path d="M0 0 H22 V13 H0 Z" fill="var(--frost)" /><path d="M2 13 H20 V30 H2 Z" fill="var(--paper)" /><path d="M-3 31 H25 V54 H-3 Z" fill="var(--primary)" /><path d="M3 54 V68 H9 V54 M14 54 V68 H20 V54" /><path d="M-3 36 H-10 V56 M25 36 H32 V56 M3 42 H19 M11 33 V52" stroke="var(--butter)" /><path d="M6 20 h1 m8 0 h1 M7 25 h8 M3 68 H-1 M20 68 H24" />
      </g>
      <path d="M89 66 h34 v17 H89 Z M89 66 q17 -10 34 0 M94 68 l7 13 l7 -13 l7 13 l5 -13 M101 51 l21 10 M99 55 l20 -12" stroke="var(--blue-ink)" strokeWidth="1.5" />
      <path d="M254 49 c-23 -23 -27 -1 -5 1 c-18 9 -4 24 5 1 c9 23 23 8 5 -1 c22 2 18 -24 -5 -1 M252 54 l-12 25 m17 -25 l12 25" stroke="var(--blue-ink)" strokeWidth="1.8" />
    </> : kind === "pastel" ? <>
      <path d="M8 74 Q180 83 352 74" stroke="var(--frost)" />
      <g stroke="var(--pink)" strokeWidth="1.5"><path d="M47 27 c-28 -29 -32 5 -3 3 c-20 9 -6 23 3 1 c9 22 23 8 3 -1 c29 2 25 -32 -3 -3 M46 32 l-9 28 m14 -28 l9 28 M246 48 h29 v26 h-29 Z M242 48 l19 -17 l18 17 M258 61 h6 v13" /></g>
      <path d="M104 74 l4 -33 h24 l4 33 Z M110 39 q-12 -21 -19 -22 m25 22 q1 -29 -6 -32 m13 32 q14 -21 24 -22 M110 35 q-13 -2 -12 -10 q10 0 12 10 M124 31 q-1 -10 10 -11 q2 8 -10 11" stroke="var(--pine)" strokeWidth="1.5" />
      <path d="M166 57 c-18 -6 -17 -31 2 -32 c19 -1 23 23 8 31 l-5 9 l-5 -8 Z M170 66 v13 M166 79 h9 M206 68 h23 v-16 h-23 Z M211 48 v4 m12 -4 v4 M203 74 h30" stroke="var(--butter)" strokeWidth="1.5" />
      <path d="M300 18 v28 m-10 2 q10 -13 20 0 v16 h-20 Z M293 51 h14 M295 66 q5 6 10 0" stroke="var(--frost)" strokeWidth="1.7" />
    </> : <>
      <path d="M8 9 Q176 30 352 7" stroke="var(--pine)" strokeWidth="1.5" />
      <path d="M64 16 v22 M174 20 v17 M284 15 v25" stroke="var(--primary)" />
      <ellipse cx="64" cy="59" rx="19" ry="23" stroke="var(--blue-ink)" strokeWidth="1.6" />
      <path d="M49 47 l26 17 M47 57 l25 17 M52 39 l23 15" stroke="var(--blue-ink)" />
      <path d="M174 44 c-22 -23 -40 9 0 33 c40 -24 22 -56 0 -33 Z" stroke="var(--primary)" strokeWidth="1.6" /><path d="M169 48 v20 m9 -23 v20" stroke="var(--primary)" />
      <circle cx="284" cy="61" r="21" stroke="var(--forest)" strokeWidth="1.6" /><path d="M284 40 l8 11 l-8 11 l-8 -11 Z M271 53 l8 11 l-8 11 l-8 -11 Z M297 53 l8 11 l-8 11 l-8 -11 Z M284 64 l8 11 l-8 8 l-8 -8 Z" fill="var(--forest)" />
      <path d="M64 33 c-20 -14 -18 6 0 2 c18 4 20 -16 0 -2 M174 34 c-20 -14 -18 6 0 2 c18 4 20 -16 0 -2 M284 37 c-20 -14 -18 6 0 2 c18 4 20 -16 0 -2" stroke="var(--primary)" strokeWidth="1.4" />
    </>}
  </svg>;
}
