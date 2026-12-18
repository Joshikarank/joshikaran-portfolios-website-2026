"use client";

/**
 * 2D stand-ins for the 3D scenes, shown on phones instead of WebGL. Plain SVG in the
 * theme's colours: they cost no download beyond this file and stay light on battery.
 * Where a scene was driven by scroll, its stand-in is too.
 */
import { motion, useTransform, type MotionValue } from "framer-motion";

const svg = "h-full w-full";

/** Hero: UI → API → DB and AI/ML, with data flowing along the pipes. */
export function FlatStack() {
  return (
    <svg viewBox="0 0 360 300" className={svg} preserveAspectRatio="xMidYMid meet">
      {/* Pipes */}
      <g className="fill-none stroke-foreground/20" strokeWidth={2}>
        <path d="M110 92 L180 150" />
        <path d="M180 150 L100 222" />
        <path d="M180 150 L265 222" />
      </g>
      <g className="flat-flow fill-none stroke-volt" strokeWidth={2.5} strokeLinecap="round">
        <path d="M110 92 L180 150" />
        <path d="M180 150 L100 222" />
        <path d="M180 150 L265 222" />
      </g>

      {/* UI: a browser window */}
      <g transform="translate(40 34)">
        <rect width="140" height="84" rx="10" className="fill-card stroke-foreground/30" strokeWidth={1.5} />
        <path d="M0 18 H140" className="stroke-foreground/20" strokeWidth={1.5} />
        {[12, 24, 36].map((x, i) => (
          <circle key={x} cx={x} cy={9} r={3} className={i === 0 ? "fill-[#ff5f57]" : i === 1 ? "fill-[#febc2e]" : "fill-[#28c840]"} />
        ))}
        <rect x="14" y="30" width="62" height="8" rx="4" className="fill-foreground/70" />
        <rect x="14" y="44" width="92" height="5" rx="2.5" className="fill-foreground/20" />
        <rect x="14" y="54" width="74" height="5" rx="2.5" className="fill-foreground/20" />
        <rect x="14" y="66" width="38" height="11" rx="5.5" className="flat-pulse fill-volt" />
      </g>

      {/* API: hexagon hub */}
      <g transform="translate(180 150)">
        <circle r="34" className="flat-pulse fill-volt/10" />
        <path d="M0 -26 L22.5 -13 L22.5 13 L0 26 L-22.5 13 L-22.5 -13 Z" className="fill-card stroke-volt" strokeWidth={2} />
        <text y="4" textAnchor="middle" className="fill-foreground font-mono text-[10px] font-semibold">
          API
        </text>
      </g>

      {/* DB: a cylinder filling up */}
      <g transform="translate(100 232)">
        <path d="M-32 -22 V22 A32 9 0 0 0 32 22 V-22" className="fill-card stroke-foreground/30" strokeWidth={1.5} />
        <path d="M-30 4 V21 A30 8 0 0 0 30 21 V4 A30 8 0 0 1 -30 4 Z" className="flat-pulse fill-volt/60" />
        <ellipse rx="32" ry="9" cy="-22" className="fill-card stroke-foreground/30" strokeWidth={1.5} />
        <text y="48" textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
          DB
        </text>
      </g>

      {/* AI/ML: a small neural net */}
      <g transform="translate(265 232)">
        {[-18, 0, 18].flatMap((y1) =>
          [-26, -9, 9, 26].map((y2) => <path key={`${y1}${y2}`} d={`M-34 ${y1} L0 ${y2 * 0.8}`} className="stroke-foreground/15" strokeWidth={1} />)
        )}
        {[-26, -9, 9, 26].flatMap((y1) =>
          [-10, 10].map((y2) => <path key={`b${y1}${y2}`} d={`M0 ${y1 * 0.8} L34 ${y2}`} className="stroke-foreground/15" strokeWidth={1} />)
        )}
        {[-18, 0, 18].map((y) => (
          <circle key={`i${y}`} cx={-34} cy={y} r={5} className="fill-foreground/60" />
        ))}
        {[-26, -9, 9, 26].map((y, i) => (
          <circle key={`h${y}`} cx={0} cy={y * 0.8} r={5} className="flat-blink fill-volt" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
        {[-10, 10].map((y) => (
          <circle key={`o${y}`} cx={34} cy={y} r={5} className="fill-foreground/60" />
        ))}
        <text y="48" textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
          AI/ML
        </text>
      </g>
    </svg>
  );
}

const BLADES = ["API", "CORE", "AI", "SEARCH"];

/** Experience: one monolith slab splits into four service blades as you scroll. */
export function FlatBlades({ progress }: { progress: MotionValue<number> }) {
  const spread = useTransform(progress, [0.2, 0.55], [0, 1]);
  return (
    <svg viewBox="0 0 360 300" className={svg} preserveAspectRatio="xMidYMid meet">
      {BLADES.map((label, i) => (
        <Blade key={label} label={label} i={i} spread={spread} />
      ))}
    </svg>
  );
}

function Blade({ label, i, spread }: { label: string; i: number; spread: MotionValue<number> }) {
  const off = i - (BLADES.length - 1) / 2;
  const y = useTransform(spread, (s) => 150 + off * (34 + s * 26) - 17);
  const x = useTransform(spread, (s) => 60 + (i % 2 ? 1 : -1) * s * 10);
  const tag = useTransform(spread, [0.4, 1], [0, 1]);
  return (
    <motion.g style={{ x, y }}>
      <rect width="240" height="34" rx="8" className="fill-card stroke-foreground/30" strokeWidth={1.5} />
      {Array.from({ length: 8 }, (_, k) => (
        <rect key={k} x={92 + k * 9} y={11} width={4} height={12} rx={2} className="fill-foreground/15" />
      ))}
      <circle cx={18} cy={17} r={4} className="flat-blink fill-volt" style={{ animationDelay: `${i * 0.3}s` }} />
      <circle cx={31} cy={17} r={4} className="fill-foreground/25" />
      <motion.text style={{ opacity: tag }} x={226} y={21} textAnchor="end" className="fill-foreground font-mono text-[11px] font-semibold">
        {label}
      </motion.text>
    </motion.g>
  );
}

/** A fixed pseudo-random price series for the candles. */
const CANDLES = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let price = 150;
  return Array.from({ length: 9 }, () => {
    const open = price;
    price += (rnd() - 0.42) * 60;
    const close = price;
    return { open, close, hi: Math.max(open, close) + rnd() * 18, lo: Math.min(open, close) - rnd() * 18 };
  });
})();

/** Project: market candles. */
export function FlatCandles() {
  const bars = CANDLES;
  const y = (v: number) => 260 - v;
  return (
    <svg viewBox="0 0 360 300" className={svg} preserveAspectRatio="xMidYMid meet">
      {[60, 110, 160, 210].map((g) => (
        <path key={g} d={`M30 ${g} H330`} className="stroke-foreground/10" strokeDasharray="3 5" />
      ))}
      {bars.map((b, i) => {
        const up = b.close >= b.open;
        const x = 48 + i * 33;
        return (
          <g key={i} className={up ? "fill-volt stroke-volt" : "fill-foreground/25 stroke-foreground/40"}>
            <path d={`M${x} ${y(b.hi)} V${y(b.lo)}`} strokeWidth={2} />
            <rect x={x - 9} y={y(Math.max(b.open, b.close))} width={18} height={Math.max(4, Math.abs(b.close - b.open))} rx={3} strokeWidth={0} />
          </g>
        );
      })}
    </svg>
  );
}

/** Project: a circuit board with a flagged defect. */
export function FlatPcb() {
  return (
    <svg viewBox="0 0 360 300" className={svg} preserveAspectRatio="xMidYMid meet">
      <rect x="40" y="40" width="280" height="220" rx="16" className="fill-card stroke-foreground/30" strokeWidth={1.5} />
      {[
        [58, 58],
        [302, 58],
        [58, 242],
        [302, 242],
      ].map(([cx, cy]) => (
        <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={6} className="fill-none stroke-foreground/30" strokeWidth={1.5} />
      ))}
      <g className="fill-none stroke-foreground/25" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M140 120 H95 V80" />
        <path d="M140 150 H80 V200 H110" />
        <path d="M220 120 H270 V90" />
        <path d="M220 165 H260 V215" />
        <path d="M180 190 V230 H140" />
      </g>
      <g className="flat-flow fill-none stroke-volt" strokeWidth={2} strokeLinecap="round">
        <path d="M140 150 H80 V200 H110" />
        <path d="M220 120 H270 V90" />
      </g>
      <rect x="140" y="105" width="80" height="85" rx="8" className="fill-foreground/80" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} className="fill-foreground/40">
          <rect x={150 + i * 11} y={97} width={5} height={8} rx={1} />
          <rect x={150 + i * 11} y={190} width={5} height={8} rx={1} />
        </g>
      ))}
      <rect x="104" y="208" width="22" height="14" rx="3" className="fill-foreground/30" />
      <rect x="248" y="70" width="14" height="22" rx="3" className="fill-foreground/30" />
      <circle cx="268" cy="196" r="20" className="flat-ring fill-none stroke-[#ff5a2a]" strokeWidth={2.5} />
      <circle cx="268" cy="196" r="5" className="fill-[#ff5a2a]" />
    </svg>
  );
}

/** Project: documents flow into a vector store. */
export function FlatRag() {
  return (
    <svg viewBox="0 0 360 300" className={svg} preserveAspectRatio="xMidYMid meet">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${46 + i * 14} ${62 + i * 18})`}>
          <path d="M0 0 H68 L88 20 V118 H0 Z" className="fill-card stroke-foreground/30" strokeWidth={1.5} />
          <path d="M68 0 V20 H88" className="fill-none stroke-foreground/30" strokeWidth={1.5} />
          {[34, 46, 58, 70, 82].map((ly, k) => (
            <rect key={ly} x={12} y={ly} width={k % 2 ? 46 : 62} height={4} rx={2} className="fill-foreground/20" />
          ))}
        </g>
      ))}
      <path d="M160 150 H222" className="stroke-foreground/20" strokeWidth={2} />
      <path d="M160 150 H222" className="flat-flow stroke-volt" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M214 142 L224 150 L214 158" className="fill-none stroke-volt" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(236 104)">
        <rect width="92" height="92" rx="22" className="fill-volt/15 stroke-volt" strokeWidth={2} />
        {Array.from({ length: 9 }, (_, k) => (
          <circle key={k} cx={24 + (k % 3) * 22} cy={24 + Math.floor(k / 3) * 22} r={5} className="flat-blink fill-volt" style={{ animationDelay: `${k * 0.12}s` }} />
        ))}
      </g>
    </svg>
  );
}

/** Project: this portfolio's "JK" monogram. */
export function FlatMonogram() {
  return (
    <svg viewBox="0 0 360 300" className={svg} preserveAspectRatio="xMidYMid meet">
      <text x="180" y="196" textAnchor="middle" className="fill-volt font-display text-[150px] font-bold tracking-[-0.06em]">
        JK
      </text>
      <text x="186" y="202" textAnchor="middle" className="fill-none stroke-foreground/25 font-display text-[150px] font-bold tracking-[-0.06em]" strokeWidth={1.5}>
        JK
      </text>
    </svg>
  );
}

/** CAD simulation on phones: a side section of the gearbox, with the power path in 1st gear. */
export function FlatGearbox() {
  // Gears in side view: [x, countershaft teeth, output teeth]. Module 1.6 px per tooth of diameter.
  const pairs = [
    [150, 12, 24],
    [190, 15, 21],
    [230, 18, 18],
    [270, 21, 15],
  ] as const;
  const MAIN = 70;
  const COUNTER = 130;
  const d = (z: number) => z * 2.5;
  return (
    <svg viewBox="0 0 360 190" className={svg} preserveAspectRatio="xMidYMid meet">
      {/* Engine: two cylinders */}
      <rect x="14" y="30" width="58" height="62" rx="8" className="fill-card stroke-foreground/30" strokeWidth={1.5} />
      {[28, 50].map((x) => (
        <g key={x}>
          <rect x={x - 6} y={38} width={12} height={30} rx={3} className="fill-foreground/15" />
          <rect x={x - 6} y={52} width={12} height={10} rx={2} className="flat-piston fill-foreground/60" style={{ animationDelay: x === 50 ? "0.35s" : "0s" }} />
        </g>
      ))}
      {/* Shafts */}
      <path d={`M72 ${MAIN} H330`} className="stroke-foreground/40" strokeWidth={3} />
      <path d={`M100 ${COUNTER} H290`} className="stroke-foreground/40" strokeWidth={3} />
      {/* Input pair */}
      <rect x="96" y={MAIN - d(14) / 2} width="12" height={d(14)} rx="2" className="fill-violet" />
      <rect x="96" y={COUNTER - d(22) / 2} width="12" height={d(22)} rx="2" className="fill-violet" />
      {/* Speed pairs: 1st engaged */}
      {pairs.map(([x, zc, zo], k) => (
        <g key={x} className={k === 0 ? "fill-volt" : "fill-foreground/25"}>
          <rect x={x - 6} y={MAIN - d(zo) / 2} width="12" height={d(zo)} rx="2" />
          <rect x={x - 6} y={COUNTER - d(zc) / 2} width="12" height={d(zc)} rx="2" />
        </g>
      ))}
      {/* Collar on 1st */}
      <rect x="161" y={MAIN - 9} width="8" height="18" rx="2" className="fill-foreground" />
      {/* Wheel */}
      <rect x="318" y="24" width="18" height="92" rx="9" className="fill-foreground/80" />
      {/* Power path in 1st gear */}
      <path
        d={`M72 ${MAIN} H102 V${COUNTER} H150 V${MAIN} H327`}
        className="flat-flow fill-none stroke-volt"
        strokeWidth={2}
        strokeLinejoin="round"
        opacity={0.9}
      />
      <text x="14" y="176" className="fill-muted-foreground font-mono text-[9px] uppercase tracking-widest">
        Side section · power path in 1st gear
      </text>
    </svg>
  );
}
