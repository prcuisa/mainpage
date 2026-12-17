"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Clapperboard, Copy, Download, ExternalLink, FileArchive, FileText, Loader2, PenLine, Share2, Sparkles } from "lucide-react";
import { logoAnimation, videoFormat } from "@/lib/logo-animation";
import { CLIP_COUNTS, CLIP_SECONDS, type ClipCount } from "@/lib/video-clips";
import type { VideoPrompts } from "@/lib/video-prompt";
import { imagesToPdf } from "@/lib/pdf";
import { zip } from "@/lib/zip";

type Format = "feed" | "story";
const FORMATS: Record<Format, { label: string; ratio: string; hint: string; w: number; h: number }> = {
  feed: { label: "Instagram feed", ratio: "4:5", hint: "Carousel di feed Instagram / Facebook", w: 1080, h: 1350 },
  story: { label: "TikTok · Reels", ratio: "9:16", hint: "TikTok photo mode, Reels dan Story", w: 1080, h: 1920 },
};

export type VideoAsset = { name: string; label: string; file: string; src: string };

type Props = { slug: string; title: string; count: number; caption: string; linkedin?: string; video: VideoPrompts; assets: VideoAsset[]; site: string; editHref: string; editLabel: string; autoNote?: string };

/** Preview, download and share one carousel's slides. */
export function CarouselStudio({ slug, title, count, caption, linkedin, video, assets, site, editHref, editLabel, autoNote }: Props) {
  const [format, setFormat] = useState<Format>("feed");
  const [canFiles, setCanFiles] = useState(false);
  const [busy, setBusy] = useState<"" | "zip" | "pdf" | "share" | "assets" | "anim">("");
  const [anim, setAnim] = useState<{ url: string; name: string } | null>(null);
  const [animProgress, setAnimProgress] = useState(0);
  const [canAnim, setCanAnim] = useState(false);
  const [clips, setClips] = useState<ClipCount>(1);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState("");
  const [note, setNote] = useState("");
  const [active, setActive] = useState(0);
  const files = useRef<Partial<Record<Format, File[]>>>({});
  const strip = useRef<HTMLOListElement>(null);

  // ?v= changes every deploy, so browsers never reuse a slide drawn by an older version.
  const src = useCallback((f: Format, n: number) => `/social/${slug}/${f}/${n}?v=${process.env.SLIDE_VERSION}`, [slug]);
  const name = useCallback((f: Format, n: number) => `${slug}-${f}-${String(n).padStart(2, "0")}.png`, [slug]);

  const load = useCallback(
    async (f: Format) => {
      if (files.current[f]) return files.current[f]!;
      const list = await Promise.all(
        Array.from({ length: count }, async (_, i) => {
          const b = await (await fetch(src(f, i + 1))).blob();
          return new File([b], name(f, i + 1), { type: "image/png" });
        })
      );
      files.current[f] = list;
      return list;
    },
    [count, src, name]
  );

  // Fetch the slides ahead of time: phones only open the share sheet straight from a tap.
  useEffect(() => {
    let cancelled = false;
    setReady(Boolean(files.current[format]));
    load(format)
      .then((list) => {
        if (cancelled) return;
        setReady(true);
        setCanFiles(Boolean(navigator.canShare?.({ files: list })));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [format, load]);

  useEffect(() => setCanAnim(Boolean(videoFormat())), []);
  useEffect(() => () => (anim ? URL.revokeObjectURL(anim.url) : undefined), [anim]);

  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(""), 8000);
    return () => window.clearTimeout(id);
  }, [note]);

  // Track the slide in view for the counter.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { root: el, threshold: 0.6 }
    );
    el.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [format, count]);

  const scrollBy = (d: number) => {
    const el = strip.current;
    const li = el?.querySelector("li");
    if (el && li) el.scrollBy({ left: d * (li.clientWidth + 16), behavior: "smooth" });
  };

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied((k) => (k === key ? "" : k)), 2000);
    } catch {
      setNote("Browser memblokir salin otomatis. Tekan lama teksnya, lalu salin manual.");
    }
  };

  const save = (blob: Blob, filename: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  const downloadZip = async () => {
    setBusy("zip");
    try {
      const list = await load(format);
      save(await zip(list.map((f) => ({ name: f.name, blob: f }))), `${slug}-${format}.zip`);
      setNote(`${count} slide terunduh dalam satu ZIP.`);
    } finally {
      setBusy("");
    }
  };

  // LinkedIn shows a PDF as a swipeable document post; 4:5 is its recommended carousel shape.
  const downloadPdf = async () => {
    setBusy("pdf");
    try {
      const list = await load("feed");
      save(await imagesToPdf(list, { title, author: "PRCUISA" }), `${slug}-linkedin.pdf`);
      setNote(`PDF ${count} halaman siap. Di LinkedIn: Mulai postingan → + → Tambah dokumen.`);
    } catch {
      setNote("PDF gagal dibuat di browser ini. Coba lagi, atau unduh ZIP-nya.");
    } finally {
      setBusy("");
    }
  };

  const share = async () => {
    const list = files.current[format];
    if (!list) return;
    navigator.clipboard?.writeText(caption).catch(() => {});
    setBusy("share");
    try {
      await navigator.share({ files: list });
      setNote("Caption sudah disalin: tempel saat posting.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote("Tidak bisa membagikan dari browser ini. Unduh ZIP-nya saja.");
    } finally {
      setBusy("");
    }
  };

  const downloadAssets = async () => {
    setBusy("assets");
    try {
      const files = await Promise.all(assets.map(async (a) => ({ name: a.file, blob: await (await fetch(a.src)).blob() })));
      save(await zip(files), `${slug}-aset-video.zip`);
      setNote(`${assets.length} aset terunduh dalam satu ZIP.`);
    } catch {
      setNote("Gagal mengunduh aset. Coba lagi, atau unduh satu per satu.");
    } finally {
      setBusy("");
    }
  };

  const makeAnimation = async () => {
    setBusy("anim");
    setAnimProgress(0);
    try {
      const { blob, ext } = await logoAnimation(site, video.tagline, setAnimProgress);
      setAnim({ url: URL.createObjectURL(blob), name: `prcuisa-animasi-logo.${ext}` });
      setNote(ext === "mp4" ? "Animasi logo siap: sambung di akhir video." : "Animasi WebM siap. Untuk MP4, buat ulang di Chrome terbaru atau Safari.");
    } catch {
      setNote("Animasi gagal dibuat di browser ini. Coba Chrome atau Safari terbaru.");
    } finally {
      setBusy("");
    }
  };

  const fmt = FORMATS[format];

  return (
    <div className="carousel-studio">
      <div className="carousel-studio__bar">
        <div role="tablist" aria-label="Format" className="carousel-seg">
          {(Object.keys(FORMATS) as Format[]).map((f) => (
            <button key={f} type="button" role="tab" aria-selected={format === f} onClick={() => setFormat(f)}>
              {FORMATS[f].label}
              <small>{FORMATS[f].ratio}</small>
            </button>
          ))}
        </div>
        <p className="carousel-studio__hint">
          {fmt.hint} · {fmt.w}×{fmt.h}px · {count} slide
        </p>
      </div>

      <div className="carousel-strip-wrap">
        <ol ref={strip} className="carousel-strip" data-format={format} aria-label={`Slide ${title}`}>
          {Array.from({ length: count }, (_, i) => (
            <li key={`${format}-${i}`} data-i={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src(format, i + 1)} alt={`Slide ${i + 1} dari ${count}`} width={fmt.w} height={fmt.h} loading={i < 3 ? "eager" : "lazy"} />
              <a href={src(format, i + 1)} download={name(format, i + 1)} className="carousel-strip__dl" aria-label={`Unduh slide ${i + 1}`}>
                <Download className="h-4 w-4" aria-hidden />
              </a>
            </li>
          ))}
        </ol>
        <div className="carousel-strip__nav">
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Slide sebelumnya" disabled={active === 0}>
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <span>
            {active + 1} / {count}
          </span>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Slide berikutnya" disabled={active >= count - 1}>
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      <div className="carousel-studio__grid">
        <section className="carousel-panel" aria-labelledby="post-h">
          <h2 id="post-h">Posting</h2>
          <ol className="carousel-steps">
            <li>{canFiles ? "Ketuk Bagikan, lalu pilih Instagram atau TikTok." : "Unduh ZIP, ekstrak, lalu kirim gambarnya ke HP."}</li>
            <li>Instagram: Postingan baru → pilih semua slide berurutan. TikTok: + → Foto → pilih slide.</li>
            <li>Reels / TikTok video: salin prompt film pendek di bawah, buat di Gemini, lalu unggah videonya dengan caption ini.</li>
            <li>LinkedIn: unduh PDF (format 4:5), lalu Mulai postingan → + → Tambah dokumen, beri judul.</li>
            <li>Tempel caption (sudah termasuk link dan hashtag).</li>
          </ol>
          <div className="carousel-actions">
            {canFiles ? (
              <button type="button" className="carousel-btn carousel-btn--primary" onClick={share} disabled={!ready || Boolean(busy)}>
                {busy === "share" || !ready ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Share2 className="h-4 w-4" aria-hidden />}
                Bagikan {count} slide
              </button>
            ) : null}
            <button type="button" className={`carousel-btn ${canFiles ? "" : "carousel-btn--primary"}`} onClick={downloadZip} disabled={Boolean(busy)}>
              {busy === "zip" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <FileArchive className="h-4 w-4" aria-hidden />}
              Unduh semua (ZIP)
            </button>
            <button type="button" className="carousel-btn" onClick={downloadPdf} disabled={Boolean(busy)}>
              {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <FileText className="h-4 w-4" aria-hidden />}
              Unduh PDF (LinkedIn)
            </button>
            <a className="carousel-btn carousel-btn--ghost" href={editHref}>
              <PenLine className="h-4 w-4" aria-hidden />
              {editLabel}
            </a>
          </div>
          {autoNote ? <p className="carousel-auto">{autoNote}</p> : null}
          <p className="carousel-note" role="status" aria-live="polite" data-show={Boolean(note)}>
            {note}
          </p>
        </section>

        <section className="carousel-panel" aria-labelledby="cap-h">
          <div className="carousel-panel__head">
            <h2 id="cap-h">Caption</h2>
            <button type="button" className="carousel-btn carousel-btn--sm" onClick={() => copy("caption", caption)} disabled={!caption}>
              {copied === "caption" ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
              {copied === "caption" ? "Disalin" : "Salin caption"}
            </button>
          </div>
          <p className="carousel-caption">{caption || "Belum ada caption. Tambahkan di Studio."}</p>
          <small className="carousel-caption__count">{caption.length} / 2.200 karakter</small>
        </section>

        {linkedin ? (
          <section className="carousel-panel" aria-labelledby="li-h">
            <div className="carousel-panel__head">
              <h2 id="li-h">Caption LinkedIn</h2>
              <button type="button" className="carousel-btn carousel-btn--sm" onClick={() => copy("linkedin", linkedin)}>
                {copied === "linkedin" ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                {copied === "linkedin" ? "Disalin" : "Salin caption"}
              </button>
            </div>
            <p className="carousel-caption">{linkedin}</p>
            <small className="carousel-caption__count">{linkedin.length} / 3.000 karakter · posting bersama PDF carousel ini</small>
          </section>
        ) : null}

        <section id="video" className="carousel-panel carousel-panel--wide scroll-mt-28" aria-labelledby="vid-h">
          <div className="carousel-panel__head">
            <h2 id="vid-h">
              <Sparkles className="mr-1.5 inline h-4 w-4 align-[-2px] text-prcuisa" aria-hidden />
              Prompt video Gemini
            </h2>
            <div role="tablist" aria-label="Panjang video" className="carousel-seg carousel-seg--sm">
              {CLIP_COUNTS.map((n) => (
                <button key={n} type="button" role="tab" aria-selected={clips === n} onClick={() => setClips(n)}>
                  {n * CLIP_SECONDS} detik
                  <small>{n} klip</small>
                </button>
              ))}
            </div>
          </div>
          <ol className="carousel-steps">
            <li>Film pendek ala iklan Thailand: cerita sehari-hari yang lucu, twist, lalu penutup yang hangat. Tidak mengikuti slide. Tanpa teks di video: tagline ada di end card.</li>
            <li>
              {clips === 1
                ? "Salin prompt, buka Gemini → Video → tempel, lampirkan mockup di bawah, lalu buat."
                : `Buat klip 1 sampai ${clips} satu per satu (lampirkan mockup yang sama di tiap klip), lalu sambung berurutan.`}{" "}
              Belum pas? Buat ulang: tiap hasil berbeda.
            </li>
            <li>Di CapCut / Instagram / TikTok: sambung <b>animasi logo</b> atau <b>end card</b> di akhir, tambahkan musik, lalu posting dengan caption di atas.</li>
            <li>Mau cerita sendiri? Isi <b>Video idea</b> di Studio, prompt ikut berubah setelah deploy.</li>
          </ol>
          {video.clips[clips].map((text, i) => [`clip${clips}-${i}`, clips === 1 ? `Prompt · ${CLIP_SECONDS} detik` : `Klip ${i + 1} dari ${clips} · ${CLIP_SECONDS} detik`, text]).map(([key, label, text]) => (
            <div key={key} className="carousel-prompt">
              <div className="carousel-prompt__head">
                <span>{label}</span>
                <button type="button" className="carousel-btn carousel-btn--sm" onClick={() => copy(key, text)}>
                  {copied === key ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                  {copied === key ? "Disalin" : "Salin prompt"}
                </button>
              </div>
              <pre>{text}</pre>
            </div>
          ))}
          <div className="carousel-actions">
            <a className="carousel-btn carousel-btn--ghost" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" aria-hidden /> Buka Gemini
            </a>
          </div>

          <h3 className="carousel-assets__title">Aset pendukung</h3>
          <p className="carousel-assets__hint">PNG transparan, untuk dilampirkan ke Gemini atau ditempel di CapCut. Mockup memakai tampilan asli aplikasinya; yang pertama paling cocok untuk topik ini.</p>
          <ul className="carousel-assets">
            {assets.map((a) => (
              <li key={a.name}>
                <a href={`${a.src}&download`} download={`${slug}-${a.file}`} className="carousel-assets__item" data-kind={a.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.src} alt="" loading="lazy" />
                  <span>
                    {a.label}
                    <Download className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="carousel-actions">
            <button type="button" className="carousel-btn carousel-btn--primary" onClick={downloadAssets} disabled={Boolean(busy)}>
              {busy === "assets" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <FileArchive className="h-4 w-4" aria-hidden />}
              Unduh semua aset (ZIP)
            </button>
            {canAnim ? (
              <button type="button" className="carousel-btn" onClick={makeAnimation} disabled={Boolean(busy)}>
                {busy === "anim" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Clapperboard className="h-4 w-4" aria-hidden />}
                {busy === "anim" ? `Membuat animasi… ${Math.round(animProgress * 100)}%` : "Buat animasi logo (video 5 detik)"}
              </button>
            ) : null}
          </div>
          {anim ? (
            <div className="carousel-reel">
              <video src={anim.url} controls playsInline muted loop autoPlay />
              <div className="carousel-actions">
                <a className="carousel-btn carousel-btn--primary" href={anim.url} download={anim.name}>
                  <Download className="h-4 w-4" aria-hidden /> Unduh animasi ({anim.name.split(".").pop()?.toUpperCase()})
                </a>
                <p className="carousel-auto">Logo tergambar, nama PRCUISA muncul huruf per huruf, lalu “{video.tagline}” dan {site}. Sambung di akhir video Gemini.</p>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
