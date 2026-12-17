import { ImageResponse } from "next/og";
import { LOGO_DATA_URI as logo } from "@/components/brand/logo-data";
import { site } from "@/config/site";
import { formatDate, type Post } from "./blog";
import { C, aspectOf, clip, imageData, loadFonts, wordmark as wordmarkUri, wordmarkHeight } from "./og";
import { isIllustration, shareImage } from "@/lib/illustration";

export const STORY_SIZE = { width: 1080, height: 1920 };

const wordmark = wordmarkUri();

/** Widest the cover gets: the card is 1080 wide with 72px margins. */
const ART_W = 936;
/** Tallest the cover gets, so a portrait image leaves room for the text. */
const ART_MAX_H = 640;

/**
 * A 1080×1920 Instagram Story card for an article, built around its cover, like the carousel template:
 * the cover sits centred with no browser frame. A cut-out illustration (ill-… files, transparent)
 * stays transparent and floats on the brand background; a photo or screenshot gets rounded
 * corners and a glow over a blurred copy of itself.
 * Brand and call to action stay out of the top and bottom ~220px that Instagram covers with its own UI.
 */
export async function storyImage(p: Post) {
  const id = p.lang === "id";
  const art = isIllustration(p.cover);
  const ratio = await aspectOf(shareImage(p.cover));
  const artW = Math.min(ART_W, Math.round(ART_MAX_H * ratio));
  const artH = Math.round(artW / ratio);
  const [font, cover, backdrop] = await Promise.all([
    loadFonts(),
    // The transparent original of an illustration; the opaque share copy of anything else.
    imageData(art ? p.cover : shareImage(p.cover), artW, artH, "top"),
    art ? Promise.resolve(null) : imageData(shareImage(p.cover), 360, 640, "centre", { blur: 12, brightness: 0.42 }),
  ]);
  const cutOut = !!cover?.startsWith("data:image/png");
  const host = site.url.replace(/^https?:\/\//, "");
  const title = clip(p.title, 84);
  const titleSize = title.length > 60 ? 60 : title.length > 38 ? 70 : 86;
  const excerpt = p.excerpt.length > 110 ? `${p.excerpt.slice(0, 110).replace(/\s+\S*$/, "").replace(/[\s,;:.]+$/, "")}…` : p.excerpt;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: C.ink, color: C.paper, fontFamily: "Inter" }}>
        {/* Backdrop: the cover photo, blurred, under a dark wash so text stays readable */}
        {backdrop ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={backdrop} width={1080} height={1920} alt="" style={{ position: "absolute", left: 0, top: 0, objectFit: "cover" }} />
        ) : null}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1080,
            height: 1920,
            display: "flex",
            backgroundImage: backdrop
              ? "linear-gradient(to bottom, rgba(11,17,18,0.72) 0%, rgba(11,17,18,0.45) 32%, rgba(11,17,18,0.88) 55%, rgba(11,17,18,0.97) 100%)"
              : "radial-gradient(circle at 10% 0%, rgba(0,229,255,0.30), transparent 42%), radial-gradient(circle at 100% 100%, rgba(200,241,105,0.18), transparent 45%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1080,
            height: 1920,
            display: "flex",
            backgroundImage: "linear-gradient(to bottom, rgba(0,229,255,0.06) 1px, transparent 1px), linear-gradient(to right, rgba(0,229,255,0.06) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />

        <div style={{ position: "relative", display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "200px 72px 230px" }}>
          {/* Brand: the same lockup as the navbar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} width={64} height={64} alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={wordmark} width={236} height={wordmarkHeight(236)} alt="" />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 24px",
                borderRadius: 999,
                border: "2px solid rgba(245,244,240,0.22)",
                background: "rgba(11,17,18,0.45)",
                fontFamily: "Grotesk",
                fontWeight: 500,
                fontSize: 26,
                letterSpacing: 3,
                textTransform: "uppercase",
                color: "rgba(245,244,240,0.9)",
              }}
            >
              <div style={{ display: "flex", width: 12, height: 12, borderRadius: 99, background: C.lime }} />
              {id ? "Artikel baru" : "New article"}
            </div>
          </div>

          {/* The cover, centred with no frame (as in the carousel template) */}
          <div style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 0 }}>
          <div style={{ display: "flex", position: "relative" }}>
            {cover ? (
              <div
                style={
                  cutOut
                    ? { display: "flex" }
                    : { display: "flex", borderRadius: 36, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,0.55), 0 0 90px rgba(0,229,255,0.18)" }
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} width={artW} height={artH} alt="" />
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  width: ART_W,
                  height: Math.round(ART_W / (16 / 9)),
                  borderRadius: 36,
                  alignItems: "center",
                  justifyContent: "center",
                  background: `linear-gradient(135deg, ${C.teal}, #10292b 60%, ${C.ink})`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo} width={260} height={260} alt="" style={{ opacity: 0.35 }} />
              </div>
            )}
            {/* Reading time sticker */}
            <div
              style={{
                position: "absolute",
                right: cutOut ? 0 : -18,
                bottom: cutOut ? -10 : -34,
                display: "flex",
                alignItems: "center",
                padding: "16px 28px",
                borderRadius: 999,
                background: C.lime,
                color: C.ink,
                fontFamily: "Grotesk",
                fontWeight: 700,
                fontSize: 30,
                transform: "rotate(4deg)",
                boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
              }}
            >
              {id ? `${p.minutes} mnt baca` : `${p.minutes} min read`}
            </div>
          </div>
          </div>

          {/* Text */}
          <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 40, marginBottom: 48 }}>
            {p.tags.length ? (
              <div style={{ display: "flex", gap: 12 }}>
                {p.tags.slice(0, 2).map((tag) => (
                  <div
                    key={tag}
                    style={{
                      display: "flex",
                      padding: "9px 20px",
                      borderRadius: 999,
                      background: "rgba(0,229,255,0.12)",
                      border: "2px solid rgba(0,229,255,0.4)",
                      color: "#7eeef7",
                      fontFamily: "Grotesk",
                      fontWeight: 500,
                      fontSize: 22,
                      letterSpacing: 2,
                      textTransform: "uppercase",
                    }}
                  >
                    {tag}
                  </div>
                ))}
              </div>
            ) : null}
            <div style={{ display: "flex", fontFamily: "Grotesk", fontWeight: 700, fontSize: titleSize, lineHeight: 1.04, letterSpacing: -2 }}>{title}</div>
            {excerpt ? <div style={{ display: "flex", fontSize: 31, lineHeight: 1.42, color: "rgba(245,244,240,0.72)" }}>{excerpt}</div> : null}
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 25, color: "rgba(245,244,240,0.6)" }}>
              <span style={{ color: "rgba(245,244,240,0.9)", fontWeight: 600 }}>{p.author}</span>
              <span>·</span>
              <span>{formatDate(p.publishedAt, p.lang)}</span>
            </div>
          </div>

          {/* Call to action */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "28px 28px 28px 44px",
              borderRadius: 999,
              background: C.paper,
              color: C.ink,
              boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontFamily: "Grotesk", fontWeight: 700, fontSize: 36, letterSpacing: -0.5 }}>{id ? "Baca selengkapnya" : "Read the full article"}</span>
              <span style={{ fontSize: 26, color: C.teal, fontWeight: 600 }}>{`${host}/blog`}</span>
            </div>
            <div
              style={{
                display: "flex",
                width: 88,
                height: 88,
                borderRadius: 99,
                alignItems: "center",
                justifyContent: "center",
                background: C.ink,
                color: C.cyan,
                fontSize: 44,
                fontWeight: 600,
              }}
            >
              ↗
            </div>
          </div>
        </div>
      </div>
    ),
    { ...STORY_SIZE, fonts: await font }
  );
}
