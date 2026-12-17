import { maturity, type Maturity } from "@/config/projects";
import { cn } from "@/lib/utils";

const toneDark: Record<Maturity, string> = {
  live: "text-lime border-lime/35",
  prototype: "text-electric border-electric/35",
  experiment: "text-violet border-violet/35",
  exploring: "text-paper/60 border-paper/20",
};
const toneLight: Record<Maturity, string> = {
  live: "text-prcuisa border-prcuisa/40",
  prototype: "text-prcuisa border-prcuisa/30",
  experiment: "text-charcoal border-charcoal/30",
  exploring: "text-charcoal/60 border-charcoal/20",
};

/** Maturity badge with a 4-step meter, so a prototype never reads as a product. */
export function Status({ status, light, className }: { status: Maturity; light?: boolean; className?: string }) {
  const m = maturity[status];
  return (
    <span
      title={m.hint}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.06em]",
        (light ? toneLight : toneDark)[status],
        className
      )}
    >
      <span aria-hidden className="flex gap-[2px]">
        {[1, 2, 3, 4].map((s) => (
          <span
            key={s}
            className={cn(
              "h-2 w-[3px] rounded-[1px] bg-current",
              s > m.step && "opacity-20",
              status === "live" && s === 4 && "animate-blink"
            )}
          />
        ))}
      </span>
      {m.label}
    </span>
  );
}
