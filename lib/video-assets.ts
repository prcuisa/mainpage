import path from "node:path";
import sharp from "sharp";
import { featuredProjects } from "@/config/projects";
import { LOGO_PATH } from "@/components/brand/logo-path";
import { WORDMARK_LETTERS, WORDMARK_VIEWBOX } from "@/components/brand/wordmark-paths";
import { PHONE, phoneBox, statusFg, statusIcons } from "./phone-mockup";
import { C, topColor } from "./og";
import type { Carousel } from "./carousel";
import { videoTagline } from "./video-prompt";

/**
 * Supporting images for the Gemini video of a carousel, downloaded from the carousel page
 * and attached to the prompt: the product (or article) in a phone, tablet and laptop with
 * transparent backgrounds, the PRCUISA logo, wordmark and lockup, and a 9:16 end card.
 */

export const ASSETS = {
  phone: { label: "Mockup HP", file: "mockup-hp.png" },
  tablet: { label: "Mockup tablet", file: "mockup-tablet.png" },
  laptop: { label: "Mockup laptop", file: "mockup-laptop.png" },
  logo: { label: "Logo (latar gelap)", file: "prcuisa-logo.png" },
  "logo-light": { label: "Logo (latar terang)", file: "prcuisa-logo-terang.png" },
  lockup: { label: "Logo + nama (latar gelap)", file: "prcuisa-lockup.png" },
  "lockup-light": { label: "Logo + nama (latar terang)", file: "prcuisa-lockup-terang.png" },
  endcard: { label: "End card 9:16", file: "prcuisa-endcard.png" },
} as const;
export type AssetName = keyof typeof ASSETS;
export const isAsset = (n: string): n is AssetName => n in ASSETS;

const FONT = path.join(process.cwd(), "lib/fonts/SpaceGrotesk-Medium.ttf");
const FONT_BOLD = path.join(process.cwd(), "lib/fonts/SpaceGrotesk-Bold.ttf");
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pub = (src: string) => path.join(process.cwd(), "public", src);
const png = (img: sharp.Sharp) => img.png({ compressionLevel: 9, palette: false }).toBuffer();
const blank = (w: number, h: number) => sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
const svg = (w: number, h: number, body: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);

/** The screenshots a carousel's devices show: a phone screen and a wide (desktop) screen. */
export function screensFor(c: Carousel) {
  const project = featuredProjects.find((p) => p.slug === c.project?.slug);
  const mobile = project?.screens.find((s) => s.device === "mobile")?.image;
  const slideImage = c.slides.map((s) => ("image" in s ? s.image : undefined)).find((s) => s && s.startsWith("/"));
  const wide = project?.image ?? project?.screens.find((s) => s.device === "desktop")?.image ?? slideImage;
  return { mobile, wide };
}

/** Which assets this carousel has, the device that suits its topic first. */
export function assetsFor(c: Carousel): AssetName[] {
  const { mobile, wide } = screensFor(c);
  const devices: AssetName[] = [];
  const tabletFirst = c.project?.slug === "code";
  if (mobile && !tabletFirst) devices.push("phone");
  if (wide) devices.push(tabletFirst ? "tablet" : "laptop", tabletFirst ? "laptop" : "tablet");
  if (mobile && tabletFirst) devices.push("phone");
  return [...devices, "logo", "logo-light", "lockup", "lockup-light", "endcard"];
}

/* ---------- Devices ---------- */

async function phone(src: string) {
  const W = 1000;
  const pb = phoneBox(W);
  const depth = Math.round(W * PHONE.buttonDepth);
  const pad = 80;
  const cw = W + depth * 2 + pad * 2;
  const ch = pb.h + pad * 2;
  const x0 = pad + depth;
  const y0 = pad;
  const bar = await topColor(src);
  const barBg = `rgb(${bar.join(",")})`;

  const buttons = PHONE.buttons
    .map(([side, top, len]) => `<rect x="${side === "left" ? pad : x0 + W - 4}" y="${y0 + Math.round(W * top)}" width="${depth + 4}" height="${Math.round(W * len)}" rx="4" fill="${PHONE.colors.button}"/>`)
    .join("");
  const body = svg(
    cw,
    ch,
    `<defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a7487"/><stop offset="0.38" stop-color="#5b4658"/><stop offset="0.62" stop-color="#7d6a7b"/><stop offset="1" stop-color="#4a3a48"/></linearGradient>
     <filter id="b"><feGaussianBlur stdDeviation="18"/></filter></defs>
     <ellipse cx="${x0 + W / 2}" cy="${y0 + pb.h + 22}" rx="${W * 0.44}" ry="26" fill="rgba(0,0,0,0.45)" filter="url(#b)"/>
     ${buttons}
     <rect x="${x0}" y="${y0}" width="${W}" height="${pb.h}" rx="${pb.radius}" fill="url(#f)"/>
     <rect x="${x0 + pb.frame}" y="${y0 + pb.frame}" width="${W - 2 * pb.frame}" height="${pb.h - 2 * pb.frame}" rx="${pb.bezelRadius}" fill="${PHONE.colors.bezel}"/>`
  );

  // Screen: status bar, screenshot, rounded corners, Dynamic Island.
  const shot = await sharp(pub(src)).resize(pb.screenW, pb.shotH, { fit: "cover", position: "top" }).toBuffer();
  const fg = statusFg(bar);
  const icons = Buffer.from(statusIcons(fg).replace("<svg ", `<svg width="${Math.round(W * 0.17)}" height="${Math.round(W * 0.03)}" `));
  const screen = await sharp({ create: { width: pb.screenW, height: pb.screenH, channels: 4, background: barBg } })
    .composite([
      { input: shot, top: pb.bar, left: 0 },
      { input: icons, top: Math.round((pb.bar - W * 0.03) / 2), left: pb.screenW - Math.round(W * 0.085) - Math.round(W * 0.17) },
      { input: svg(pb.screenW, pb.screenH, `<rect x="${(pb.screenW - pb.island.w) / 2}" y="${pb.island.top}" width="${pb.island.w}" height="${pb.island.h}" rx="${pb.island.h / 2}" fill="${PHONE.colors.island}"/>`) },
      { input: svg(pb.screenW, pb.screenH, `<rect width="${pb.screenW}" height="${pb.screenH}" rx="${pb.screenRadius}"/>`), blend: "dest-in" },
    ])
    .png()
    .toBuffer();

  return png(blank(cw, ch).composite([{ input: body }, { input: screen, left: x0 + pb.frame + pb.bezel, top: y0 + pb.frame + pb.bezel }]));
}

/** A screenshot with rounded corners, `w` × `h`. */
async function rounded(src: string, w: number, h: number, r: number) {
  return sharp(pub(src))
    .resize(w, h, { fit: "cover", position: "top" })
    .composite([{ input: svg(w, h, `<rect width="${w}" height="${h}" rx="${r}"/>`), blend: "dest-in" }])
    .png()
    .toBuffer();
}

async function tablet(src: string) {
  const W = 1800;
  const edge = Math.round(W * 0.006);
  const bezel = Math.round(W * 0.03);
  const sw = W - 2 * (edge + bezel);
  const sh = Math.round(sw / 1.6);
  const H = sh + 2 * (edge + bezel);
  const r = Math.round(W * 0.045);
  const pad = 80;
  const cw = W + pad * 2;
  const ch = H + pad * 2;
  const body = svg(
    cw,
    ch,
    `<defs><linearGradient id="e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9dadc"/><stop offset="0.5" stop-color="#9c9fa4"/><stop offset="1" stop-color="#cfd1d4"/></linearGradient>
     <filter id="b"><feGaussianBlur stdDeviation="22"/></filter></defs>
     <ellipse cx="${pad + W / 2}" cy="${pad + H + 26}" rx="${W * 0.45}" ry="30" fill="rgba(0,0,0,0.4)" filter="url(#b)"/>
     <rect x="${pad}" y="${pad}" width="${W}" height="${H}" rx="${r}" fill="url(#e)"/>
     <rect x="${pad + edge}" y="${pad + edge}" width="${W - 2 * edge}" height="${H - 2 * edge}" rx="${r - edge}" fill="#0b0b0c"/>
     <circle cx="${pad + W / 2}" cy="${pad + edge + bezel / 2}" r="${Math.round(bezel * 0.16)}" fill="#1d2430"/>`
  );
  const screen = await rounded(src, sw, sh, Math.round(r * 0.45));
  return png(blank(cw, ch).composite([{ input: body }, { input: screen, left: pad + edge + bezel, top: pad + edge + bezel }]));
}

async function laptop(src: string) {
  const W = 1800; // lid width
  const side = Math.round(W * 0.022);
  const top = Math.round(W * 0.028);
  const chin = Math.round(W * 0.03);
  const sw = W - 2 * side;
  const sh = Math.round(sw / 1.6);
  const lidH = top + sh + chin;
  const baseW = Math.round(W * 1.16);
  const baseH = Math.round(W * 0.032);
  const pad = 80;
  const cw = baseW + pad * 2;
  const ch = lidH + baseH + pad * 2;
  const lx = pad + (baseW - W) / 2;
  const ly = pad;
  const by = ly + lidH;
  const notch = Math.round(W * 0.16);
  const body = svg(
    cw,
    ch,
    `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e4e6"/><stop offset="0.55" stop-color="#b9bcc0"/><stop offset="1" stop-color="#8d9095"/></linearGradient>
     <linearGradient id="l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9da0a5"/><stop offset="0.5" stop-color="#c9cbce"/><stop offset="1" stop-color="#9da0a5"/></linearGradient>
     <filter id="b"><feGaussianBlur stdDeviation="22"/></filter></defs>
     <ellipse cx="${pad + baseW / 2}" cy="${by + baseH + 18}" rx="${baseW * 0.47}" ry="26" fill="rgba(0,0,0,0.45)" filter="url(#b)"/>
     <rect x="${lx - 4}" y="${ly - 4}" width="${W + 8}" height="${lidH + 8}" rx="${Math.round(W * 0.03)}" fill="url(#l)"/>
     <rect x="${lx}" y="${ly}" width="${W}" height="${lidH}" rx="${Math.round(W * 0.028)}" fill="#0b0b0c"/>
     <circle cx="${lx + W / 2}" cy="${ly + top / 2}" r="${Math.round(top * 0.14)}" fill="#1d2430"/>
     <path d="M${pad} ${by} H${pad + baseW} V${by + baseH * 0.55} Q${pad + baseW} ${by + baseH} ${pad + baseW - baseH * 1.6} ${by + baseH} H${pad + baseH * 1.6} Q${pad} ${by + baseH} ${pad} ${by + baseH * 0.55} Z" fill="url(#a)"/>
     <rect x="${pad + (baseW - notch) / 2}" y="${by}" width="${notch}" height="${Math.round(baseH * 0.35)}" rx="${Math.round(baseH * 0.17)}" fill="#8a8d92"/>`
  );
  const screen = await rounded(src, sw, sh, 6);
  return png(blank(cw, ch).composite([{ input: body }, { input: screen, left: lx + side, top: ly + top }]));
}

/* ---------- Brand ---------- */

const logoSvg = (light: boolean, size: number) =>
  svg(
    size,
    size,
    `<svg viewBox="0 0 512 512" width="${size}" height="${size}"><defs><linearGradient id="g" x1="0.18" y1="0.12" x2="0.86" y2="0.9"><stop offset="0.35" stop-color="${light ? "#009AA5" : "#00E5FF"}"/><stop offset="0.72" stop-color="${light ? "#434242" : "#FFFFFF"}"/></linearGradient></defs><path fill="url(#g)" fill-rule="evenodd" d="${LOGO_PATH}"/></svg>`
  );

const [, , WM_W, WM_H] = WORDMARK_VIEWBOX.split(" ").map(Number);
const wordmarkSvg = (color: string, width: number) => {
  const h = Math.round((width * WM_H) / WM_W);
  return {
    h,
    buf: svg(width, h, `<svg viewBox="${WORDMARK_VIEWBOX}" width="${width}" height="${h}"><g fill="${color}" fill-rule="evenodd">${WORDMARK_LETTERS.map((l) => `<path d="${l.d}"/>`).join("")}</g></svg>`),
  };
};

async function lockup(light: boolean) {
  const logo = 400;
  const wm = wordmarkSvg(light ? C.ink : C.paper, 1300);
  const gap = 90;
  const pad = 40;
  const w = pad * 2 + logo + gap + 1300;
  const h = pad * 2 + logo;
  return png(blank(w, h).composite([{ input: logoSvg(light, logo), left: pad, top: pad }, { input: wm.buf, left: pad + logo + gap, top: pad + Math.round((logo - wm.h) / 2) }]));
}

async function endcard(site: string, tagline: string) {
  const W = 1080;
  const H = 1920;
  const logo = 260;
  const wm = wordmarkSvg(C.paper, 560);
  const text = (markup: string, font: string, fontfile: string, width?: number) =>
    sharp({ text: { text: markup, font, fontfile, width, align: "centre", rgba: true, dpi: 72, spacing: 6 } }).png().toBuffer();
  const line = await text(`<span foreground="#F5F4F0">${esc(tagline)}</span>`, "Space Grotesk Bold 60", FONT_BOLD, 860);
  const addr = await text(`<span foreground="#9fe9ee">${esc(site)}</span>`, "Space Grotesk Medium 40", FONT);
  const [lm, am] = await Promise.all([sharp(line).metadata(), sharp(addr).metadata()]);
  const lh = lm.height ?? 0;
  // Centre the whole block vertically, a little above the middle (clear of app buttons).
  const block = logo + 64 + wm.h + 96 + lh + 56 + (am.height ?? 0);
  const top = Math.round((H - block) / 2) - 80;
  const wmTop = top + logo + 64;
  const lineTop = wmTop + wm.h + 96;
  return png(
    sharp({ create: { width: W, height: H, channels: 4, background: C.ink } }).composite([
      { input: svg(W, H, `<defs><radialGradient id="g" cx="0.5" cy="0.4" r="0.55"><stop offset="0" stop-color="#00e5ff" stop-opacity="0.22"/><stop offset="1" stop-color="#00e5ff" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>`) },
      { input: logoSvg(false, logo), left: (W - logo) / 2, top },
      { input: wm.buf, left: (W - 560) / 2, top: wmTop },
      { input: line, left: Math.round((W - (lm.width ?? 0)) / 2), top: lineTop },
      { input: addr, left: Math.round((W - (am.width ?? 0)) / 2), top: lineTop + lh + 56 },
    ])
  );
}

/** One asset as a PNG, or null when this carousel has no image for it. */
export async function renderAsset(c: Carousel, name: AssetName): Promise<Buffer | null> {
  const { mobile, wide } = screensFor(c);
  switch (name) {
    case "phone":
      return mobile ? phone(mobile) : null;
    case "tablet":
      return wide ? tablet(wide) : null;
    case "laptop":
      return wide ? laptop(wide) : null;
    case "logo":
    case "logo-light":
      return png(blank(1024, 1024).composite([{ input: logoSvg(name === "logo-light", 1024) }]));
    case "lockup":
    case "lockup-light":
      return lockup(name === "lockup-light");
    case "endcard":
      return endcard(c.link && c.source.kind === "studio" ? c.link : "prcuisa.com", videoTagline(c));
  }
}
