/**
 * Hero system schematic: one graph spanning software, automation and hardware.
 * Pure SVG + CSS. Signal traces animate via stroke-dashoffset (compositor-cheap).
 */
const nodes = [
  { id: "app", x: 110, y: 130, label: "app.web", c: "var(--color-electric)" },
  { id: "api", x: 320, y: 210, label: "api.gateway", c: "var(--color-electric)" },
  { id: "agent", x: 560, y: 110, label: "agent.llm", c: "var(--color-violet)" },
  { id: "db", x: 290, y: 420, label: "store.pg", c: "var(--color-prcuisa)" },
  { id: "queue", x: 520, y: 330, label: "queue.jobs", c: "var(--color-violet)" },
  { id: "mcu", x: 700, y: 460, label: "mcu.esp32", c: "var(--color-lime)" },
  { id: "edge", x: 700, y: 230, label: "infra.edge", c: "var(--color-electric)" },
  { id: "sensor", x: 510, y: 560, label: "sensor.i2c", c: "var(--color-lime)" },
  { id: "proto", x: 120, y: 540, label: "lab.proto", c: "var(--color-coral)" },
] as const;

const edges: [string, string, boolean?][] = [
  ["app", "api", true],
  ["api", "agent", true],
  ["api", "db"],
  ["api", "queue", true],
  ["queue", "edge"],
  ["agent", "edge"],
  ["queue", "mcu", true],
  ["mcu", "sensor"],
  ["db", "sensor"],
  ["proto", "db", true],
];

const pos = Object.fromEntries(nodes.map((n) => [n.id, n]));

/** Orthogonal trace like a PCB route: horizontal, chamfer, vertical, chamfer, horizontal. */
function route(a: string, b: string) {
  const p = pos[a];
  const q = pos[b];
  const mx = p.x + (q.x - p.x) * 0.6;
  const d = Math.sign(q.y - p.y) * Math.min(18, Math.abs(q.y - p.y) / 2);
  const s = Math.sign(q.x - p.x) || 1;
  return `M${p.x} ${p.y} H${mx - 18 * s} L${mx} ${p.y + d} V${q.y - d} L${mx + 18 * s} ${q.y} H${q.x}`;
}

export function HeroSchematic({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 820 640" className={className} aria-hidden fill="none">
      {/* coordinate frame */}
      <g className="font-mono" fontSize="10" fill="rgb(0 194 204 / 0.45)">
        {[0, 200, 400, 600, 800].map((x) => (
          <g key={x}>
            <line x1={x + 10} y1="8" x2={x + 10} y2="16" stroke="rgb(0 194 204 / 0.35)" />
            <text x={x + 14} y="16">{`x${x}`}</text>
          </g>
        ))}
        {[100, 300, 500].map((y) => (
          <g key={y}>
            <line x1="2" y1={y} x2="10" y2={y} stroke="rgb(0 194 204 / 0.35)" />
            <text x="12" y={y + 3}>{`y${y}`}</text>
          </g>
        ))}
      </g>

      {/* traces */}
      {edges.map(([a, b, live]) => (
        <g key={`${a}-${b}`}>
          <path d={route(a, b)} stroke="rgb(0 194 204 / 0.22)" strokeWidth="1.25" />
          {live ? (
            <path
              d={route(a, b)}
              stroke={pos[b].c}
              strokeWidth="1.6"
              strokeLinecap="round"
              className="animate-signal"
              style={{ animationDuration: `${3 + (a.length % 3)}s` }}
            />
          ) : null}
        </g>
      ))}

      {/* nodes */}
      {nodes.map((n, i) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r="22" stroke={n.c} strokeOpacity="0.2" />
          <rect x={n.x - 7} y={n.y - 7} width="14" height="14" fill="var(--color-bg-dark)" stroke={n.c} strokeWidth="1.6" />
          <rect
            x={n.x - 2.5}
            y={n.y - 2.5}
            width="5"
            height="5"
            fill={n.c}
            style={{ animation: `pulse-node ${2.4 + (i % 4) * 0.5}s ease-in-out ${i * 0.3}s infinite` }}
          />
          <text x={n.x + 14} y={n.y - 18} fontSize="11" className="font-mono" fill="rgb(var(--rgb-bg-light) / 0.55)">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
