import type { Discipline } from "@/config/content";
import { accentVar } from "@/lib/utils";

const dim = "rgb(var(--rgb-bg-light) / 0.18)";

/** One schematic per discipline, so each area has its own visual identity. */
export function DisciplineVisual({ d, className = "" }: { d: Discipline; className?: string }) {
  const c = accentVar[d.accent];
  return (
    <svg viewBox="0 0 400 300" className={className} aria-hidden fill="none" strokeLinecap="round">
      <rect x="0.5" y="0.5" width="399" height="299" rx="6" stroke={dim} />
      <text x="16" y="26" fontSize="10" className="font-mono" fill={c} letterSpacing="1">
        {`FIG.${d.n} — ${d.key.toUpperCase()}`}
      </text>
      {d.key === "software" && <Software c={c} />}
      {d.key === "hardware" && <Hardware c={c} />}
      {d.key === "automation" && <Automation c={c} />}
      {d.key === "research" && <Research c={c} />}
    </svg>
  );
}

function Software({ c }: { c: string }) {
  return (
    <g>
      {/* three stacked windows, offset like a cascade */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${70 + i * 34} ${60 + i * 26})`} opacity={0.45 + i * 0.27}>
          <rect width="190" height="130" rx="5" fill="var(--color-bg-dark)" stroke={i === 2 ? c : dim} />
          <path d="M0 20h190" stroke={i === 2 ? c : dim} />
          <circle cx="12" cy="10" r="2.5" fill={i === 2 ? c : dim} />
          <circle cx="22" cy="10" r="2.5" fill={dim} />
        </g>
      ))}
      <g transform="translate(138 112)" stroke={c} strokeWidth="2">
        <path d="M14 30 L0 44 L14 58" />
        <path d="M150 30 L164 44 L150 58" />
        {[32, 44, 56].map((y, i) => (
          <path key={y} d={`M30 ${y}h${70 - i * 18}`} strokeOpacity="0.7" className="animate-signal" style={{ animationDuration: `${5 + i}s` }} />
        ))}
      </g>
    </g>
  );
}

function Hardware({ c }: { c: string }) {
  const pins = [0, 1, 2, 3, 4, 5];
  return (
    <g>
      <rect x="150" y="100" width="100" height="100" rx="4" fill="var(--color-bg-dark)" stroke={c} strokeWidth="1.5" />
      <rect x="172" y="122" width="56" height="56" stroke={c} strokeOpacity="0.5" />
      <text x="200" y="154" textAnchor="middle" fontSize="9" className="font-mono" fill={c}>MCU</text>
      {pins.map((p) => {
        const o = 112 + p * 15;
        return (
          <g key={p} stroke={dim}>
            <path d={`M${o + 38} 100V70H${o + 38 + (p - 2.5) * 20}V40`} />
            <path d={`M${o + 38} 200v30`} />
            <path d={`M150 ${o}H90v${(p - 2.5) * 6}H40`} />
            <path d={`M250 ${o}h60v${(2.5 - p) * 6}h50`} />
          </g>
        );
      })}
      <path d="M250 127h60v9h50" stroke={c} strokeWidth="1.6" className="animate-signal" />
      <path d="M150 157H90v3H40" stroke={c} strokeWidth="1.6" className="animate-signal" style={{ animationDuration: "5s" }} />
      {[40, 360].map((x) => (
        <circle key={x} cx={x} cy={x === 40 ? 160 : 136} r="4" stroke={c} fill="var(--color-bg-dark)" />
      ))}
    </g>
  );
}

function Automation({ c }: { c: string }) {
  const n = [
    [60, 150, "trigger"],
    [160, 90, "agent"],
    [160, 210, "rule"],
    [260, 150, "action"],
    [345, 150, "device"],
  ] as const;
  const e: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
  return (
    <g>
      {e.map(([a, b]) => {
        const [x1, y1] = n[a];
        const [x2, y2] = n[b];
        const d = `M${x1} ${y1} C${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`;
        return (
          <g key={`${a}${b}`}>
            <path d={d} stroke={dim} />
            <path d={d} stroke={c} strokeWidth="1.6" className="animate-signal" style={{ animationDuration: `${3 + a}s` }} />
          </g>
        );
      })}
      {n.map(([x, y, label]) => (
        <g key={label}>
          <rect x={x - 26} y={y - 14} width="52" height="28" rx="14" fill="var(--color-bg-dark)" stroke={c} />
          <text x={x} y={y + 3.5} textAnchor="middle" fontSize="9" className="font-mono" fill="rgb(var(--rgb-bg-light) / 0.8)">
            {label}
          </text>
        </g>
      ))}
    </g>
  );
}

function Research({ c }: { c: string }) {
  const wave = Array.from({ length: 61 }, (_, i) => {
    const x = 30 + i * 5.66;
    const y = 160 + Math.sin(i / 4) * 40 * Math.exp(-i / 70) + Math.sin(i * 1.3) * 6;
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  return (
    <g>
      {[60, 100, 140, 180, 220, 260].map((y) => (
        <path key={y} d={`M30 ${y}h340`} stroke={dim} strokeDasharray="2 4" />
      ))}
      {[30, 115, 200, 285, 370].map((x) => (
        <path key={x} d={`M${x} 50v220`} stroke={dim} strokeDasharray="2 4" />
      ))}
      <path d={wave} stroke={c} strokeWidth="1.8" />
      <path d={wave} stroke="rgb(var(--rgb-bg-light))" strokeOpacity="0.8" strokeWidth="1.8" className="animate-signal" style={{ strokeDasharray: "2 40", animationDuration: "3s" }} />
      <g className="font-mono" fontSize="9" fill="rgb(var(--rgb-bg-light) / 0.5)">
        <text x="32" y="284">t0</text>
        <text x="350" y="284">tₙ</text>
        <text x="300" y="70" fill={c}>hypothesis?</text>
      </g>
    </g>
  );
}
