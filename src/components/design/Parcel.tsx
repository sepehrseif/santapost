/** The wrapping-table parcel: a hand-painted box drawn from a WrapLook, wrapped in stages. */
import { useId, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PIGMENT as P } from "@/content/avatar";
import type { WrapLook } from "@/content/wrapping";

/** 0 bare box · 1 paper · 2 ribbon · 3 bow · 4 tag · 5 seal. */
export type WrapStage = 0 | 1 | 2 | 3 | 4 | 5;

const RIBBON: Record<
  string,
  { fill: string; ink: string; width: number; dash?: string; dashColor?: string }
> = {
  satin: { fill: P.red, ink: P.redInk, width: 13 },
  twine: { fill: P.cream, ink: P.creamInk, width: 5, dash: "4 4", dashColor: P.red },
  string: { fill: "#C8AC80", ink: P.brownInk, width: 4 },
  velvet: { fill: P.forest, ink: P.forestInk, width: 13 },
  gold: { fill: P.butter, ink: P.goldInk, width: 11 },
};
const SEAL: Record<string, { fill: string; ink: string }> = {
  red: { fill: P.red, ink: P.redInk },
  pine: { fill: P.pine, ink: P.forestInk },
  gold: { fill: P.gold, ink: P.goldInk },
  blue: { fill: P.blue, ink: P.blueInk },
};

function star(cx: number, cy: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const k = i % 2 ? r * 0.45 : r;
    return `${(cx + Math.cos(a) * k).toFixed(1)},${(cy + Math.sin(a) * k).toFixed(1)}`;
  }).join(" ");
}

/** Each wrapping paper as an SVG pattern tile. */
function Paper({ id, pid }: { id: string; pid: string }) {
  const tile = (w: number, h: number, children: ReactNode, extra = {}) => (
    <pattern id={pid} width={w} height={h} patternUnits="userSpaceOnUse" {...extra}>
      {children}
    </pattern>
  );
  switch (id) {
    case "pastel":
      return tile(
        48,
        42,
        <>
          <rect width="48" height="42" fill={P.cream} />
          <path
            d="M14 12 c-13 -12 -16 5 -1 2 c-9 8 -3 13 1 1 c4 12 10 7 1 -1 c15 3 12 -14 -1 -2 M13 16 l-4 12 m6 -12 l4 12"
            fill="none"
            stroke={P.pinkInk}
            strokeWidth="0.9"
          />
          <path
            d="M35 20 v4 m-4 3 h8 m-4 -4 v8 M29 8 h6 M32 5 v6"
            fill="none"
            stroke={P.blueInk}
            strokeWidth="0.8"
          />
          <path d="M32 34 l3 -6 l3 6 Z" fill="none" stroke={P.pine} strokeWidth="0.8" />
        </>,
      );
    case "gingham":
      return tile(
        16,
        16,
        <>
          <rect width="16" height="16" fill={P.cream} />
          <rect width="8" height="16" fill={P.red} opacity="0.4" />
          <rect width="16" height="8" fill={P.red} opacity="0.4" />
        </>,
      );
    case "fairisle":
      return tile(
        24,
        24,
        <>
          <rect width="24" height="24" fill={P.red} />
          <path d="M0 6 L6 1 L12 6 L18 1 L24 6" fill="none" stroke={P.cream} strokeWidth="1.600" />
          <circle cx="12" cy="15" r="2.200" fill={P.cream} />
          <circle cx="0" cy="15" r="1.400" fill={P.butter} />
          <circle cx="24" cy="15" r="1.400" fill={P.butter} />
          <path d="M0 22 H24" stroke={P.cream} strokeWidth="1" strokeDasharray="2 2" />
        </>,
      );
    case "holly":
      return tile(
        40,
        40,
        <>
          <rect width="40" height="40" fill={P.cream} />
          <path
            d="M12 12 q-9 -6 -12 1 q5 1 4 5 q5 1 8 -6 Z M12 12 q9 -6 12 1 q-5 1 -4 5 q-5 1 -8 -6 Z"
            fill={P.pine}
          />
          <circle cx="10" cy="13" r="2" fill={P.red} />
          <circle cx="14" cy="13" r="2" fill={P.red} />
          <path d="M32 32 q-6 -4 -8 1 q3 1 3 3 q3 1 5 -4 Z" fill={P.forest} />
          <circle cx="32" cy="33" r="1.600" fill={P.red} />
        </>,
      );
    case "music":
      return tile(
        60,
        34,
        <>
          <rect width="60" height="34" fill={P.parchment} />
          <path
            d="M0 6 H60 M0 10 H60 M0 14 H60 M0 18 H60 M0 22 H60"
            stroke={P.creamInk}
            strokeWidth="0.700"
          />
          <ellipse
            cx="12"
            cy="18"
            rx="2.600"
            ry="1.900"
            fill={P.ink}
            transform="rotate(-20 12 18)"
          />
          <path d="M14.400 17.500 V6" stroke={P.ink} strokeWidth="0.800" />
          <ellipse
            cx="30"
            cy="12"
            rx="2.600"
            ry="1.900"
            fill={P.ink}
            transform="rotate(-20 30 12)"
          />
          <ellipse
            cx="38"
            cy="16"
            rx="2.600"
            ry="1.900"
            fill={P.ink}
            transform="rotate(-20 38 16)"
          />
          <path
            d="M32.400 11.500 V2 H40.400 V15.500"
            fill="none"
            stroke={P.ink}
            strokeWidth="0.800"
          />
          <path d="M50 30 l3 -3 l3 3 l-3 3 Z" fill={P.red} />
        </>,
      );
    case "snowflake":
      return tile(
        30,
        30,
        <>
          <rect width="30" height="30" fill={P.blue} />
          <path
            d="M9 9 h0 M3 9 h12 M6 4 l6 10 M12 4 l-6 10"
            stroke="#FFFDF8"
            strokeWidth="1.200"
            strokeLinecap="round"
          />
          <circle cx="23" cy="23" r="1.600" fill="#FFFDF8" />
          <circle cx="25" cy="7" r="1" fill="#FFFDF8" />
        </>,
      );
    case "starry":
      return tile(
        30,
        30,
        <>
          <rect width="30" height="30" fill={P.forest} />
          <polygon points={star(8, 8, 4.5)} fill={P.gold} />
          <polygon points={star(23, 22, 2.6)} fill={P.butter} />
          <circle cx="24" cy="6" r="0.900" fill={P.butter} />
        </>,
      );
    case "candy":
      return tile(
        14,
        14,
        <>
          <rect width="14" height="14" fill={P.cream} />
          <rect width="5" height="14" fill={P.red} />
        </>,
        { patternTransform: "rotate(40)" },
      );
    default:
      return tile(
        30,
        30,
        <>
          <rect width="30" height="30" fill="#C9A27A" />
          <path
            d="M0 7 q8 -2 15 0 t15 0 M0 21 q8 2 15 0 t15 0"
            fill="none"
            stroke="#B48C63"
            strokeWidth="0.700"
          />
          <circle cx="7" cy="14" r="0.700" fill="#A47B53" />
          <circle cx="22" cy="28" r="0.600" fill="#A47B53" />
        </>,
      );
  }
}

function Bow({ id, r }: { id: string; r: (typeof RIBBON)[string] }) {
  const s = { fill: r.fill, stroke: r.ink, strokeWidth: 1.3, strokeLinejoin: "round" as const };
  switch (id) {
    case "knot":
      return (
        <g fill="none" stroke={r.ink} strokeWidth="3" strokeLinecap="round">
          <path
            d="M135 50 c-14 -14 -26 -4 -12 2 Z M135 50 c14 -14 26 -4 12 2 Z"
            stroke={r.fill}
            strokeWidth="4"
          />
          <path
            d="M135 50 c-4 10 -10 16 -16 22 M135 50 c4 10 8 18 12 24"
            stroke={r.fill}
            strokeWidth="4"
          />
          <circle cx="135" cy="50" r="3" fill={r.ink} stroke="none" />
        </g>
      );
    case "rosette":
      return (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse
              key={i}
              cx="135"
              cy="36"
              rx="5.500"
              ry="12"
              {...s}
              transform={`rotate(${i * 36} 135 48)`}
            />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse
              key={i}
              cx="135"
              cy="41"
              rx="4"
              ry="7"
              {...s}
              transform={`rotate(${i * 45 + 20} 135 48)`}
            />
          ))}
          <circle cx="135" cy="48" r="5" fill={r.ink} />
        </g>
      );
    case "double":
      return (
        <g>
          <path d="M135 50 C112 24 96 40 120 54 Z M135 50 C158 24 174 40 150 54 Z" {...s} />
          <path
            d="M135 50 C118 32 110 44 124 52 Z M135 50 C152 32 160 44 146 52 Z"
            {...s}
            opacity="0.9"
          />
          <path
            d="M131 52 L116 80 L124 77 L127 84 L134 54 M139 52 L152 82 L145 79 L141 86 L136 54"
            {...s}
          />
          <ellipse cx="135" cy="51" rx="6" ry="5" {...s} />
        </g>
      );
    default:
      return (
        <g>
          <path
            d="M131 52 L114 78 L122 76 L124 84 L134 54 M139 52 L156 76 L148 75 L146 83 L136 54"
            {...s}
          />
          <path d="M135 50 C114 26 96 46 124 56 Z M135 50 C156 26 174 46 146 56 Z" {...s} />
          <path
            d="M128 48 q-10 -8 -16 -2 M142 48 q10 -8 16 -2"
            fill="none"
            stroke={r.ink}
            strokeWidth="1"
            opacity="0.6"
          />
          <ellipse cx="135" cy="51" rx="6.500" ry="5.500" {...s} />
        </g>
      );
  }
}

function Sprig({ id }: { id: string }) {
  switch (id) {
    case "holly":
      return (
        <g transform="translate(104 44)">
          <path
            d="M0 0 q-14 -10 -20 0 q7 2 6 8 q8 2 14 -8 Z M0 0 q4 -16 14 -14 q-2 6 2 10 q-6 6 -16 4 Z"
            fill={P.pine}
            stroke={P.forestInk}
            strokeWidth="1"
          />
          <circle cx="-2" cy="2" r="3.400" fill={P.red} />
          <circle cx="4" cy="3" r="3.400" fill={P.red} />
          <circle cx="1" cy="-3" r="3.400" fill={P.coral} />
        </g>
      );
    case "pinecone":
      return (
        <g transform="translate(106 44) rotate(-30)">
          <ellipse
            cx="0"
            cy="0"
            rx="9"
            ry="14"
            fill={P.brown}
            stroke={P.brownInk}
            strokeWidth="1"
          />
          {[-8, -3, 2, 7].map((y) => (
            <path
              key={y}
              d={`M-8 ${y} q8 5 16 0`}
              fill="none"
              stroke={P.brownInk}
              strokeWidth="1"
            />
          ))}
          <path d="M0 -14 q-6 -8 -14 -6" fill="none" stroke={P.pine} strokeWidth="2" />
        </g>
      );
    case "candycane":
      return (
        <g transform="translate(104 40) rotate(-25)">
          <path
            d="M0 26 V0 a7 7 0 0 1 14 0"
            fill="none"
            stroke={P.cream}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M0 26 V0 a7 7 0 0 1 14 0"
            fill="none"
            stroke={P.red}
            strokeWidth="6"
            strokeDasharray="3 4"
          />
        </g>
      );
    case "orange":
      return (
        <g transform="translate(104 44)">
          <rect
            x="-18"
            y="-6"
            width="30"
            height="5"
            rx="2"
            fill={P.brown}
            stroke={P.brownInk}
            strokeWidth="0.800"
            transform="rotate(-20)"
          />
          <rect
            x="-16"
            y="0"
            width="30"
            height="5"
            rx="2"
            fill={P.ginger}
            stroke={P.brownInk}
            strokeWidth="0.800"
            transform="rotate(-10)"
          />
          <circle cx="0" cy="4" r="10" fill="#E99A3D" stroke="#B5651F" strokeWidth="1.200" />
          <circle cx="0" cy="4" r="7" fill="#F4C27A" />
          {Array.from({ length: 6 }, (_, i) => (
            <path
              key={i}
              d="M0 4 V-3"
              stroke="#E99A3D"
              strokeWidth="1"
              transform={`rotate(${i * 60} 0 4)`}
            />
          ))}
        </g>
      );
    default:
      return null;
  }
}

function Tag({
  id,
  seal,
  showSeal,
  to,
  calm,
}: {
  id: string;
  seal: string;
  showSeal: boolean;
  to: string;
  calm: boolean;
}) {
  const ink = SEAL[seal] ?? SEAL["red"]!;
  const body =
    id === "round" ? (
      <circle cx="0" cy="24" r="20" />
    ) : id === "star" ? (
      <polygon points={star(0, 28, 26)} />
    ) : (
      <path d="M-15 8 L-7 -2 H7 L15 8 V50 H-15 Z" />
    );
  const emblem =
    seal === "pine" ? (
      <path d="M0 -6 L-5 3 H5 Z M0 -2 L-6 6 H6 Z" fill={ink.ink} />
    ) : seal === "gold" ? (
      <>
        <path
          d="M0 0 q-7 -5 -8 1 q4 1 3 3 q4 1 5 -4 Z M0 0 q7 -5 8 1 q-4 1 -3 3 q-4 1 -5 -4 Z"
          fill={ink.ink}
        />
        <circle cx="0" cy="1" r="2" fill={ink.ink} />
      </>
    ) : seal === "blue" ? (
      <path
        d="M-6 0 h12 M-3 -5 l6 10 M3 -5 l-6 10"
        stroke={ink.ink}
        strokeWidth="1.600"
        strokeLinecap="round"
      />
    ) : (
      <polygon points={star(0, 0, 6)} fill={ink.ink} />
    );
  return (
    <g>
      <g fill={P.parchment} stroke={P.creamInk} strokeWidth="1.300" strokeLinejoin="round">
        {body}
      </g>
      <circle cx="0" cy={id === "star" ? 12 : 5} r="2.500" fill={P.cream} stroke={P.creamInk} />
      <text
        x="0"
        y={id === "star" ? 30 : 25}
        textAnchor="middle"
        fontFamily="var(--font-hand)"
        fontSize="8"
        fill={P.ink}
      >
        {to}
      </text>
      {showSeal ? (
        <motion.g
          initial={calm ? false : { scale: 2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: calm ? 0 : 0.25, ease: "easeIn" }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          <g transform={`translate(0 ${id === "star" ? 40 : 38})`}>
            <path
              d="M-9 -2 a9 9 0 1 1 3 7 l-2 4 l-1 -4 Z"
              fill={ink.fill}
              stroke={ink.ink}
              strokeWidth="1"
            />
            <circle
              cx="0"
              cy="0"
              r="6"
              fill="none"
              stroke={ink.ink}
              strokeWidth="0.800"
              opacity="0.6"
            />
            {emblem}
          </g>
        </motion.g>
      ) : null}
    </g>
  );
}

type Props = {
  look: WrapLook;
  stage?: WrapStage;
  calm?: boolean;
  title?: string;
  to?: string;
  className?: string;
};

export function Parcel({
  look,
  stage = 5,
  calm = false,
  title,
  to = "To you",
  className = "",
}: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const r = RIBBON[look.ribbon] ?? RIBBON["satin"]!;
  const pid = `${uid}p`;
  const t = (d: number, delay = 0) => (calm ? { duration: 0 } : { duration: d, delay });
  const band = (d: string, i: number) => (
    <g key={d}>
      <motion.path
        d={d}
        fill="none"
        stroke={r.ink}
        strokeWidth={r.width + 2}
        initial={calm ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={t(0.35, i * 0.08)}
      />
      <motion.path
        d={d}
        fill="none"
        stroke={r.fill}
        strokeWidth={r.width}
        initial={calm ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={t(0.35, i * 0.08)}
      />
      {r.dash ? (
        <motion.path
          d={d}
          fill="none"
          stroke={r.dashColor}
          strokeWidth={r.width}
          strokeDasharray={r.dash}
          initial={calm ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={t(0.2, i * 0.08 + 0.3)}
        />
      ) : null}
    </g>
  );
  const FRONT = "M40 62 L208 60 L210 190 L41 191 Z";
  const TOP = "M40 62 L62 40 L230 39 L208 60 Z";
  const SIDE = "M208 60 L230 39 L231 168 L210 190 Z";
  return (
    <svg
      viewBox="0 0 260 230"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <Paper id={look.paper} pid={pid} />
        <clipPath id={`${uid}front`}>
          <path d={FRONT} />
        </clipPath>
        <clipPath id={`${uid}top`}>
          <path d={TOP} />
        </clipPath>
        <clipPath id={`${uid}side`}>
          <path d={SIDE} />
        </clipPath>
        <filter id={`${uid}g`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.035"
            numOctaves="2"
            seed="4"
            result="w"
          />
          <feDisplacementMap in="SourceGraphic" in2="w" scale="2.200" />
        </filter>
      </defs>
      <ellipse cx="135" cy="200" rx="104" ry="9" fill={P.ink} opacity="0.12" />
      <g filter={`url(#${uid}g)`}>
        {/* the bare cardboard box */}
        <g stroke={P.brownInk} strokeWidth="1.400" strokeLinejoin="round">
          <path d={FRONT} fill="#C79A6B" />
          <path d={TOP} fill="#D8AE80" />
          <path d={SIDE} fill="#A97E52" />
          <path d="M51 51 L219 50" stroke="#A97E52" fill="none" />
        </g>
        <AnimatePresence initial={false}>
          {stage >= 1 ? (
            <motion.g
              key="paper"
              initial={calm ? false : { opacity: 0 }}
              exit={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={t(0.4)}
              stroke={P.ink}
              strokeWidth="1.400"
              strokeLinejoin="round"
            >
              <path d={FRONT} fill={`url(#${pid})`} />
              <path d={TOP} fill={`url(#${pid})`} />
              <path d={SIDE} fill={`url(#${pid})`} />
              <path d={TOP} fill="#FFFDF8" opacity="0.18" stroke="none" />
              <path d={SIDE} fill={P.ink} opacity="0.2" stroke="none" />
              <path
                d="M40 186 L120 190 L210 186"
                fill="none"
                stroke={P.ink}
                strokeWidth="0.800"
                opacity="0.4"
              />
            </motion.g>
          ) : null}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          {stage >= 2 ? (
            <motion.g
              key="ribbon"
              exit={calm ? { opacity: 0 } : { y: -24, rotate: -8, opacity: 0 }}
              transition={t(0.35)}
              style={{ transformOrigin: "135px 51px" }}
            >
              {/* Each band is clipped to its box face, so no ribbon sticks into the air. */}
              <g strokeLinecap="butt" clipPath={`url(#${uid}front)`}>
                {["M124 60 L125 192", "M39 126 H211"].map(band)}
              </g>
              <g strokeLinecap="butt" clipPath={`url(#${uid}top)`}>
                {["M124 61 L146 39", "M50 51 L220 50"].map(band)}
              </g>
              <g strokeLinecap="butt" clipPath={`url(#${uid}side)`}>
                {band("M208 126 L232 102", 1)}
              </g>
              {stage >= 3 ? (
                <motion.g
                  initial={calm ? false : { scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={
                    calm ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 24 }
                  }
                  style={{ transformOrigin: "135px 51px" }}
                >
                  <Sprig id={look.sprig} />
                  <Bow id={look.bow} r={r} />
                </motion.g>
              ) : null}
              {stage >= 4 ? (
                <motion.g
                  initial={calm ? false : { rotate: -12, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={
                    calm ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 22 }
                  }
                  style={{ transformOrigin: "140px 52px" }}
                >
                  <path
                    d="M138 54 C150 80 170 88 182 104"
                    fill="none"
                    stroke={P.creamInk}
                    strokeWidth="1.200"
                  />
                  <g transform="translate(184 100) rotate(-10)">
                    <Tag id={look.tag} seal={look.seal} showSeal={stage >= 5} to={to} calm={calm} />
                  </g>
                </motion.g>
              ) : null}
            </motion.g>
          ) : null}
        </AnimatePresence>
      </g>
    </svg>
  );
}
