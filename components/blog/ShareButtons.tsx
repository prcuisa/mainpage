"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  Check,
  Download,
  Instagram,
  Link2,
  Linkedin,
  Loader2,
  MessageCircle,
  Share2,
  Twitter,
  X,
} from "lucide-react";
import type { ShareLabels } from "@/lib/blog-i18n";

const enLabels: ShareLabels = {
  copy: "Copy link",
  copied: "Link copied",
  share: "Share",
  story: "Instagram Story",
  making: "Preparing…",
  storyHint:
    "Story image ready. The link is copied: add it in Instagram with the Link sticker.",
  storySaved:
    "Story image downloaded. Post it to your Instagram Story and add the link (copied) with the Link sticker.",
  sheetTitle: "Share to your Instagram Story",
  sheetLead: "A ready-made Story card for this article.",
  step1: "Tap Share to Instagram, then pick Instagram → Story.",
  step1Desktop: "Download the image and send it to your phone.",
  step2: "Add the Link sticker and paste the link. It's already copied.",
  step3: "Post it. Taps on the sticker open the article.",
  shareIg: "Share to Instagram",
  download: "Download image",
  close: "Close",
};

/**
 * Copy link, Instagram Story, native share sheet (phones) and the usual networks.
 *
 * Instagram has no web link for posting to a Story, so the Story button shares a
 * 1080×1920 image of the article through the phone's share sheet (pick Instagram →
 * Story there) and copies the link for Instagram's Link sticker. Where sharing files
 * isn't supported (most desktops) the image is downloaded instead.
 */
export function ShareButtons({
  url,
  title,
  storyImage,
  labels = enLabels,
}: {
  url: string;
  title: string;
  storyImage?: string;
  labels?: ShareLabels;
}) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [canFiles, setCanFiles] = useState(false);
  const [open, setOpen] = useState(false);
  const file = useRef<File | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const sheetId = useId().replace(/:/g, "");
  const enc = encodeURIComponent;

  useEffect(() => setCanShare("share" in navigator), []);

  // Fetch the Story image ahead of time: iOS only opens the share sheet straight from a tap,
  // so there is no time to download it after the click.
  useEffect(() => {
    if (!storyImage) return;
    let cancelled = false;
    const load = () =>
      fetch(storyImage)
        .then((r) => (r.ok ? r.blob() : null))
        .then((b) => {
          if (!b || cancelled) return;
          const f = new File([b], "prcuisa-story.png", { type: "image/png" });
          file.current = f;
          setCanFiles(Boolean(navigator.canShare?.({ files: [f] })));
        })
        .catch(() => {});
    const id = window.setTimeout(load, 800);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [storyImage]);

  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(""), 9000);
    return () => window.clearTimeout(id);
  }, [note]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  const download = (f: File) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = f.name.endsWith(".png") ? f.name : `${f.name}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  const getFile = async () => {
    if (file.current) return file.current;
    const b = await (await fetch(storyImage!)).blob();
    return (file.current = new File([b], "prcuisa-story.png", {
      type: "image/png",
    }));
  };

  const openSheet = () => {
    navigator.clipboard?.writeText(url).catch(() => {});
    setOpen(true);
    dialog.current?.showModal();
  };
  const closeSheet = () => dialog.current?.close();

  const shareStory = async () => {
    const f = file.current;
    if (f && navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
        closeSheet();
        setNote(labels.storyHint);
      } catch (e) {
        if ((e as Error).name !== "AbortError") download(f);
      }
      return;
    }
    await saveStory();
  };

  const saveStory = async () => {
    setBusy(true);
    try {
      download(await getFile());
      closeSheet();
      setNote(labels.storySaved);
    } catch {
      window.open(storyImage, "_blank", "noopener");
    } finally {
      setBusy(false);
    }
  };

  const links = [
    {
      label: "X",
      href: `https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}`,
      icon: Twitter,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
      icon: Linkedin,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${enc(`${title} ${url}`)}`,
      icon: MessageCircle,
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={copy}
          className="share-btn"
          aria-live="polite"
        >
          {copied ? (
            <Check className="h-4 w-4" aria-hidden />
          ) : (
            <Link2 className="h-4 w-4" aria-hidden />
          )}
          {copied ? labels.copied : labels.copy}
        </button>
        {storyImage ? (
          <button
            type="button"
            onClick={openSheet}
            className="share-btn share-btn--ig"
            aria-haspopup="dialog"
          >
            <Instagram className="h-4 w-4" aria-hidden />
            {labels.story}
          </button>
        ) : null}
        {canShare ? (
          <button
            type="button"
            className="share-btn"
            onClick={() => navigator.share({ title, url }).catch(() => {})}
          >
            <Share2 className="h-4 w-4" aria-hidden />
            {labels.share}
          </button>
        ) : null}
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${labels.share}: ${l.label}`}
            title={l.label}
            className="share-btn share-btn--icon"
          >
            <l.icon className="h-4 w-4" aria-hidden />
          </a>
        ))}
      </div>
      <p
        className="share-note"
        role="status"
        aria-live="polite"
        data-show={Boolean(note)}
      >
        {note}
      </p>

      {storyImage ? (
        <dialog
          ref={dialog}
          className="story-sheet"
          aria-labelledby={`${sheetId}-t`}
          onClose={() => setOpen(false)}
          onClick={(e) => e.target === e.currentTarget && closeSheet()}
        >
          <div className="story-sheet__panel">
            <button
              type="button"
              className="story-sheet__close"
              onClick={closeSheet}
              aria-label={labels.close}
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
            <div className="story-sheet__preview">
              {open ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={storyImage} alt="" width={1080} height={1920} />
              ) : null}
            </div>
            <div className="story-sheet__body">
              <p className="story-sheet__badge">
                <Instagram className="h-3.5 w-3.5" aria-hidden /> Story ·
                1080×1920
              </p>
              <h2 id={`${sheetId}-t`} className="story-sheet__title">
                {labels.sheetTitle}
              </h2>
              <p className="story-sheet__lead">{labels.sheetLead}</p>
            </div>
            <ol className="story-sheet__steps">
              <li>{canFiles ? labels.step1 : labels.step1Desktop}</li>
              <li>
                {labels.step2}
                <span className="story-sheet__link">
                  <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span className="truncate">
                    {url.replace(/^https?:\/\//, "")}
                  </span>
                  <button type="button" onClick={copy}>
                    {copied ? labels.copied : labels.copy}
                  </button>
                </span>
              </li>
              <li>{labels.step3}</li>
            </ol>
            <div className="story-sheet__actions">
              {canFiles ? (
                <button
                  type="button"
                  className="story-sheet__primary"
                  onClick={shareStory}
                >
                  <Instagram className="h-4 w-4" aria-hidden />
                  {labels.shareIg}
                </button>
              ) : null}
              <button
                type="button"
                className={
                  canFiles ? "story-sheet__secondary" : "story-sheet__primary"
                }
                onClick={saveStory}
                disabled={busy}
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Download className="h-4 w-4" aria-hidden />
                )}
                {busy ? labels.making : labels.download}
              </button>
            </div>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
