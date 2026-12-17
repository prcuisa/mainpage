import type { Project } from "@/config/projects";
import { accentVar } from "@/lib/utils";

/**
 * Stand-in for a missing screenshot. It is an abstract drawing, clearly labelled,
 * so it is never mistaken for the product's real interface.
 * Replace by adding `image` to the project in config/projects.ts.
 */
export function ProjectPlate({ project, fit = "slice" }: { project: Project; fit?: "meet" | "slice" }) {
  const c = accentVar[project.accent];
  return (
    <div className="relative h-full w-full overflow-hidden bg-ink">
      <div className="bg-grid-fine absolute inset-0 opacity-70" aria-hidden />
      <svg viewBox="0 0 400 300" preserveAspectRatio={`xMidYMid ${fit}`} className="absolute inset-0 h-full w-full" aria-hidden fill="none">
        <Drawing slug={project.slug} c={c} />
      </svg>
      <span className="absolute left-4 top-4 font-mono text-[0.65rem] uppercase tracking-[0.08em] text-[rgb(245_244_240/0.45)]">{project.domain}</span>
      <span className="absolute bottom-4 right-4 font-mono text-[0.65rem] uppercase tracking-[0.08em] text-[rgb(245_244_240/0.35)]">Preview · screenshot pending</span>
    </div>
  );
}

const dim = "rgb(245 244 240 / 0.16)";

function Drawing({ slug, c }: { slug: string; c: string }) {
  switch (slug) {
    case "celengan":
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M-10 ${120 + i * 14} C 110 ${60 + i * 26}, 220 ${230 - i * 18}, 410 ${130 + i * 10}`} stroke={i === 2 ? c : dim} strokeWidth={i === 2 ? 2 : 1} className={i === 2 ? "animate-signal" : undefined} />
          ))}
          {[70, 200, 330].map((x) => (
            <g key={x}>
              <path d={`M${x} 60v180`} stroke={dim} strokeDasharray="2 4" />
              <rect x={x - 3} y="56" width="6" height="6" fill={c} />
            </g>
          ))}
          <text x="64" y="256" fontSize="9" className="font-mono" fill={c}>IN</text>
          <text x="318" y="256" fontSize="9" className="font-mono" fill={c}>OUT</text>
        </g>
      );
    case "code":
      return (
        <g>
          <text x="40" y="200" fontSize="150" fontWeight="300" fill={c} fillOpacity="0.9" fontFamily="var(--font-display)">{"{"}</text>
          <text x="290" y="200" fontSize="150" fontWeight="300" fill={c} fillOpacity="0.9" fontFamily="var(--font-display)">{"}"}</text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <path d={`M${125 + (i % 3) * 14} ${100 + i * 20}h${40 + ((i * 29) % 70)}`} stroke={i === 3 ? c : dim} strokeWidth="2" />
            </g>
          ))}
          <rect x="231" y="157" width="2" height="12" fill={c} className="animate-blink" />
        </g>
      );
    case "markets":
      return (
        <g>
          {Array.from({ length: 22 }, (_, i) => {
            const x = 30 + i * 16;
            const mid = 150 + Math.sin(i / 2.2) * 40 - i * 2;
            const h = 14 + ((i * 37) % 30);
            return (
              <g key={i}>
                <path d={`M${x} ${mid - h} v${h * 2}`} stroke={dim} />
                <rect x={x - 3} y={mid - h / 2} width="6" height={h} fill={i % 3 === 0 ? "transparent" : c} fillOpacity="0.55" stroke={c} strokeOpacity="0.8" />
              </g>
            );
          })}
          <path d="M20 230H390" stroke={dim} />
        </g>
      );
    case "prd":
      return (
        <g>
          <rect x="120" y="40" width="160" height="220" rx="4" stroke={c} />
          <path d="M120 70h160" stroke={c} strokeOpacity="0.5" />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <text x="132" y={92 + i * 18} fontSize="8" className="font-mono" fill={c}>
                {String(i + 1).padStart(2, "0")}
              </text>
              <path d={`M152 ${89 + i * 18}h${50 + ((i * 41) % 66)}`} stroke={dim} strokeWidth="2" />
            </g>
          ))}
          {[60, 330].map((x, k) => (
            <g key={x}>
              <path d={`M${k ? 280 : 120} ${110 + k * 60}H${x}`} stroke={dim} strokeDasharray="2 4" />
              <circle cx={x} cy={110 + k * 60} r="4" stroke={c} />
            </g>
          ))}
        </g>
      );
    case "qrcraft":
    case "qr-mandiri": {
      const cells = [];
      for (let y = 0; y < 13; y++)
        for (let x = 0; x < 13; x++) {
          const inFinder = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8);
          if (inFinder) continue;
          const v = Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233 + slug.length) * 43758.5;
          if (v - Math.floor(v) > 0.55) cells.push([x, y]);
        }
      const s = 14;
      const ox = slug === "qrcraft" ? 109 : 150;
      const oy = 59;
      const finder = (fx: number, fy: number) => (
        <g key={`${fx}${fy}`}>
          <rect x={ox + fx * s} y={oy + fy * s} width={s * 4 - 4} height={s * 4 - 4} stroke={c} strokeWidth="3" />
          <rect x={ox + fx * s + 13} y={oy + fy * s + 13} width={s * 2 - 8} height={s * 2 - 8} fill={c} />
        </g>
      );
      return (
        <g>
          {finder(0, 0)}
          {finder(9, 0)}
          {finder(0, 9)}
          {cells.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={ox + x * s + 2} y={oy + y * s + 2} width={s - 4} height={s - 4} fill="rgb(245 244 240 / 0.55)" />
          ))}
          {slug === "qr-mandiri" ? (
            <g>
              <rect x="30" y="100" width="96" height="62" rx="6" stroke={c} />
              <path d="M30 118h96" stroke={c} strokeOpacity="0.5" strokeWidth="6" />
              <path d="M126 131H150" stroke={dim} strokeDasharray="2 4" />
            </g>
          ) : null}
        </g>
      );
    }
    default:
      return null;
  }
}
