import { LOGO_PATH } from "@/components/brand/logo-path";
import { WORDMARK_LETTERS, WORDMARK_VIEWBOX } from "@/components/brand/wordmark-paths";

/**
 * The PRCUISA logo animation as a 9:16 video, recorded in the browser: the mark draws
 * its outline and fills with the brand gradient, the letters of the wordmark rise one by
 * one, then the tagline and the site address fade in. For the end of a Reels / TikTok video.
 */

const TYPES = ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];

/** The best format this browser can record, or null when it can't record video. */
export function videoFormat() {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return null;
  const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  return type ? { type, ext: type.startsWith("video/mp4") ? "mp4" : "webm" } : null;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const out = (t: number) => 1 - (1 - t) ** 3;
const back = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

const INK = "#0b1112";
const W = 1080;
const H = 1920;
const DURATION = 5;

export async function logoAnimation(site: string, tagline: string, onProgress?: (p: number) => void): Promise<{ blob: Blob; ext: string }> {
  const format = videoFormat();
  if (!format) throw new Error("This browser can't record video.");

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const mark = new Path2D(LOGO_PATH);
  const letters = WORDMARK_LETTERS.map((l) => new Path2D(l.d));
  const [, , vbW, vbH] = WORDMARK_VIEWBOX.split(" ").map(Number);
  const font = getComputedStyle(document.body).getPropertyValue("--font-grotesk").trim() || "system-ui, sans-serif";
  await document.fonts?.ready;

  // Same layout as the end card: logo, wordmark, tagline, site.
  const logoSize = 260;
  const wmW = 560;
  const wmScale = wmW / vbW;
  const wmH = vbH * wmScale;
  ctx.font = `700 60px ${font}`;
  const lines: string[] = [];
  for (const word of tagline.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= 860) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  const lineH = 72;
  const block = logoSize + 64 + wmH + 96 + lines.length * lineH + 56 + 44;
  const logoTop = Math.round((H - block) / 2) - 80;
  const wmTop = logoTop + logoSize + 64;
  const tagTop = wmTop + wmH + 96;
  const textTop = tagTop + lines.length * lineH + 56;

  const frame = (t: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, W, H);

    // Glow behind the mark, breathing slowly once it is in.
    const glow = out(span(t, 0, 1.5)) * (0.85 + 0.15 * Math.sin(t * 2.4));
    const g = ctx.createRadialGradient(W / 2, logoTop + logoSize / 2, 0, W / 2, logoTop + logoSize / 2, 760);
    g.addColorStop(0, `rgba(0,229,255,${0.24 * glow})`);
    g.addColorStop(1, "rgba(0,229,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Mark: outline draws on, then the gradient fill comes in with a small settle.
    const draw = out(span(t, 0, 1.3));
    const fill = span(t, 0.8, 1.6);
    const scale = (logoSize / 512) * (0.9 + 0.1 * back(span(t, 0.8, 1.6)));
    ctx.save();
    ctx.translate(W / 2, logoTop + logoSize / 2);
    ctx.scale(scale, scale);
    ctx.translate(-256, -256);
    if (fill > 0) {
      const lg = ctx.createLinearGradient(92, 61, 440, 461);
      lg.addColorStop(0.35, "#00E5FF");
      lg.addColorStop(0.72, "#FFFFFF");
      ctx.globalAlpha = fill;
      ctx.fillStyle = lg;
      ctx.fill(mark, "evenodd");
    }
    if (fill < 1) {
      ctx.globalAlpha = 1 - fill;
      ctx.strokeStyle = "#00E5FF";
      ctx.lineWidth = 3;
      ctx.setLineDash([3000, 3000]);
      ctx.lineDashOffset = 3000 * (1 - draw);
      ctx.stroke(mark);
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Wordmark: letters rise and fade in one after another.
    letters.forEach((p, i) => {
      const k = out(span(t, 1.5 + i * 0.09, 1.95 + i * 0.09));
      if (k <= 0) return;
      ctx.save();
      ctx.globalAlpha = k;
      ctx.translate((W - wmW) / 2, wmTop + (1 - k) * 40);
      ctx.scale(wmScale, wmScale);
      ctx.fillStyle = "#F5F4F0";
      ctx.fill(p, "evenodd");
      ctx.restore();
    });

    // Tagline, line by line.
    lines.forEach((l, i) => {
      const k = out(span(t, 2.3 + i * 0.15, 2.8 + i * 0.15));
      if (k <= 0) return;
      ctx.globalAlpha = k;
      ctx.fillStyle = "#F5F4F0";
      ctx.font = `700 60px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(l, W / 2, tagTop + i * lineH + (1 - k) * 24);
    });

    // Site address.
    const s = out(span(t, 2.9 + lines.length * 0.15, 3.5 + lines.length * 0.15));
    if (s > 0) {
      ctx.globalAlpha = s;
      ctx.fillStyle = "#9FE9EE";
      ctx.font = `500 40px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(site, W / 2, textTop + (1 - s) * 20);
    }
    ctx.globalAlpha = 1;
  };

  frame(0);
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: format.type, videoBitsPerSecond: 8_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));

  recorder.start(250);
  const start = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const t = (performance.now() - start) / 1000;
      if (t >= DURATION) {
        frame(DURATION);
        resolve();
        return;
      }
      frame(t);
      onProgress?.(t / DURATION);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await new Promise((r) => setTimeout(r, 300));
  recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  await stopped;
  onProgress?.(1);
  return { blob: new Blob(chunks, { type: format.type.split(";")[0] }), ext: format.ext };
}
