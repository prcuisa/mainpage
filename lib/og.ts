import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { WORDMARK_LETTERS, WORDMARK_VIEWBOX } from "@/components/brand/wordmark-paths";

/** Shared pieces for the generated social images (Story cards, carousels). */

export const C = {
  ink: "#0b1112",
  card: "#141c1d",
  paper: "#f5f4f0",
  cyan: "#00e5ff",
  teal: "#009aa5",
  lime: "#c8f169",
};

/** Accent colours per project, tuned to read on the dark card. */
export const ACCENTS: Record<string, { main: string; soft: string; glow: string }> = {
  teal: {
    main: "#2fd3dc",
    soft: "rgba(0,194,204,0.16)",
    glow: "rgba(0,229,255,0.30)",
  },
  electric: {
    main: "#5ab8ff",
    soft: "rgba(58,160,255,0.16)",
    glow: "rgba(58,160,255,0.32)",
  },
  violet: {
    main: "#a891ff",
    soft: "rgba(140,112,255,0.18)",
    glow: "rgba(140,112,255,0.32)",
  },
  lime: {
    main: "#c8f169",
    soft: "rgba(200,241,105,0.14)",
    glow: "rgba(200,241,105,0.26)",
  },
  coral: {
    main: "#ff8a70",
    soft: "rgba(255,120,90,0.16)",
    glow: "rgba(255,120,90,0.30)",
  },
};

type Font = {
  name: string;
  data: Buffer;
  weight: 400 | 500 | 600 | 700;
  style: "normal";
};
let fonts: Promise<Font[]> | undefined;

/** Space Grotesk and Inter, as on the website. */
export function loadFonts() {
  const dir = path.join(process.cwd(), "lib/fonts");
  fonts ??= Promise.all(
    (
      [
        ["Grotesk", "SpaceGrotesk-Medium.ttf", 500],
        ["Grotesk", "SpaceGrotesk-Bold.ttf", 700],
        ["Inter", "Inter-Regular.ttf", 400],
        ["Inter", "Inter-SemiBold.ttf", 600],
      ] as const
    ).map(async ([name, file, weight]) => ({
      name,
      data: await readFile(path.join(dir, file)),
      weight,
      style: "normal" as const,
    })),
  );
  return fonts;
}

/** The PRCUISA lettering from the navbar, as an SVG data URI. */
export function wordmark(color: string = C.paper) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${WORDMARK_VIEWBOX}"><g fill="${color}" fill-rule="evenodd">${WORDMARK_LETTERS.map((l) => `<path d="${l.d}"/>`).join("")}</g></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
const [, , wmW, wmH] = WORDMARK_VIEWBOX.split(" ").map(Number);
export const wordmarkHeight = (width: number) => Math.round((width * wmH) / wmW);

/** A local /public image as a JPEG data URI at the given size (the renderer can't read WebP). */
export async function imageData(
  src: string | undefined,
  width: number,
  height: number,
  position: "top" | "centre" = "centre",
  /** Soft background version: blurred and darkened (Satori has no CSS filters). */
  backdrop?: { blur: number; brightness: number }
) {
  if (!src || !src.startsWith("/")) return null;
  try {
    let img = sharp(path.join(process.cwd(), "public", src)).resize(width, height, {
      fit: "cover",
      position: position === "top" ? "top" : "centre",
    });
    if (backdrop) img = img.blur(backdrop.blur).modulate({ brightness: backdrop.brightness, saturation: 1.3 });
    // A cut-out (transparent) illustration stays PNG so it blends into the slide.
    if (!backdrop && (await img.metadata()).hasAlpha) return `data:image/png;base64,${(await img.png().toBuffer()).toString("base64")}`;
    const buf = await img.jpeg({ quality: backdrop ? 70 : 88 }).toBuffer();
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Width ÷ height of a local /public image (16/9 when it can't be read). */
export async function aspectOf(src: string | undefined) {
  if (!src || !src.startsWith("/")) return 16 / 9;
  try {
    const m = await sharp(path.join(process.cwd(), "public", src)).metadata();
    return m.width && m.height ? m.width / m.height : 16 / 9;
  } catch {
    return 16 / 9;
  }
}

/** True for images taller than wide (phone screenshots), so slides can frame them as a phone. */
export async function isPortrait(src: string | undefined) {
  if (!src || !src.startsWith("/")) return false;
  try {
    const m = await sharp(path.join(process.cwd(), "public", src)).metadata();
    return !!m.width && !!m.height && m.height > m.width * 1.2;
  } catch {
    return false;
  }
}

/** Average colour of a screenshot's top rows, to paint the phone status bar to match the app. */
export async function topColor(src: string): Promise<[number, number, number]> {
  try {
    const { data } = await sharp(path.join(process.cwd(), "public", src))
      .extract({ left: 0, top: 0, width: 780, height: 8 })
      .resize(1, 1)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    return [data[0], data[1], data[2]];
  } catch {
    return [255, 255, 255];
  }
}

export const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** A check mark as an SVG data URI (Inter has no ✓ glyph). */
export function checkIcon(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
