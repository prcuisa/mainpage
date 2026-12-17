/**
 * Phone mockup geometry, shared by the website (components/projects/PhoneMockup.tsx)
 * and the carousel slides (lib/carousel-image.tsx), so both draw the same device:
 * a thin plum-titanium frame, black bezel, Dynamic Island, side buttons and a soft
 * ground shadow. All sizes are fractions of the phone's outer width.
 */

export const PHONE = {
  /** Screenshot aspect (390 × 844 viewport). */
  screenRatio: 844 / 390,
  frame: 0.014,
  bezel: 0.036,
  radius: 0.165,
  statusBar: 0.118,
  island: { width: 0.3, height: 0.085, top: 0.026 },
  /** Side buttons: [side, top, length] as fractions of the outer width. */
  buttons: [
    ["left", 0.42, 0.085],
    ["left", 0.6, 0.16],
    ["left", 0.8, 0.16],
    ["right", 0.66, 0.24],
  ] as const,
  buttonDepth: 0.012,
  colors: {
    frame: "linear-gradient(135deg, #8a7487 0%, #5b4658 38%, #7d6a7b 62%, #4a3a48 100%)",
    frameEdge: "#3a2d38",
    button: "#6e5a6c",
    bezel: "#0b0b0c",
    island: "#050505",
  },
} as const;

/** Pixel sizes for a phone `w` px wide. */
export function phoneBox(w: number) {
  const frame = Math.max(2, Math.round(w * PHONE.frame));
  const bezel = Math.max(4, Math.round(w * PHONE.bezel));
  const screenW = w - 2 * (frame + bezel);
  const screenH = Math.round(screenW * PHONE.screenRatio);
  const h = screenH + 2 * (frame + bezel);
  const radius = Math.round(w * PHONE.radius);
  const bar = Math.round(w * PHONE.statusBar);
  return {
    w,
    h,
    frame,
    bezel,
    screenW,
    screenH,
    radius,
    bezelRadius: radius - frame,
    screenRadius: radius - frame - bezel,
    bar,
    /** The screenshot sits under the status bar and is cropped at the bottom. */
    shotH: screenH - bar,
    island: {
      w: Math.round(w * PHONE.island.width),
      h: Math.round(w * PHONE.island.height),
      top: Math.round(w * PHONE.island.top),
    },
  };
}

/** Status bar glyphs (signal, Wi-Fi, battery) as one SVG, 68 × 12 units. */
export function statusIcons(color: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 12" fill="${color}">
<rect x="0" y="8" width="3" height="4" rx="0.8"/><rect x="4.5" y="6" width="3" height="6" rx="0.8"/><rect x="9" y="3.5" width="3" height="8.5" rx="0.8"/><rect x="13.5" y="1" width="3" height="11" rx="0.8"/>
<path d="M30 2.2a10 10 0 0 1 7.2 3l-1.4 1.4a8 8 0 0 0-11.6 0L22.8 5.2A10 10 0 0 1 30 2.2zm0 3.6a6.3 6.3 0 0 1 4.6 2l-1.5 1.4a4.2 4.2 0 0 0-6.2 0l-1.5-1.4a6.3 6.3 0 0 1 4.6-2zm0 3.6a2.6 2.6 0 0 1 1.9.8L30 12l-1.9-1.8a2.6 2.6 0 0 1 1.9-.8z"/>
<rect x="43" y="1.5" width="21" height="9.5" rx="2.6" fill="none" stroke="${color}" stroke-opacity="0.45" stroke-width="1"/><rect x="44.8" y="3.3" width="15.5" height="5.9" rx="1.4"/><path d="M65.3 4.6v3.3a1.6 1.6 0 0 0 0-3.3z" fill-opacity="0.45"/>
</svg>`;
}

export const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\n/g, ""))}`;

/** Readable status-bar text colour for a background. */
export function statusFg(rgb: [number, number, number]) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "#0b0b0c" : "#f5f4f0";
}
