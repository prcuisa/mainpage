import type { ExperimentCategory } from "@/config/projects";

const colour: Record<ExperimentCategory, string> = {
  Games: "var(--color-coral)",
  Web: "var(--color-electric)",
  AI: "var(--color-violet)",
  Web3: "var(--color-lime)",
  Automation: "var(--color-violet)",
  "Hardware & IoT": "var(--color-lime)",
  Utilities: "var(--color-electric)",
};

/** Small generative glyph per experiment category, used in the hover preview. */
export function CategoryGlyph({ category, className = "" }: { category: ExperimentCategory; className?: string }) {
  const c = colour[category];
  const dim = "rgb(var(--rgb-bg-light) / 0.2)";
  return (
    <svg viewBox="0 0 224 128" className={className} aria-hidden fill="none" strokeLinecap="round">
      <rect width="224" height="128" fill="var(--color-bg-dark)" />
      {category === "Games" && (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={40 + i * 24} y={90 - (i % 3) * 18} width="18" height="18" stroke={i === 3 ? c : dim} />
          ))}
          <circle cx="124" cy="48" r="8" fill={c} className="animate-float" />
        </g>
      )}
      {category === "Web" && (
        <g>
          <rect x="44" y="24" width="136" height="84" rx="4" stroke={c} />
          <path d="M44 40h136M60 58h60M60 70h90M60 82h40" stroke={dim} />
        </g>
      )}
      {(category === "AI" || category === "Automation") && (
        <g>
          {[
            [56, 64],
            [112, 34],
            [112, 94],
            [168, 64],
          ].map(([x, y], i, a) => (
            <g key={i}>
              {a.slice(i + 1).map(([x2, y2], k) => (
                <path key={k} d={`M${x} ${y}L${x2} ${y2}`} stroke={dim} />
              ))}
              <circle cx={x} cy={y} r="7" stroke={c} fill="var(--color-bg-dark)" />
            </g>
          ))}
          <path d="M56 64L112 34L168 64" stroke={c} className="animate-signal" />
        </g>
      )}
      {category === "Web3" && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={28 + i * 46} y="46" width="34" height="34" rx="3" stroke={i === 2 ? c : dim} />
              {i < 3 ? <path d={`M${62 + i * 46} 63h12`} stroke={c} /> : null}
            </g>
          ))}
        </g>
      )}
      {category === "Hardware & IoT" && (
        <g>
          <rect x="92" y="44" width="40" height="40" stroke={c} />
          {[52, 64, 76].map((p) => (
            <path key={p} d={`M${p + 40} 44V30M${p + 40} 84v14M92 ${p}H76M132 ${p}h16`} stroke={dim} />
          ))}
          <path d="M40 64h36M148 64h36" stroke={c} className="animate-signal" />
        </g>
      )}
      {category === "Utilities" && (
        <g>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={70 + i * 30} y={36 + i * 8} width="24" height={56 - i * 16} stroke={i === 1 ? c : dim} />
          ))}
        </g>
      )}
    </svg>
  );
}
