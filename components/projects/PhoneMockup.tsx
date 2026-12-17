import Image from "next/image";
import type { CSSProperties } from "react";
import { PHONE, statusIcons, svgUri } from "@/lib/phone-mockup";

/**
 * A phone screenshot inside the PRCUISA phone mockup (same device as the carousel slides).
 * Sizes are in container-query units, so the mockup scales with whatever width it is given.
 */
export function PhoneMockup({
  src,
  alt,
  bar = { bg: "#ffffff", fg: "#0b0b0c" },
  sizes = "280px",
  className,
}: {
  src: string;
  alt: string;
  bar?: { bg: string; fg: string };
  sizes?: string;
  className?: string;
}) {
  const u = (f: number) => `${(f * 100).toFixed(3)}cqw`;
  const frame = u(PHONE.frame);
  const bezel = u(PHONE.bezel);
  const r = PHONE.radius;
  const button = (side: "left" | "right", top: number, len: number): CSSProperties => ({
    position: "absolute",
    [side]: `calc(${u(PHONE.buttonDepth)} * -1)`,
    top: u(top),
    width: u(PHONE.buttonDepth * 1.4),
    height: u(len),
    borderRadius: 2,
    background: PHONE.colors.button,
  });

  return (
    <div className={className} style={{ containerType: "inline-size" }}>
      <div className="relative" style={{ paddingInline: u(PHONE.buttonDepth) }}>
        <div style={{ containerType: "inline-size" }}>
          <div className="relative">
            {PHONE.buttons.map(([side, top, len]) => (
              <span key={`${side}${top}`} aria-hidden style={button(side, top, len)} />
            ))}
            <div style={{ padding: frame, borderRadius: u(r), background: PHONE.colors.frame, boxShadow: `inset 0 0 0 1px ${PHONE.colors.frameEdge}` }}>
              <div style={{ padding: bezel, borderRadius: u(r - PHONE.frame), background: PHONE.colors.bezel }}>
                <div className="relative overflow-hidden" style={{ borderRadius: u(r - PHONE.frame - PHONE.bezel), background: bar.bg, aspectRatio: `390 / 844` }}>
                  {/* Status bar */}
                  <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between" style={{ height: u(PHONE.statusBar), paddingInline: u(0.085), background: bar.bg }}>
                    <span style={{ color: bar.fg, fontSize: u(0.045), fontWeight: 600, fontFamily: "-apple-system, 'SF Pro Text', Inter, system-ui, sans-serif", letterSpacing: "-0.01em" }}>
                      9:41
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={svgUri(statusIcons(bar.fg))} alt="" style={{ width: u(0.17), height: "auto" }} />
                  </div>
                  {/* Dynamic Island */}
                  <span
                    aria-hidden
                    className="absolute left-1/2 z-20 -translate-x-1/2"
                    style={{ top: u(PHONE.island.top), width: u(PHONE.island.width), height: u(PHONE.island.height), borderRadius: 999, background: PHONE.colors.island }}
                  />
                  <div className="absolute inset-x-0 bottom-0" style={{ top: u(PHONE.statusBar) }}>
                    <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Ground shadow */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 -translate-x-1/2"
          style={{ bottom: u(-0.06), width: "88%", height: u(0.05), borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(0,0,0,0.35), rgba(0,0,0,0) 70%)", filter: "blur(2px)" }}
        />
      </div>
    </div>
  );
}
