/** Draws a player's hand-inked portrait from a look record. All artwork is original vector drawing. */
import { useId, type ReactNode } from "react";
import { Art } from "@/components/Art";
import { CHARACTER_LOOKS, HAIR_COLORS, PIGMENT as P, SKINS, type AvatarLook } from "@/content/avatar";

const inkCoordinate = (value: number) => Number(value.toFixed(3));
const CROPS = { full: "0 0 200 240", head: "22 2 156 172", chest: "16 150 168 92" };
const BODY = "M24 246 C24 208 48 188 80 183 Q100 197 120 183 C152 188 176 208 176 246 Z";
const PART = "M56 110 C52 78 74 58 100 58 C126 58 148 78 144 110 C140 92 124 76 100 70 C76 76 60 92 56 110 Z";
/** Hats that sit on top of the head hide a top knot underneath. */
const COVERING = ["bobble", "santa", "beret", "crown", "elf", "pudding"];

function star(cx: number, cy: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return `${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d).toFixed(1)}`;
  }).join(" ");
}
function heart(x: number, y: number, s: number) {
  return `M${x} ${y + s * 0.9} C${x - s * 1.3} ${y} ${x - s * 0.5} ${y - s * 0.8} ${x} ${y - s * 0.1} C${x + s * 0.5} ${y - s * 0.8} ${x + s * 1.3} ${y} ${x} ${y + s * 0.9} Z`;
}
const range = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const zigzag = (y: number, h: number) => `M20 ${y} ` + range(28, 180, 8).map((x, i) => `L${x} ${i % 2 ? y : y - h}`).join(" ");

function Jumper({ id, clip }: { id: string; clip: string }) {
  const snow = [[40, 212], [62, 230], [84, 214], [118, 214], [140, 230], [160, 212], [100, 236]] as const;
  const looks: Record<string, { base: string; ink: string; trim: string; art: ReactNode }> = {
    fairisle: { base: P.cream, ink: P.creamInk, trim: P.red, art: <>
      <path d={zigzag(206, 5)} fill="none" stroke={P.red} strokeWidth="1.6" />
      {range(30, 172, 14).map((x) => <path key={x} d={`M${x} 213 l6 7 l-6 7 l-6 -7 Z`} fill={P.navy} />)}
      {range(37, 165, 14).map((x) => <circle key={x} cx={x} cy="220" r="1.6" fill={P.red} />)}
      <path d="M20 233 H180" stroke={P.blue} strokeWidth="3" />
    </> },
    tree: { base: P.red, ink: P.redInk, trim: P.forest, art: <>
      {snow.slice(0, 6).map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill={P.cream} />)}
      <path d="M100 206 L88 222 H112 Z M100 216 L83 238 H117 Z" fill={P.pine} stroke={P.forestInk} strokeWidth="1" />
      <polygon points={star(100, 204, 4.5)} fill={P.gold} />
      <circle cx="94" cy="231" r="1.7" fill={P.pink} /><circle cx="105" cy="226" r="1.7" fill={P.butter} /><circle cx="108" cy="234" r="1.7" fill={P.cream} />
      <path d={zigzag(244, 5)} fill="none" stroke={P.cream} strokeWidth="1.6" />
    </> },
    baubles: { base: P.forest, ink: P.forestInk, trim: P.blue, art: <>
      <path d="M26 204 Q62 226 100 210 Q138 226 174 204" fill="none" stroke={P.cream} strokeWidth="1.5" />
      {([[44, 222, P.pink], [66, 229, P.gold], [86, 226, P.blue], [114, 226, P.pink], [134, 229, P.gold], [156, 222, P.blue]] as const).map(([x, y, c]) => <g key={x}><path d={`M${x} ${y - 11} V${y - 5}`} stroke={P.cream} strokeWidth="1" /><circle cx={x} cy={y} r="5.5" fill={c} /></g>)}
    </> },
    stripes: { base: P.pink, ink: P.pinkInk, trim: P.forest, art: <>
      {range(196, 244, 12).map((y) => <path key={y} d={`M20 ${y} q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0`} fill="none" stroke={P.red} strokeWidth="4" />)}
      {range(202, 244, 12).map((y) => <path key={y} d={`M20 ${y} H180`} stroke={P.cream} strokeWidth="1" />)}
    </> },
    snow: { base: P.blue, ink: P.blueInk, trim: P.cream, art: <>
      {snow.map(([x, y]) => <path key={`${x}${y}`} d={`M${x - 5} ${y} h10 M${x - 3} ${y - 4} l6 8 M${x + 3} ${y - 4} l-6 8`} stroke={P.cream} strokeWidth="1.5" strokeLinecap="round" />)}
      <path d={zigzag(246, 5)} fill="none" stroke={P.navy} strokeWidth="1.6" />
    </> },
    hearts: { base: P.butter, ink: P.goldInk, trim: P.pink, art: <>
      {range(34, 170, 16).map((x) => <path key={x} d={heart(x, 214, 5)} fill={P.red} />)}
      <path d={zigzag(232, 5)} fill="none" stroke={P.cream} strokeWidth="2" />
      <path d="M20 238 H180" stroke={P.brown} strokeWidth="1.5" strokeDasharray="2 4" />
    </> },
    ginger: { base: P.forest, ink: P.forestInk, trim: P.gold, art: <>
      <path d="M20 232 H180 V250 H20 Z" fill={P.red} />
      <path d={zigzag(232, 4)} fill="none" stroke={P.cream} strokeWidth="1.4" />
      {[42, 62, 138, 158].map((x) => <circle key={x} cx={x} cy={x % 40 < 10 ? 214 : 222} r="1.8" fill={P.cream} />)}
      <g fill={P.ginger} stroke={P.brownInk} strokeWidth="1">
        <path d="M86 219 Q100 214 114 219 L113 224 Q106 223 105 226 L109 240 L103 241 L100 233 L97 241 L91 240 L95 226 Q94 223 87 224 Z" />
        <circle cx="100" cy="212" r="6.5" />
      </g>
      <circle cx="98" cy="211" r="0.9" fill={P.ink} /><circle cx="102" cy="211" r="0.9" fill={P.ink} />
      <path d="M97 214 q3 2.500 6 0" fill="none" stroke={P.cream} strokeWidth="1" /><circle cx="100" cy="224" r="1.1" fill={P.red} />
    </> },
    cardigan: { base: P.cream, ink: P.creamInk, trim: P.pink, art: <>
      <path d="M20 224 H180 V236 H20 Z" fill={P.blue} />
      {range(28, 176, 9).map((x) => <circle key={x} cx={x} cy="230" r="1.5" fill={P.cream} />)}
      {[40, 56, 72, 128, 144, 160].map((x) => <path key={x} d={heart(x, 211, 4)} fill={P.red} />)}
      <path d="M93 192 V246 M107 192 V246" stroke={P.creamInk} strokeWidth="1.2" />
      <circle cx="100" cy="212" r="3" fill={P.red} /><circle cx="100" cy="230" r="3" fill={P.red} />
    </> },
    reindeer: { base: P.red, ink: P.redInk, trim: P.cream, art: <>
      {snow.slice(0, 6).map(([x, y]) => <path key={x} d={`M${x - 4} ${y} h8 M${x} ${y - 4} v8`} stroke={P.cream} strokeWidth="1.4" strokeLinecap="round" />)}
      <path d="M93 210 C90 202 84 198 80 192 M86 200 C82 200 79 198 76 196 M107 210 C110 202 116 198 120 192 M114 200 C118 200 121 198 124 196" fill="none" stroke={P.cream} strokeWidth="2.400" strokeLinecap="round" />
      <ellipse cx="100" cy="220" rx="11" ry="12" fill={P.ginger} stroke={P.brownInk} strokeWidth="1" />
      <ellipse cx="88" cy="210" rx="4" ry="2.400" fill={P.ginger} transform="rotate(-30 88 210)" /><ellipse cx="112" cy="210" rx="4" ry="2.400" fill={P.ginger} transform="rotate(30 112 210)" />
      <circle cx="96" cy="216" r="1.200" fill={P.ink} /><circle cx="104" cy="216" r="1.200" fill={P.ink} />
      <circle cx="100" cy="227" r="3.600" fill={P.coral} stroke={P.redInk} strokeWidth="0.8" />
      <path d={zigzag(244, 5)} fill="none" stroke={P.cream} strokeWidth="1.6" />
    </> },
    presents: { base: P.forest, ink: P.forestInk, trim: P.red, art: <>
      {([[30, P.red, P.butter], [52, P.butter, P.red], [74, P.blue, P.cream], [104, P.cream, P.red], [126, P.red, P.cream], [148, P.butter, P.forestInk], [166, P.blue, P.red]] as const).map(([x, c, r], i) => {
        const h = i % 2 ? 14 : 18;
        return <g key={x}><rect x={x - 8} y={232 - h} width="16" height={h} fill={c} stroke={P.forestInk} strokeWidth="0.8" /><path d={`M${x} ${232 - h} V232 M${x - 8} ${232 - h / 2} H${x + 8}`} stroke={r} strokeWidth="2" /><path d={`M${x} ${232 - h} q-5 -5 -6 0 q3 2 6 0 q5 -5 6 0 q-3 2 -6 0`} fill="none" stroke={r} strokeWidth="1.400" /></g>;
      })}
      <path d="M20 233 H180" stroke={P.cream} strokeWidth="2" />
      {[44, 96, 140].map((x) => <polygon key={x} points={star(x, 202, 3)} fill={P.gold} />)}
    </> },
  };
  const j = looks[id] ?? looks["fairisle"]!;
  return (
    <g>
      <path d={BODY} fill={j.base} />
      <g clipPath={`url(#${clip})`}>
        {j.art}
        {/* Knit rows: faint stitches so every jumper reads as wool. */}
        {range(192, 244, 9).map((y) => <path key={y} d={`M22 ${y} H178`} stroke={j.ink} strokeWidth="0.7" strokeDasharray="1.5 5" opacity="0.45" />)}
      </g>
      <path d={BODY} fill="none" stroke={j.ink} strokeWidth="1.6" />
      <path d="M77 181 Q100 204 123 181 L128 187 Q100 215 72 187 Z" fill={j.trim} stroke={j.ink} strokeWidth="1.3" />
      {range(80, 120, 8).map((x) => <path key={x} d={`M${x} ${193 + (10 - Math.abs(100 - x) / 2)} l${(100 - x) / 10} 6`} stroke={j.ink} strokeWidth="0.9" opacity="0.6" />)}
    </g>
  );
}

function Hat({ id }: { id: string }) {
  switch (id) {
    case "bobble": return <g>
      <path d="M52 84 C46 30 154 30 148 84 Z" fill={P.red} stroke={P.redInk} strokeWidth="1.6" />
      <path d="M58 66 l7 -7 l7 7 l7 -7 l7 7 l7 -7 l7 7 l7 -7 l7 7 l7 -7 l7 7 l7 -7 l7 7" fill="none" stroke={P.cream} strokeWidth="1.8" />
      <path d="M48 78 Q100 64 152 78 L152 95 Q100 81 48 95 Z" fill={P.cream} stroke={P.creamInk} strokeWidth="1.4" />
      {range(58, 142, 12).map((x) => <path key={x} d={`M${x} ${78 - (1 - ((x - 100) / 52) ** 2) * 6} v13`} stroke={P.creamInk} strokeWidth="1" />)}
      <circle cx="100" cy="36" r="13" fill={P.cream} stroke={P.creamInk} strokeWidth="1.4" />
      <path d="M94 32 l4 4 M103 30 l-2 6 M106 40 l-5 -1 M95 41 l4 -2" stroke={P.creamInk} strokeWidth="1" />
    </g>;
    case "santa": return <g>
      <path d="M54 82 C54 44 94 22 130 42 C154 56 166 80 168 102 L156 100 C152 84 150 80 147 84 Z" fill={P.red} stroke={P.redInk} strokeWidth="1.6" />
      <path d="M48 78 Q100 64 152 78 L152 95 Q100 81 48 95 Z" fill={P.cream} stroke={P.creamInk} strokeWidth="1.4" />
      <circle cx="164" cy="108" r="10" fill={P.cream} stroke={P.creamInk} strokeWidth="1.4" />
    </g>;
    case "antlers": return <g fill="none" strokeLinecap="round">
      <path d="M58 92 C58 50 142 50 142 92" stroke={P.forest} strokeWidth="4" />
      <g stroke={P.brown} strokeWidth="5.500">
        <path d="M74 62 C68 46 62 36 52 24 M68 46 C60 46 54 43 46 38 M62 36 C64 30 66 24 65 16" />
        <path d="M126 62 C132 46 138 36 148 24 M132 46 C140 46 146 43 154 38 M138 36 C136 30 134 24 135 16" />
      </g>
      <circle cx="100" cy="60" r="5" fill={P.red} stroke={P.redInk} strokeWidth="1" />
    </g>;
    case "earmuffs": return <g>
      <path d="M53 110 C48 40 152 40 147 110" fill="none" stroke={P.forest} strokeWidth="5" strokeLinecap="round" />
      {[54, 146].map((x) => <g key={x}><circle cx={x} cy="116" r="15" fill={P.pink} stroke={P.pinkInk} strokeWidth="1.5" /><path d={`M${x - 6} 112 l4 4 M${x + 3} 108 l-2 6 M${x + 5} 120 l-5 -1 M${x - 5} 122 l4 -2`} stroke={P.pinkInk} strokeWidth="1" /></g>)}
    </g>;
    case "beret": return <g>
      <path d="M52 82 C40 50 96 32 138 44 C164 52 162 80 142 86 C112 74 82 76 52 82 Z" fill={P.blue} stroke={P.blueInk} strokeWidth="1.6" />
      <path d="M104 40 q2 -8 7 -9" fill="none" stroke={P.blueInk} strokeWidth="2.500" strokeLinecap="round" />
      <path d="M70 66 q30 -14 62 -6" fill="none" stroke={P.blueInk} strokeWidth="1" opacity="0.6" />
    </g>;
    case "crown": return <g>
      <path d="M59 84 L55 46 L74 64 L88 38 L100 62 L112 38 L126 64 L145 46 L141 84 Q100 72 59 84 Z" fill={P.gold} stroke={P.goldInk} strokeWidth="1.6" strokeLinejoin="round" />
      {[72, 100, 128].map((x) => <circle key={x} cx={x} cy={x === 100 ? 70 : 73} r="2.600" fill={P.red} />)}
      {[86, 114].map((x) => <circle key={x} cx={x} cy="71" r="2" fill={P.pink} />)}
    </g>;
    case "elf": return <g>
      <path d="M52 84 C58 56 94 28 130 20 C150 16 166 24 172 40 C160 34 148 36 140 46 C138 60 144 72 148 84 Z" fill={P.forest} stroke={P.forestInk} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M84 50 q20 -10 40 -14" fill="none" stroke={P.pine} strokeWidth="1.400" />
      <path d="M48 78 Q100 66 152 78 L152 90 L145 98 L138 88 L130 96 L122 86 L114 94 L106 85 L98 93 L90 85 L82 94 L74 86 L66 96 L58 88 L48 96 Z" fill={P.red} stroke={P.redInk} strokeWidth="1.400" strokeLinejoin="round" />
      <circle cx="172" cy="46" r="6.500" fill={P.gold} stroke={P.goldInk} strokeWidth="1.200" /><path d="M168 48 h8" stroke={P.goldInk} strokeWidth="1" />
    </g>;
    case "wreath": return <g>
      {range(196, 344, 12).map((a, i) => {
        const r = (a * Math.PI) / 180;
        const x = inkCoordinate(100 + Math.cos(r) * 47), y = inkCoordinate(98 + Math.sin(r) * 38);
        return <ellipse key={a} cx={x} cy={y} rx="9.500" ry="4.500" fill={i % 2 ? P.pine : P.forest} stroke={P.forestInk} strokeWidth="0.8" transform={`rotate(${a + 90 + (i % 2 ? 25 : -25)} ${x} ${y})`} />;
      })}
      {range(208, 340, 22).map((a) => <circle key={a} cx={inkCoordinate(100 + Math.cos((a * Math.PI) / 180) * 47)} cy={inkCoordinate(98 + Math.sin((a * Math.PI) / 180) * 38 - 3)} r="3" fill={P.red} stroke={P.redInk} strokeWidth="0.7" />)}
    </g>;
    case "pudding": return <g>
      <path d="M60 82 C56 36 144 36 140 82 Q100 90 60 82 Z" fill={P.brown} stroke={P.brownInk} strokeWidth="1.600" />
      {([[74, 74], [90, 80], [112, 78], [128, 72], [100, 70]] as const).map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.800" fill={P.brownInk} />)}
      <path d="M64 58 C78 38 122 38 136 58 Q131 67 125 61 Q120 71 112 63 Q104 73 96 63 Q88 71 81 62 Q72 68 64 58 Z" fill={P.cream} stroke={P.creamInk} strokeWidth="1.200" />
      <path d="M100 42 q-12 -10 -20 -4 q4 3 3 7 q8 2 17 -3 Z M100 42 q12 -10 20 -4 q-4 3 -3 7 q-8 2 -17 -3 Z" fill={P.pine} stroke={P.forestInk} strokeWidth="1" />
      <circle cx="96" cy="40" r="3.200" fill={P.red} /><circle cx="104" cy="40" r="3.200" fill={P.red} /><circle cx="100" cy="35" r="3.200" fill={P.coral} />
    </g>;
    default: return null;
  }
}

/** The scene painted behind the portrait. Drawn first so everything else sits on top. */
function Backdrop({ id }: { id: string }) {
  const flakes = [[24, 30], [58, 18], [150, 22], [178, 50], [30, 92], [172, 120], [18, 150], [184, 170], [42, 196], [164, 80], [120, 12], [80, 34]] as const;
  switch (id) {
    case "snow": return <g>
      <rect x="-10" y="-10" width="220" height="260" fill={P.sky} />
      {flakes.map(([x, y], i) => i % 3 ? <circle key={i} cx={x} cy={y} r={i % 2 ? 2.400 : 1.600} fill="#FFFDF8" /> : <path key={i} d={`M${x - 6} ${y} h12 M${x - 3} ${y - 5} l6 10 M${x + 3} ${y - 5} l-6 10`} stroke="#FFFDF8" strokeWidth="1.800" strokeLinecap="round" />)}
    </g>;
    case "wreath": return <g>
      <rect x="-10" y="-10" width="220" height="260" fill={P.parchment} />
      {range(0, 348, 12).map((a, i) => {
        const r = (a * Math.PI) / 180;
        const x = inkCoordinate(100 + Math.cos(r) * 80), y = inkCoordinate(112 + Math.sin(r) * 80);
        return <ellipse key={a} cx={x} cy={y} rx="14" ry="6" fill={i % 2 ? P.pine : P.forest} transform={`rotate(${a + 90 + (i % 2 ? 30 : -30)} ${x} ${y})`} />;
      })}
      {range(6, 354, 30).map((a) => <circle key={a} cx={inkCoordinate(100 + Math.cos((a * Math.PI) / 180) * 80)} cy={inkCoordinate(112 + Math.sin((a * Math.PI) / 180) * 80)} r="4" fill={P.red} />)}
      <path d="M34 58 C18 42 12 58 24 64 C14 72 26 82 34 66 Z M34 58 C50 42 56 58 44 64 C54 72 42 82 34 66 Z" fill={P.red} stroke={P.redInk} strokeWidth="1.200" />
    </g>;
    case "lights": return <g>
      <rect x="-10" y="-10" width="220" height="260" fill={P.night} />
      {([[30, 120], [168, 150], [150, 96], [46, 70], [176, 26]] as const).map(([x, y]) => <polygon key={x} points={star(x, y, 3.500)} fill={P.butter} opacity="0.8" />)}
      <path d="M-6 18 Q50 46 100 26 Q150 46 206 18" fill="none" stroke={P.forestInk} strokeWidth="1.600" />
      {([[14, 26], [40, 35], [68, 36], [100, 27], [132, 36], [160, 35], [186, 26]] as const).map(([x, y], i) => (
        <g key={x} transform={`rotate(${i % 2 ? 12 : -12} ${x} ${y})`}>
          <rect x={x - 2.500} y={y - 1} width="5" height="4" fill={P.goldInk} />
          <ellipse cx={x} cy={y + 9} rx="4.500" ry="7" fill={[P.red, P.butter, P.blue, P.pink][i % 4]} />
        </g>
      ))}
    </g>;
    case "pines": return <g>
      <rect x="-10" y="-10" width="220" height="260" fill={P.sky} />
      {([[22, 140, 1], [178, 132, 1.1], [44, 170, 0.8], [158, 172, 0.8]] as const).map(([x, y, k]) => (
        <g key={x}>
          <path d={`M${x} ${y - 70 * k} L${x - 26 * k} ${y} H${x + 26 * k} Z`} fill={P.forest} />
          <path d={`M${x} ${y - 70 * k} L${x - 10 * k} ${y - 44 * k} Q${x} ${y - 48 * k} ${x + 10 * k} ${y - 44 * k} Z M${x - 18 * k} ${y - 22 * k} Q${x} ${y - 28 * k} ${x + 18 * k} ${y - 22 * k}`} fill="#FFFDF8" stroke="#FFFDF8" strokeWidth="2" />
        </g>
      ))}
      {flakes.slice(0, 8).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.800" fill="#FFFDF8" />)}
    </g>;
    default: return <rect x="-10" y="-10" width="220" height="260" fill="var(--paper)" />;
  }
}

/** A compact background-only colour sample; the portrait stays in the main preview. */
export function PortraitBackdrop({ id, className }: { id: string; className?: string }) {
  return <svg viewBox="0 0 200 240" aria-hidden="true" className={className}><Backdrop id={id} /></svg>;
}

function Glasses({ id }: { id: string }) {
  const lens = { fill: P.cream, fillOpacity: 0.28, strokeWidth: 2.2 };
  const arms = (c: string) => <path d="M71 110 L58 108 M129 110 L142 108 M96.500 110 Q100 106 103.500 110" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" />;
  switch (id) {
    case "round": return <g stroke={P.forest}>{arms(P.forest)}<circle cx="84" cy="112" r="12.500" {...lens} /><circle cx="116" cy="112" r="12.500" {...lens} /></g>;
    case "square": return <g stroke={P.navy}>{arms(P.navy)}<rect x="71" y="101" width="25.500" height="21" rx="5" {...lens} /><rect x="103.500" y="101" width="25.500" height="21" rx="5" {...lens} /></g>;
    case "cat": return <g stroke={P.red}>{arms(P.red)}
      <path d="M66 99 Q84 99 97 104 Q98 122 84 123 Q71 122 71 106 Z" {...lens} />
      <path d="M134 99 Q116 99 103 104 Q102 122 116 123 Q129 122 129 106 Z" {...lens} />
    </g>;
    case "half": return <g stroke={P.goldInk}><path d="M73 117 L60 112 M127 117 L140 112 M94 119 Q100 116 106 119" fill="none" strokeWidth="1.800" strokeLinecap="round" /><ellipse cx="84" cy="119" rx="10.500" ry="6.500" {...lens} strokeWidth="1.8" /><ellipse cx="116" cy="119" rx="10.500" ry="6.500" {...lens} strokeWidth="1.8" /></g>;
    default: return null;
  }
}

type Props = { look: AvatarLook; crop?: keyof typeof CROPS; title?: string; className?: string };

/** A portrait bust. Decorative unless `title` is given. `crop` frames the head or the jumper for option swatches. */
export function Portrait({ look, crop = "full", title, className }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const character = CHARACTER_LOOKS.find((item) => item.id === look.character);
  if (character) return (
    <span role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} className={`relative block overflow-hidden ${crop === "head" ? "aspect-square" : "aspect-[5/6]"} ${className ?? ""}`}>
      <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full"><Backdrop id={look.backdrop} /></svg>
      <Art name={character.id} className="absolute inset-0 h-full w-full object-contain p-[8%]" />
    </span>
  );
  const skin = SKINS.find((s) => s.id === look.skin) ?? SKINS[1]!;
  const hair = HAIR_COLORS.find((h) => h.id === look.hairColor) ?? HAIR_COLORS[0]!;
  const has = (id: string) => look.extras.includes(id);
  const H = { fill: hair.fill, stroke: hair.ink, strokeWidth: 1.5, strokeLinejoin: "round" as const };
  const face = { fill: "none", stroke: skin.ink, strokeWidth: 1.8, strokeLinecap: "round" as const };
  const eye = look.skin === "s6" || look.skin === "s5" ? "#1E1512" : P.ink;
  const style = look.hair;
  const angular = look.face === "angular";
  const topKnot = style === "bun" && !COVERING.includes(look.hat);
  const frontPart = style === "long" || style === "bun" || style === "braids";
  const braid = (side: 1 | -1) => (
    <g>
      {range(0, 4, 1).map((i) => <ellipse key={i} cx={100 + side * (45 + i * 1.5)} cy={150 + i * 13} rx="8.500" ry="9" {...H} />)}
      <path d={`M${100 + side * 51} 214 l-9 9 l9 -2 l9 2 Z`} fill={P.red} stroke={P.redInk} strokeWidth="1" />
    </g>
  );
  return (
    <svg viewBox={CROPS[crop]} className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Wobbles every edge a little and adds paper tooth, so flat shapes read as gouache and ink. */}
        <filter id={`${uid}i`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale="2.600" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="1.100" numOctaves="2" seed="9" result="t" />
          <feColorMatrix in="t" type="matrix" values="0 0 0 0 0.350  0 0 0 0 0.250  0 0 0 0 0.200  0 0 0 -1.100 0.640" result="g" />
          <feComposite in="g" in2="d" operator="in" result="gi" />
          <feBlend in="gi" in2="d" mode="multiply" />
        </filter>
        <clipPath id={`${uid}b`}><path d={BODY} /></clipPath>
      </defs>
      <g filter={`url(#${uid}i)`}>
        <Backdrop id={look.backdrop} />
        {has("mistletoe") ? <g transform="translate(-75 -2) scale(1.5)">
          <path d="M150 -2 V30" stroke={P.redInk} strokeWidth="1.200" />
          <path d="M150 30 q-14 -4 -18 6 q10 4 18 -6 Z M150 30 q14 -4 18 6 q-10 4 -18 6 Z M150 30 q-6 10 -2 18 q6 -8 2 -18 Z" fill="#9DB07A" stroke={P.pine} strokeWidth="1" />
          {([[146, 34], [153, 35], [149, 39]] as const).map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.400" fill="#FFFDF8" stroke={P.creamInk} strokeWidth="0.6" />)}
          <path d="M150 28 c-8 -8 -12 -2 -6 1 c-6 2 -2 8 6 -1 Z M150 28 c8 -8 12 -2 6 1 c6 2 2 8 -6 -1 Z" fill={P.red} />
        </g> : null}
        {/* Hair behind the head */}
        {style === "braids" ? <g {...H}>
          <path d="M58 93 C46 111 47 137 52 153 L63 154 C60 137 59 119 66 103 Z" />
          <path d="M142 93 C154 111 153 137 148 153 L137 154 C140 137 141 119 134 103 Z" />
        </g> : null}
        {style === "bob" ? <path d="M50 156 C40 96 58 54 100 54 C142 54 160 96 150 156 Q139 167 128 154 L72 154 Q61 167 50 156 Z" {...H} /> : null}
        {style === "long" ? <path d="M44 216 C28 150 40 56 100 54 C160 56 172 150 156 216 Z" {...H} /> : null}
        {style === "curls" ? range(150, 390, 24).map((a) => <circle key={a} cx={inkCoordinate(100 + Math.cos((a * Math.PI) / 180) * 45)} cy={inkCoordinate(104 + Math.sin((a * Math.PI) / 180) * 45)} r="16" {...H} />) : null}
        {style === "puffs" ? <><circle cx="55" cy="72" r="23" {...H} /><circle cx="145" cy="72" r="23" {...H} /></> : null}
        {topKnot ? <><circle cx="100" cy="48" r="17" {...H} /><path d="M90 44 q10 -8 20 0 M92 54 q8 -5 16 0" fill="none" stroke={hair.ink} strokeWidth="1" /></> : null}

        <Jumper id={look.jumper} clip={`${uid}b`} />
        <path d="M87 150 L86 185 Q100 197 114 185 L113 150 Z" fill={skin.fill} stroke={skin.ink} strokeWidth="1.4" />
        <path d="M87 160 Q100 172 113 160 L113 152 L87 152 Z" fill={skin.ink} opacity="0.28" />

        {has("scarf") ? <g>
          <path d="M114 196 L131 194 L136 236 L117 238 Z" fill={P.blue} stroke={P.blueInk} strokeWidth="1.4" />
          <path d="M116 212 l17 -2 M117 224 l17 -2" stroke={P.cream} strokeWidth="3" />
          <path d="M119 238 v6 M124 237 v6 M129 237 v6 M134 236 v6" stroke={P.blueInk} strokeWidth="1.3" />
          <path d="M68 176 Q100 198 132 176 L137 194 Q100 220 63 194 Z" fill={P.blue} stroke={P.blueInk} strokeWidth="1.4" />
          <path d="M67 184 Q100 208 133 184" fill="none" stroke={P.cream} strokeWidth="3.500" />
        </g> : null}
        {style === "braids" ? <>{braid(1)}{braid(-1)}</> : null}

        {/* Head */}
        <circle cx="57" cy="116" r="7.500" fill={skin.fill} stroke={skin.ink} strokeWidth="1.4" />
        <circle cx="143" cy="116" r="7.500" fill={skin.fill} stroke={skin.ink} strokeWidth="1.4" />
        {angular ? <path d="M58 108 C56 82 75 66 100 66 C125 66 144 82 142 108 L140 135 Q136 148 121 157 L109 162 Q100 166 91 162 L79 157 Q64 148 60 135 Z" fill={skin.fill} stroke={skin.ink} strokeWidth="1.6" /> : <ellipse cx="100" cy="112" rx={look.face === "round" ? 45 : 43} ry={look.face === "round" ? 43 : 46} fill={skin.fill} stroke={skin.ink} strokeWidth="1.6" />}
        <circle cx="72" cy="129" r="8.500" fill={skin.cheek} opacity={angular ? 0.22 : 0.5} />
        <circle cx="128" cy="129" r="8.500" fill={skin.cheek} opacity={angular ? 0.22 : 0.5} />
        {has("freckles") ? <g fill={skin.ink}>{([[68, 124], [74, 127], [70, 131], [126, 127], [132, 124], [130, 131], [96, 121], [104, 121]] as const).map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.1" />)}</g> : null}
        {has("beard") ? <path d="M58 124 C60 162 82 174 100 174 C118 174 140 162 142 124 C136 138 124 142 114 133 Q100 128 86 133 C76 142 64 138 58 124 Z" {...H} /> : null}
        {has("moustache") && !has("beard") ? <path d="M84 131 Q93 125 100 130 Q107 125 116 131 Q107 138 100 133 Q93 138 84 131 Z" {...H} /> : null}

        {/* Face */}
        <path d="M100 113 q-4 9 -1 11 q2 1.500 5 0" {...face} strokeWidth="1.5" />
        {look.mood === "wow" ? <><circle cx="84" cy="112" r="4.200" fill={eye} /><circle cx="116" cy="112" r="4.200" fill={eye} /><path d="M77 97 q7 -5 13 -2 M110 95 q7 -3 13 2" {...face} stroke={hair.ink} /><ellipse cx="100" cy="141" rx="4.500" ry="5.500" fill={P.redInk} /></> : null}
        {look.mood === "smile" ? <><circle cx="84" cy="112" r="3.400" fill={eye} /><circle cx="116" cy="112" r="3.400" fill={eye} /><path d="M78 101 q6 -3 12 -1 M110 100 q6 -2 12 1" {...face} stroke={hair.ink} /><path d="M89 137 Q100 147 111 137" {...face} stroke={P.redInk} strokeWidth="2" /></> : null}
        {look.mood === "grin" ? <><path d="M78 113 q6 -7 12 0 M110 113 q6 -7 12 0" {...face} stroke={eye} strokeWidth="2.400" /><path d="M78 101 q6 -4 12 -2 M110 99 q6 -2 12 2" {...face} stroke={hair.ink} /><path d="M86 135 Q100 139 114 135 Q110 152 100 152 Q90 152 86 135 Z" fill={P.redInk} /><path d="M89 136.500 Q100 140 111 136.500 L110 140 Q100 143 90 140 Z" fill={P.cream} /></> : null}
        {look.mood === "wink" ? <><circle cx="84" cy="112" r="3.400" fill={eye} /><path d="M110 113 q6 -6 12 0" {...face} stroke={eye} strokeWidth="2.400" /><path d="M78 99 q6 -4 12 -1 M110 102 q6 -2 12 0" {...face} stroke={hair.ink} /><path d="M90 137 Q102 148 113 134" {...face} stroke={P.redInk} strokeWidth="2" /></> : null}
        {look.mood === "cosy" ? <><path d="M78 111 q6 6 12 0 M110 111 q6 6 12 0" {...face} stroke={eye} strokeWidth="2.200" /><path d="M78 102 q6 -2 12 0 M110 102 q6 -2 12 0" {...face} stroke={hair.ink} /><path d="M92 138 Q100 144 108 138" {...face} stroke={P.redInk} strokeWidth="2" /></> : null}


        {angular ? <path d="M77 100 q7 -4 14 -2 M109 98 q7 -2 14 2" fill="none" stroke={hair.ink} strokeWidth="3" strokeLinecap="round" /> : null}
        {has("stubble") && !has("beard") ? <g fill={hair.ink} opacity="0.7">
          {([[69, 139], [74, 145], [80, 149], [87, 154], [95, 157], [104, 157], [113, 154], [120, 149], [126, 145], [131, 139], [76, 136], [83, 145], [91, 149], [100, 152], [109, 149], [117, 145], [124, 136]] as const).map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y} l1 2`} stroke={hair.ink} strokeWidth="1.2" strokeLinecap="round" />)}
        </g> : null}

        {/* Hair in front of the head */}
        {style === "quiff" ? <g {...H}>
          <path d="M56 110 L55 87 C55 68 70 57 87 58 C96 39 117 47 128 55 Q145 62 146 86 L143 110 L135 91 L132 81 C113 91 88 83 80 74 L66 91 Z" />
          <path d="M84 67 Q106 77 128 67 M92 57 Q111 64 125 59" fill="none" stroke={hair.ink} strokeWidth="1" opacity="0.65" />
        </g> : null}
        {style === "sidepart" ? <g {...H}>
          <path d="M56 111 L54 91 C52 67 74 56 100 57 C128 55 146 72 146 94 L143 111 L136 91 L125 75 Q105 91 69 84 L64 96 Z" />
          <path d="M124 66 L127 77 M72 72 Q93 77 115 68" fill="none" stroke={hair.ink} strokeWidth="1.2" />
        </g> : null}
        {style === "buzz" ? <g>
          <path d="M57 110 C51 84 68 61 100 61 C132 61 149 84 143 110 L137 93 Q100 76 63 93 Z" fill={hair.fill} stroke={hair.ink} strokeWidth="1.5" />
          <path d="M65 85 l2 -5 M77 77 l1 -5 M90 73 v-5 M103 73 v-5 M116 77 l-1 -5 M130 85 l-2 -5" stroke={hair.ink} strokeWidth="1.6" strokeLinecap="round" />
        </g> : null}
        {style === "shortcurls" ? <g {...H}>
          <path d="M57 111 L55 87 Q59 61 100 62 Q141 61 145 87 L143 111 L135 94 Q100 76 65 94 Z" />
          {([[65, 81], [75, 70], [89, 65], [103, 64], [117, 68], [130, 73], [137, 83]] as const).map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" />)}
        </g> : null}
        {style === "bob" ? <><path d="M56 106 C52 76 76 60 100 60 C124 60 148 76 144 106 C141 97 137 92 132 90 C122 95 110 95 100 92 C90 95 78 95 68 90 C63 92 59 97 56 106 Z" {...H} /><path d="M84 66 q-3 14 -1 26 M100 64 v28 M116 66 q3 14 1 26" fill="none" stroke={hair.ink} strokeWidth="1" opacity="0.7" /></> : null}
        {style === "crop" ? <><path d="M55 108 C50 72 74 56 102 56 C130 56 150 74 145 108 C143 98 139 90 134 86 C112 93 86 87 74 74 C64 82 58 94 55 108 Z" {...H} /><path d="M82 64 q14 14 40 16 M96 60 q12 10 30 12" fill="none" stroke={hair.ink} strokeWidth="1" opacity="0.7" /></> : null}
        {style === "curls" ? range(62, 138, 12.6).map((x, i) => <circle key={x} cx={x} cy={84 - (1 - ((x - 100) / 40) ** 2) * 12 + (i % 2) * 2} r="10.500" {...H} />) : null}
        {style === "puffs" ? <path d="M56 106 C54 78 76 60 100 60 C124 60 146 78 144 106 C138 90 122 81 100 81 C78 81 62 90 56 106 Z" {...H} /> : null}
        {frontPart ? <><path d={PART} {...H} /><path d="M100 58 v12" stroke={hair.ink} strokeWidth="1.2" /></> : null}

        {has("nose") ? <><circle cx="100" cy="121" r="6.500" fill={P.red} stroke={P.redInk} strokeWidth="1" /><circle cx="98" cy="119" r="1.800" fill="#FFFDF8" opacity="0.8" /></> : null}
        {has("snowflakes") && style !== "none" ? ([[66, 78], [128, 72], [146, 100], [56, 100], [100, 62]] as const).map(([x, y]) => <path key={x} d={`M${x - 4} ${y} h8 M${x - 2} ${y - 3.500} l4 7 M${x + 2} ${y - 3.500} l-4 7`} stroke="#FFFDF8" strokeWidth="1.500" strokeLinecap="round" />) : null}
        <Glasses id={look.glasses} />
        <Hat id={look.hat} />
        {has("earrings") ? <><polygon points={star(57, 131, 5.5)} fill={P.gold} stroke={P.goldInk} strokeWidth="0.8" /><polygon points={star(143, 131, 5.5)} fill={P.gold} stroke={P.goldInk} strokeWidth="0.8" /></> : null}
        {has("bow") ? <g fill={P.pink} stroke={P.redInk} strokeWidth="1.3" strokeLinejoin="round">
          <path d="M100 200 C88 188 78 190 80 200 C78 210 88 212 100 202 Z M100 200 C112 188 122 190 120 200 C122 210 112 212 100 202 Z" />
          <path d="M97 203 L90 220 L96 217 L99 205 Z M103 203 L110 220 L104 217 L101 205 Z" />
          <circle cx="100" cy="201" r="3.600" fill={P.red} />
        </g> : null}
        {has("tinsel") ? <g>
          <path d="M28 214 Q62 238 100 222 Q138 238 172 214" fill="none" stroke={P.goldInk} strokeWidth="6" strokeLinecap="round" />
          <path d="M28 214 Q62 238 100 222 Q138 238 172 214" fill="none" stroke={P.butter} strokeWidth="4" strokeDasharray="2 3" strokeLinecap="round" />
          {([[60, 228], [100, 222], [140, 228]] as const).map(([x, y]) => <polygon key={x} points={star(x, y + 7, 4)} fill={P.gold} stroke={P.goldInk} strokeWidth="0.6" />)}
        </g> : null}
        {has("bells") ? <g>
          <path d="M76 186 Q100 206 124 186" fill="none" stroke={P.red} strokeWidth="4.500" strokeLinecap="round" />
          {([[84, 195], [100, 200], [116, 195]] as const).map(([x, y]) => <g key={x}><circle cx={x} cy={y + 4} r="5" fill={P.gold} stroke={P.goldInk} strokeWidth="1" /><path d={`M${x - 3} ${y + 5} h6`} stroke={P.goldInk} strokeWidth="1" /><circle cx={x} cy={y + 7} r="1" fill={P.goldInk} /></g>)}
        </g> : null}
        {has("cocoa") ? <g strokeLinejoin="round" transform="translate(-6 -16)">
          <path d="M136 218 q12 0 12 9 q0 9 -12 8" fill="none" stroke={P.creamInk} strokeWidth="3" />
          <path d="M106 212 H138 L135 244 H109 Z" fill={P.cream} stroke={P.creamInk} strokeWidth="1.400" />
          <ellipse cx="122" cy="213" rx="16" ry="3.500" fill={P.brown} stroke={P.creamInk} strokeWidth="1" />
          <rect x="114" y="208" width="6" height="5" rx="1.500" fill="#FFFDF8" /><rect x="123" y="209" width="5" height="4" rx="1.500" fill="#FFFDF8" />
          <path d={heart(122, 228, 4)} fill={P.red} />
          <path d="M116 204 q-4 -6 0 -11 M126 203 q4 -6 0 -11" fill="none" stroke={P.creamInk} strokeWidth="1.200" opacity="0.7" strokeLinecap="round" />
          <ellipse cx="104" cy="230" rx="7" ry="9" fill={P.red} stroke={P.redInk} strokeWidth="1.200" />
          <ellipse cx="140" cy="232" rx="7" ry="9" fill={P.red} stroke={P.redInk} strokeWidth="1.200" />
        </g> : null}
        {has("holly") ? <g>
          <path d="M60 216 q-10 -2 -12 -10 q4 2 6 0 q0 -4 4 -5 q2 4 6 3 q-1 5 2 8 Z M62 216 q10 -3 14 4 q-4 0 -5 3 q-4 -1 -6 2 q-3 -3 -6 -2 q2 -4 3 -7 Z" fill={P.pine} stroke={P.forestInk} strokeWidth="1" />
          <circle cx="60" cy="217" r="2.800" fill={P.red} /><circle cx="65" cy="214" r="2.800" fill={P.red} /><circle cx="63" cy="220" r="2.800" fill={P.coral} />
        </g> : null}
      </g>
    </svg>
  );
}
