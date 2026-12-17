import { ImageResponse } from "next/og";
import type { CSSProperties, ReactNode } from "react";
import { LOGO_DATA_URI as logo } from "@/components/brand/logo-data";
import { ACCENTS, C, aspectOf, imageData, isPortrait, loadFonts, topColor, wordmark, wordmarkHeight } from "./og";
import { PHONE, phoneBox, statusFg, statusIcons, svgUri } from "./phone-mockup";
import { FORMATS, type Carousel, type Format, type Slide } from "./carousel";
import { clip } from "./clip";

/**
 * One carousel slide as a PNG: feed (1080×1350, Instagram 4:5) or story (1080×1920,
 * TikTok / Reels). Every slide shares the same frame (brand, source, counter, segmented
 * progress), spacing on an 8px grid, and type sizes picked to fit the text so long and
 * short copy both land cleanly. In the tall format content keeps clear of the app overlays
 * at the top, bottom and right edge.
 */

const WM = wordmark();
const svg = (body: string, color: string) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
  ).toString("base64")}`;
const ICON = {
  check: (c: string) => svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', c),
  tip: (c: string) => svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>', c),
  note: (c: string) => svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>', c),
  warning: (c: string) => svg('<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.01"/>', c),
  link: (c: string) => svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', c),
  arrow: (c: string) => svg('<path d="M7 17L17 7M9 7h8v8"/>', c),
  /* Save (bookmark) and share (paper plane), drawn like Instagram's own buttons so the ask reads at a glance. */
  save: (c: string) => svg('<path d="M19 21l-7-5-7 5V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5z"/>', c),
  share: (c: string) => svg('<path d="M22 3L9.2 10.1M22 3l-7.4 18-4-8.7L2 8.4z"/>', c),
};

/* Footer row height (handle, progress, Save/Share pills); the cover's picture is sized around it. */
const FOOTER_H = 56;

/* The account on every slide, so a screenshot or repost still points back to it. */
const HANDLE = "@prcuisa";
const glyph = (body: string, color: string) =>
  `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body.replace(/CUR/g, color)}</svg>`).toString("base64")}`;
const SOCIAL = {
  instagram: (c: string) =>
    glyph('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="CUR" stroke-width="2.2"/><circle cx="12" cy="12" r="4.3" fill="none" stroke="CUR" stroke-width="2.2"/><circle cx="17.4" cy="6.6" r="1.35" fill="CUR"/>', c),
  // TikTok note (Simple Icons, CC0).
  tiktok: (c: string) =>
    glyph('<path fill="CUR" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>', c),
};

const words = {
  id: { swipe: "Geser", bio: "Link di bio", min: "menit baca", from: "PRCUISA Blog", save: "Simpan", share: "Bagikan" },
  en: { swipe: "Swipe", bio: "Link in bio", min: "min read", from: "PRCUISA Blog", save: "Save", share: "Share" },
};
const TONES = { note: "#5ab8ff", tip: C.lime, warning: "#ffb057" } as const;

/** Number of lines `s` wraps to at `size` px in `width` px (average glyph width ≈ k·size). */
function lineCount(s: string, width: number, size: number, k = 0.54) {
  const perLine = Math.max(1, Math.floor(width / (size * k)));
  let count = 1;
  let len = 0;
  for (const x of s.split(/\s+/).filter(Boolean)) {
    if (len && len + 1 + x.length > perLine) {
      count++;
      len = x.length;
    } else len += (len ? 1 : 0) + x.length;
  }
  return count;
}

/** Largest size at which the text fits in `lines` lines of `width` px (average glyph width ≈ k·size). */
function fit(s: string, width: number, lines: number, sizes: number[], k = 0.54) {
  const list = s.split(/\s+/).filter(Boolean);
  const longest = Math.max(0, ...list.map((x) => x.length));
  for (const size of sizes) {
    const perLine = Math.floor(width / (size * k));
    if (longest > perLine) continue;
    let count = 1;
    let len = 0;
    for (const x of list) {
      if (len && len + 1 + x.length > perLine) {
        count++;
        len = x.length;
      } else len += (len ? 1 : 0) + x.length;
    }
    if (count <= lines) return size;
  }
  return sizes[sizes.length - 1];
}

/** "Lead: rest" → bold lead and quieter rest. */
function split(s: string) {
  const m = s.match(/^([^:]{2,36}):\s+(.+)$/);
  return m ? { lead: m[1], rest: m[2] } : { lead: "", rest: s };
}


/** Illustrations (files named ill-…) are drawn without a browser or phone frame. */
const isArt = (src?: string) => !!src && /\/ill-[^/]+$/.test(src);

export async function carouselSlide(c: Carousel, format: Format, index: number) {
  const slide = c.slides[index];
  const { width: W, height: H } = FORMATS[format];
  const tall = format === "story";
  const a = ACCENTS[c.accent] ?? ACCENTS.teal;
  const w = words[c.lang];
  const total = c.slides.length;
  const last = index === total - 1;
  /* An illustration for this slide: its own field, or a cover/screenshot slot holding an ill- file. */
  const art = slide.art ?? ("image" in slide && isArt(slide.image) ? slide.image : undefined);

  const pad = tall ? { t: 200, r: 132, b: 340, l: 72 } : { t: 64, r: 72, b: 64, l: 72 };
  const inner = W - pad.l - pad.r;

  /*
   * Cover: the screenshot grows to fill the space the title block leaves, so there is
   * no empty band between the picture and the text, whatever the title's length.
   */
  const coverHeading = [92, 84, 76, 68, 60, 56];
  /* The description is shown whole: a long one gets a smaller size (up to 4 lines), never an ellipsis. */
  const coverBody = slide.kind === "cover" ? clip(slide.body ?? "", 280) : "";
  const coverBodyPx = fit(coverBody, inner, 4, tall ? [34, 32, 30, 28] : [32, 30, 28, 26], 0.5);
  const coverH = (() => {
    if (slide.kind !== "cover") return 0;
    const contentH = H - pad.t - pad.b - (56 + (tall ? 56 : 40)) - (FOOTER_H + (tall ? 56 : 40));
    const hPx = fit(slide.heading, inner, 3, coverHeading);
    const bodyText = coverBody;
    const textH =
      (slide.eyebrow ? 54 + 26 : 0) +
      Math.ceil(hPx * 1.06 * lineCount(slide.heading, inner, hPx)) +
      (bodyText ? 26 + Math.ceil(coverBodyPx * 1.45 * lineCount(bodyText, inner, coverBodyPx, 0.5)) : 0);
    const tilt = Math.ceil(inner * Math.sin((2 * Math.PI) / 180)); // the frame is rotated 2°
    const h = art ? contentH - textH - 40 - 12 : contentH - textH - 40 /* gap */ - 52 /* browser bar */ - 8 /* top margin */ - tilt - 12;
    return Math.max(300, Math.min(h, tall ? 960 : 700));
  })();
  /* Screenshot slides: the browser frame takes what the text leaves, so a long caption never runs into the footer. */
  const shotH = (() => {
    const max = tall ? 560 : 520;
    if (slide.kind !== "image") return max;
    const contentH = H - pad.t - pad.b - (56 + (tall ? 56 : 40)) - (FOOTER_H + (tall ? 56 : 40));
    const hPx = fit(slide.heading, inner, 2, [76, 68, 60, 52]);
    const textH =
      (slide.eyebrow ? 54 + 28 : 0) +
      Math.ceil(hPx * 1.06 * lineCount(slide.heading, inner, hPx)) +
      28 + 8 + 52 /* browser bar */ + 28 +
      (slide.caption ? Math.ceil(30 * 1.45 * lineCount(slide.caption, inner, 30, 0.5)) : 0);
    return Math.max(300, Math.min(max, contentH - textH - 24));
  })();
  const ctaH = tall ? 440 : 360;
  /* Phone screenshots (portrait) are framed as a phone instead of cropped into a browser window. */
  const phone = !art && slide.kind === "image" && (await isPortrait(slide.image));
  const phoneW = tall ? 360 : 420;
  const pb = phoneBox(phoneW);
  const barRgb = phone && slide.kind === "image" && slide.image ? await topColor(slide.image) : ([255, 255, 255] as [number, number, number]);
  /* Illustrations keep their own shape: as large as fits the slot, never cropped. */
  // Lines of text a list or steps slide needs (a point with a second line counts twice): the more, the less room the illustration gets.
  const items = slide.kind === "list" ? slide.points.slice(0, 5) : slide.kind === "steps" ? slide.steps.slice(0, 5) : [];
  const rows = items.length + items.filter((x) => split(x).lead).length;
  const artBand = tall ? (rows > 6 ? 360 : rows > 4 ? 480 : 600) : rows > 5 ? 280 : 380;
  const artSlot = slide.kind === "cover" ? coverH : slide.kind === "image" ? shotH + 52 : artBand;
  const ratio = art ? await aspectOf(art) : 16 / 9;
  const artW = Math.min(inner, Math.round(artSlot * ratio));
  const artH = Math.round(artW / ratio);
  const imgFor = (s: Slide) => {
    if (art) return imageData(art, artW, artH);
    if (phone && s.kind === "image") return imageData(s.image, pb.screenW, pb.shotH, "top");
    if (s.kind === "cover" && s.image) return imageData(s.image, inner, coverH, "top");
    if (s.kind === "image" && s.image) return imageData(s.image, inner, shotH, "top");
    if (s.kind === "cta" && s.image) return imageData(s.image, inner, ctaH, "top");
    return Promise.resolve(null);
  };
  const [fonts, img] = await Promise.all([loadFonts(), imgFor(slide)]);

  /* ---------- shared pieces ---------- */

  const eyebrow = (t: string, color = a.main) =>
    t ? (
      <div style={{ display: "flex" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 20px",
            borderRadius: 999,
            background: "rgba(11,17,18,0.6)",
            border: `2px solid ${color}66`,
            color,
            fontFamily: "Grotesk",
            fontWeight: 500,
            fontSize: 24,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          <div style={{ display: "flex", width: 10, height: 10, borderRadius: 99, background: color }} />
          {t}
        </div>
      </div>
    ) : null;

  const heading = (t: string, lines: number, sizes: number[], width = inner) => {
    const px = fit(t, width, lines, sizes);
    return <div style={{ display: "flex", flexShrink: 0, fontFamily: "Grotesk", fontWeight: 700, fontSize: px, lineHeight: 1.06, letterSpacing: -px / 34 }}>{t}</div>;
  };
  const body = (t: string, px = 36, extra: CSSProperties = {}) =>
    t ? <div style={{ display: "flex", fontSize: px, lineHeight: 1.45, color: "rgba(245,244,240,0.72)", ...extra }}>{t}</div> : null;

  const ghost = (t: string) => (
    <div
      style={{
        position: "absolute",
        right: pad.r - 16,
        top: pad.t + 72,
        display: "flex",
        fontFamily: "Grotesk",
        fontWeight: 700,
        fontSize: tall ? 380 : 340,
        lineHeight: 1,
        letterSpacing: -16,
        color: a.main,
        opacity: 0.08,
      }}
    >
      {t}
    </div>
  );

  const browser = (h: number, url: string) =>
    img ? (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: inner,
          borderRadius: 28,
          overflow: "hidden",
          background: "#1a2425",
          border: "2px solid rgba(245,244,240,0.12)",
          boxShadow: `0 40px 100px ${a.glow}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, height: 52, padding: "0 22px", background: "#202c2e" }}>
          {["#ff6b5e", "#ffbd2e", "#28c940"].map((d) => (
            <div key={d} style={{ display: "flex", width: 14, height: 14, borderRadius: 99, background: d, opacity: 0.85 }} />
          ))}
          <div
            style={{
              display: "flex",
              flex: 1,
              marginLeft: 16,
              height: 30,
              alignItems: "center",
              padding: "0 16px",
              borderRadius: 99,
              background: "rgba(245,244,240,0.08)",
              fontSize: 18,
              color: "rgba(245,244,240,0.55)",
            }}
          >
            {url}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} width={inner} height={h} alt="" style={{ objectFit: "cover" }} />
      </div>
    ) : null;

  /** An illustration: no frame, just rounded corners and a soft glow, centred. */
  // A transparent illustration sits straight on the slide; an opaque one gets rounded corners and a glow.
  const cutOut = !!art && !!img?.startsWith("data:image/png");
  const artView = () =>
    img ? (
      // A cut-out fills a fixed slot and sits in its exact centre, whatever its shape.
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", width: inner, ...(cutOut ? { height: artSlot } : {}) }}>
        <div style={cutOut ? { display: "flex" } : { display: "flex", borderRadius: 36, overflow: "hidden", boxShadow: `0 30px 90px ${a.glow}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} width={artW} height={artH} alt="" />
        </div>
      </div>
    ) : null;

  /* ---------- slide bodies ---------- */

  let content: ReactNode = null;
  let backdrop: ReactNode = null;
  const sectionNo = (e: string) => e.match(/\d+/)?.[0] ?? String(index).padStart(2, "0");
  const stack = (gap: number, justify: CSSProperties["justifyContent"] = "center") => ({ display: "flex", flexDirection: "column" as const, flex: 1, justifyContent: justify, gap });

  switch (slide.kind) {
    case "cover":
      backdrop = img ? null : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} width={760} height={760} alt="" style={{ position: "absolute", right: -220, top: tall ? 420 : 180, opacity: 0.06 }} />
      );
      content = (
        <div style={{ ...stack(img ? 40 : 28, img ? "space-between" : "flex-end"), overflow: "hidden" }}>
          {img && art ? artView() : null}
          {img && !art ? (
            <div style={{ display: "flex", transform: "rotate(-2deg)", marginTop: 8 }}>{browser(coverH, c.source.kind === "article" ? `${c.link}` : (c.project?.domain ?? "prcuisa.com"))}</div>
          ) : null}
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            {eyebrow(slide.eyebrow)}
            {heading(slide.heading, 3, img ? coverHeading : [112, 104, 96, 88, 80, 72, 64])}
            {body(coverBody, coverBodyPx)}
          </div>
        </div>
      );
      break;

    case "quote":
      content = (
        <div style={stack(36)}>
          <div style={{ display: "flex", height: 120, fontFamily: "Grotesk", fontWeight: 700, fontSize: 240, lineHeight: 1, color: a.main }}>“</div>
          <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 500, fontSize: fit(slide.body, inner, tall ? 8 : 6, [64, 58, 52, 48, 44, 40], 0.5), lineHeight: 1.22, letterSpacing: -1 }}>
            {slide.body}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "rgba(245,244,240,0.55)" }}>
            <div style={{ display: "flex", width: 40, height: 3, background: "rgba(245,244,240,0.35)" }} />
            {c.source.kind === "article" ? w.from : c.label}
          </div>
        </div>
      );
      break;

    case "text":
      backdrop = ghost(sectionNo(slide.eyebrow));
      content = (
        <div style={stack(32)}>
          {eyebrow(slide.eyebrow)}
          {heading(slide.heading, art ? 2 : 3, art ? [72, 64, 56, 50] : [96, 88, 80, 72, 64, 56])}
          <div style={{ display: "flex", width: 96, height: 6, borderRadius: 99, background: a.main }} />
          {body(slide.body, fit(slide.body, inner, art ? (tall ? 6 : 4) : tall ? 9 : 7, [40, 38, 36, 34, 32, 30, 28], 0.5))}
        </div>
      );
      break;

    case "list": {
      const pts = slide.points.slice(0, 5);
      const dense = !!art || pts.length > 4 || pts.some((p) => p.length > 70);
      backdrop = ghost(sectionNo(slide.eyebrow));
      content = (
        <div style={stack(28)}>
          {eyebrow(slide.eyebrow)}
          {heading(slide.heading, 2, art ? [64, 56, 50, 46] : [80, 72, 64, 56, 52])}
          <div style={{ display: "flex", flexDirection: "column", marginTop: art ? 0 : 8 }}>
            {pts.map((p, i) => {
              const { lead, rest } = split(p);
              return (
                <div key={p} style={{ display: "flex", gap: 24, padding: `${art && !tall ? 14 : dense ? 22 : 28}px 0`, borderTop: i ? "2px solid rgba(245,244,240,0.08)" : "2px solid transparent" }}>
                  <div style={{ display: "flex", flexShrink: 0, alignItems: "center", justifyContent: "center", width: 48, height: 48, borderRadius: 99, background: a.soft }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ICON.check(a.main)} width={28} height={28} alt="" />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 6, paddingTop: lead ? 2 : 4 }}>
                    {lead ? <span style={{ fontFamily: "Grotesk", fontWeight: 700, fontSize: dense ? 32 : 36, lineHeight: 1.2 }}>{lead}</span> : null}
                    <span style={{ fontSize: lead ? (dense ? 26 : 28) : dense ? 30 : 34, lineHeight: 1.38, color: lead ? "rgba(245,244,240,0.66)" : "rgba(245,244,240,0.92)" }}>{rest}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
      break;
    }

    case "steps": {
      const steps = slide.steps.slice(0, 5);
      backdrop = ghost(sectionNo(slide.eyebrow));
      content = (
        <div style={stack(28)}>
          {eyebrow(slide.eyebrow)}
          {heading(slide.heading, 2, art ? [64, 56, 50, 46] : [84, 76, 68, 60, 52])}
          <div style={{ display: "flex", flexDirection: "column", marginTop: art ? 4 : 16 }}>
            {steps.map((s, i) => {
              const { lead, rest } = split(s);
              const more = i < steps.length - 1;
              return (
                <div key={s} style={{ display: "flex", gap: 32 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 76,
                        height: 76,
                        borderRadius: 24,
                        background: i === 0 ? a.main : a.soft,
                        border: `2px solid ${a.main}`,
                        color: i === 0 ? C.ink : a.main,
                        fontFamily: "Grotesk",
                        fontWeight: 700,
                        fontSize: 38,
                      }}
                    >
                      {i + 1}
                    </div>
                    {more ? <div style={{ display: "flex", width: 3, flex: 1, minHeight: 28, background: `${a.main}40` }} /> : null}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 6, paddingTop: lead ? 10 : 16, paddingBottom: more ? (art ? (tall ? 28 : 12) : tall ? 52 : 36) : 0 }}>
                    {lead ? <span style={{ fontFamily: "Grotesk", fontWeight: 700, fontSize: 36, lineHeight: 1.2 }}>{lead}</span> : null}
                    <span style={{ fontSize: lead ? 28 : s.length > 60 ? 32 : 36, lineHeight: 1.38, color: lead ? "rgba(245,244,240,0.66)" : C.paper }}>{rest}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
      break;
    }

    case "image":
      if (phone && img) {
        const barBg = `rgb(${barRgb.join(",")})`;
        const barFg = statusFg(barRgb);
        const depth = Math.round(phoneW * PHONE.buttonDepth);
        const device = (
          <div style={{ display: "flex", position: "relative", width: phoneW + depth * 2, height: pb.h + 40, paddingLeft: depth }}>
            {/* Ground shadow */}
            <div style={{ display: "flex", position: "absolute", left: phoneW * 0.08, bottom: 4, width: phoneW * 0.88, height: 26, borderRadius: 999, backgroundImage: "radial-gradient(ellipse at center, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)" }} />
            {/* Side buttons */}
            {PHONE.buttons.map(([side, top, len]) => (
              <div
                key={`${side}${top}`}
                style={{ display: "flex", position: "absolute", top: Math.round(phoneW * top), left: side === "left" ? 0 : depth + phoneW - 1, width: depth + 1, height: Math.round(phoneW * len), borderRadius: 3, background: PHONE.colors.button }}
              />
            ))}
            {/* Frame → bezel → screen */}
            <div style={{ display: "flex", width: phoneW, height: pb.h, padding: pb.frame, borderRadius: pb.radius, backgroundImage: PHONE.colors.frame, boxShadow: `0 40px 90px ${a.glow}` }}>
              <div style={{ display: "flex", flex: 1, padding: pb.bezel, borderRadius: pb.bezelRadius, background: PHONE.colors.bezel }}>
                <div style={{ display: "flex", flexDirection: "column", position: "relative", width: pb.screenW, height: pb.screenH, borderRadius: pb.screenRadius, overflow: "hidden", background: barBg }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: pb.bar, padding: `0 ${Math.round(phoneW * 0.085)}px`, color: barFg }}>
                    <span style={{ fontFamily: "Inter", fontWeight: 600, fontSize: Math.round(phoneW * 0.045) }}>9:41</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={svgUri(statusIcons(barFg))} width={Math.round(phoneW * 0.17)} height={Math.round(phoneW * 0.03)} alt="" />
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} width={pb.screenW} height={pb.shotH} alt="" style={{ objectFit: "cover" }} />
                  {/* Dynamic Island */}
                  <div style={{ display: "flex", position: "absolute", top: pb.island.top, left: (pb.screenW - pb.island.w) / 2, width: pb.island.w, height: pb.island.h, borderRadius: 999, background: PHONE.colors.island }} />
                </div>
              </div>
            </div>
          </div>
        );
        const textW = tall ? inner : inner - phoneW - 2 * depth - 48;
        const copy = (
          <div style={{ display: "flex", flexDirection: "column", gap: 24, width: textW }}>
            {eyebrow(slide.eyebrow)}
            {heading(slide.heading, tall ? 2 : 4, tall ? [72, 64, 56, 48] : [64, 56, 50, 44], textW)}
            {body(slide.caption, tall ? 30 : 28)}
          </div>
        );
        content = tall ? (
          <div style={{ ...stack(36), alignItems: "flex-start" }}>
            {copy}
            <div style={{ display: "flex", width: inner, justifyContent: "center" }}>{device}</div>
          </div>
        ) : (
          <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 56 }}>
            {copy}
            {device}
          </div>
        );
        break;
      }
      content = (
        <div style={stack(28)}>
          {eyebrow(slide.eyebrow)}
          {heading(slide.heading, 2, [76, 68, 60, 52])}
          <div style={{ display: "flex", marginTop: 8 }}>{art ? artView() : browser(shotH, c.project?.domain ?? c.link ?? "prcuisa.com")}</div>
          {body(slide.caption, 30)}
        </div>
      );
      break;

    case "stat":
      content = (
        <div style={stack(24)}>
          <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: fit(slide.value, inner, 1, art ? [200, 170, 140, 120] : [340, 280, 220, 170, 130], 0.6), lineHeight: 0.95, letterSpacing: -8, color: a.main }}>
            {slide.value}
          </div>
          {heading(slide.label, 2, art ? [60, 54, 48] : [76, 68, 60, 52])}
          {body(slide.body, art ? 30 : 36)}
        </div>
      );
      break;

    case "note": {
      const tone = TONES[slide.tone];
      const label = { note: c.lang === "id" ? "Catatan" : "Note", tip: "Tips", warning: c.lang === "id" ? "Perhatian" : "Heads-up" }[slide.tone];
      content = (
        <div style={stack(0)}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 28,
              padding: art ? "36px 44px" : "56px 52px",
              borderRadius: 40,
              background: "rgba(245,244,240,0.05)",
              border: `2px solid ${tone}55`,
              boxShadow: `0 40px 120px ${tone}22`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 76, height: 76, borderRadius: 24, background: `${tone}22` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ICON[slide.tone](tone)} width={42} height={42} alt="" />
              </div>
              <span style={{ fontFamily: "Grotesk", fontWeight: 500, fontSize: 28, letterSpacing: 4, textTransform: "uppercase", color: tone }}>{label}</span>
            </div>
            {slide.heading ? heading(slide.heading, 2, art ? [54, 48, 44] : [68, 60, 54, 48], inner - 104) : null}
            {body(slide.body, fit(slide.body, inner - 104, art ? (tall ? 6 : 4) : 7, [40, 38, 36, 34, 32, 30, 28], 0.5), { color: "rgba(245,244,240,0.82)" })}
          </div>
        </div>
      );
      break;
    }

    case "cta": {
      const sub = slide.minutes ? `${slide.minutes} ${w.min}` : slide.link;
      content = (
        <div style={stack(36)}>
          {heading(slide.heading, 2, art ? [72, 64, 56] : [96, 88, 80, 72, 64])}
          <div style={{ display: "flex", flexDirection: "column", borderRadius: 32, overflow: "hidden", background: C.paper, color: C.ink, boxShadow: `0 40px 120px ${a.glow}` }}>
            {img && !art ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img} width={inner} height={ctaH} alt="" style={{ objectFit: "cover" }} />
            ) : null}
            <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "30px 36px 34px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 600, color: C.teal }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ICON.link(C.teal)} width={24} height={24} alt="" />
                {slide.link}
              </div>
              {slide.body ? (
                <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: fit(slide.body, inner - 72, 2, [44, 40, 36, 32]), lineHeight: 1.12, letterSpacing: -1 }}>
                  {clip(slide.body, 110)}
                </div>
              ) : null}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 80, height: 80, borderRadius: 99, background: a.main }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ICON.arrow(C.ink)} width={40} height={40} alt="" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontFamily: "Grotesk", fontWeight: 700, fontSize: 34 }}>{w.bio}</span>
              <span style={{ fontSize: 24, color: "rgba(245,244,240,0.6)" }}>{sub}</span>
            </div>
          </div>
        </div>
      );
      break;
    }
  }

  /* Text slides with an illustration: the drawing on top, the slide below it, no big number behind. */
  if (art && img && slide.kind !== "cover" && slide.kind !== "image") {
    backdrop = null;
    content = (
      <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: tall ? 48 : 32 }}>
        {artView()}
        {content}
      </div>
    );
  }

  /* ---------- frame ---------- */

  const flip = index % 2 === 1;
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: `${pad.t}px ${pad.r}px ${pad.b}px ${pad.l}px`,
          background: C.ink,
          backgroundImage: `radial-gradient(circle at ${flip ? "100% 0%" : "0% 0%"}, ${a.glow}, transparent 46%), radial-gradient(circle at ${flip ? "0% 100%" : "100% 100%"}, rgba(200,241,105,0.10), transparent 46%), linear-gradient(to bottom, rgba(245,244,240,0.04) 1px, transparent 1px), linear-gradient(to right, rgba(245,244,240,0.04) 1px, transparent 1px)`,
          backgroundSize: "100% 100%, 100% 100%, 72px 72px, 72px 72px",
          color: C.paper,
          fontFamily: "Inter",
        }}
      >
        {backdrop}

        {/* Header: brand, source and slide number */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 56, marginBottom: tall ? 56 : 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={48} height={48} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={WM} width={176} height={wordmarkHeight(176)} alt="" />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: "Grotesk", fontWeight: 500, fontSize: 24 }}>
            <span style={{ color: "rgba(245,244,240,0.6)", letterSpacing: 2, textTransform: "uppercase" }}>{c.label}</span>
            <div style={{ display: "flex", width: 2, height: 22, background: "rgba(245,244,240,0.2)" }} />
            <span style={{ display: "flex", color: "rgba(245,244,240,0.5)" }}>
              <span style={{ color: C.paper, fontWeight: 700 }}>{String(index + 1).padStart(2, "0")}</span>
              {`/${String(total).padStart(2, "0")}`}
            </span>
          </div>
        </div>

        {content}

        {/*
          Footer: the account (Instagram + TikTok) on every slide, segmented progress, and on the
          right a swipe hint, or on the last slide, once the value has landed, Save and Share.
        */}
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: tall ? 56 : 40, height: FOOTER_H }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "Grotesk", fontWeight: 600, fontSize: 24, color: "rgba(245,244,240,0.78)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SOCIAL.instagram("#F5F4F0")} width={26} height={26} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SOCIAL.tiktok("#F5F4F0")} width={24} height={24} alt="" />
            <span style={{ marginLeft: 4 }}>{HANDLE}</span>
          </div>
          <div style={{ display: "flex", flex: 1, gap: 6 }}>
            {Array.from({ length: total }, (_, i) => (
              <div key={i} style={{ display: "flex", flex: 1, height: 6, borderRadius: 99, background: i < index ? `${a.main}88` : i === index ? a.main : "rgba(245,244,240,0.14)" }} />
            ))}
          </div>
          {last ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {([["save", w.save], ["share", w.share]] as const).map(([k, label], i) => (
                <div
                  key={k}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    height: 56,
                    padding: "0 22px 0 18px",
                    borderRadius: 99,
                    fontFamily: "Grotesk",
                    fontWeight: 700,
                    fontSize: 24,
                    ...(i === 0 ? { background: a.main, color: C.ink } : { border: `2px solid ${a.main}`, color: a.main }),
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ICON[k](i === 0 ? C.ink : a.main)} width={26} height={26} alt="" />
                  {label}
                </div>
              ))}
            </div>
          ) : (
            <span style={{ fontFamily: "Grotesk", fontWeight: 500, fontSize: 24, color: a.main }}>{`${w.swipe} →`}</span>
          )}
        </div>
      </div>
    ),
    { width: W, height: H, fonts }
  );
}
