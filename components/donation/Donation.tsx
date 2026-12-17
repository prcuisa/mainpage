"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Maximize2, QrCode, X } from "lucide-react";
import { donation } from "@/config/donation";
import { sections } from "@/config/sections";
import { external } from "@/lib/utils";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { Reveal } from "@/components/motion/Reveal";
import { featuredProjects } from "@/config/projects";
import { TreatMenu } from "./TreatMenu";
import { SupportWall } from "./SupportWall";

function CopyRow({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center justify-between gap-4 border-b hairline py-3">
      <div className="min-w-0">
        <p className="annot">{label}</p>
        <p className="mt-1.5 truncate font-mono text-sm">{value}</p>
      </div>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setDone(true);
            setTimeout(() => setDone(false), 1800);
          } catch {
            /* clipboard unavailable: the value stays selectable */
          }
        }}
        className="chip shrink-0 border-charcoal/20 hover:border-prcuisa"
      >
        {done ? <Check className="h-4 w-4 text-prcuisa" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
        <span aria-live="polite">{done ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

export function Donation() {
  const [state, setState] = useState<"loading" | "ok" | "missing">(donation.qris.src ? "loading" : "missing");
  const dialog = useRef<HTMLDialogElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const { qris, merchantName, details, links } = donation;

  // The <img> is rendered straight away; its load/error events decide what shows.
  // A cached image can finish before React attaches handlers, so check `complete` on mount too.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setState(img.naturalWidth > 0 ? "ok" : "missing");
  }, []);

  const alt = `QRIS payment code${merchantName ? ` for ${merchantName}` : ""}`;

  return (
    <section id="support" aria-labelledby="support-h" className="section section-light border-t hairline bg-paper-surface">
      <div className="frame">
        <div className="mb-14 flex items-center gap-4 border-t hairline pt-4 lg:mb-20">
          <span className="annot">06</span>
          <span className="annot opacity-70">{sections.donation.label}</span>
        </div>

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="lg:col-span-6">
            <SplitHeading id="support-h" lines={sections.donation.lines} className="h2" />
            <Reveal>
              <p className="lede mt-8">{sections.donation.lede}</p>
            </Reveal>
            <Reveal delay={100}>
              <ul className="mt-10 grid gap-3 text-charcoal/80 sm:grid-cols-2">
                {sections.donation.points.map((t) => (
                  <li key={t} className="flex items-start gap-3 border-t hairline pt-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-prcuisa" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>

            {details.length || links.length ? (
              <Reveal delay={160}>
                <div className="mt-10">
                  {details.map((d) => (
                    <CopyRow key={d.label} {...d} />
                  ))}
                  {links.length ? (
                    <div className="mt-6 flex flex-wrap gap-3">
                      {links.map((l) => (
                        <a key={l.href} href={l.href} {...external} className="chip border-charcoal/25 font-medium hover:border-prcuisa hover:text-prcuisa">
                          {l.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </Reveal>
            ) : null}

            {donation.donateUrl ? (
              <>
                <Reveal delay={180}>
                  <dl className="mt-10 grid grid-cols-3 overflow-hidden rounded-2xl border hairline text-center">
                    {[
                      [String(featuredProjects.length), "free apps"],
                      ["0", "ads"],
                      ["0", "paywalls"],
                    ].map(([n, l]) => (
                      <div key={l} className="border-l hairline px-3 py-4 first:border-l-0">
                        <dt className="sr-only">{l}</dt>
                        <dd>
                          <span className="block font-display text-3xl font-medium tracking-tight sm:text-4xl">{n}</span>
                          <span className="annot mt-1 block">{l}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 text-sm text-charcoal/75">
                    Every tool here is free to use and stays that way. If one of them saved you time, a small treat keeps the next one coming.
                  </p>
                </Reveal>
              </>
            ) : state === "ok" ? (
              <Reveal delay={200}>
                <ol className="mt-10 list-decimal space-y-1.5 pl-5 text-sm text-charcoal/75">
                  <li>Scan with any QRIS-enabled bank or e-wallet app.</li>
                  {merchantName ? (
                    <li>
                      Check the merchant name in your app reads <strong className="text-charcoal">{merchantName}</strong>. If it does not, stop.
                    </li>
                  ) : null}
                  <li>Enter any amount and confirm. Your app’s receipt is the only confirmation; this page records nothing.</li>
                </ol>
              </Reveal>
            ) : null}
          </div>

          <Reveal variant="scale" className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
            {donation.donateUrl ? (
              <div>
                <TreatMenu url={donation.donateUrl} />
                {merchantName ? (
                  <p className="mt-3 text-center text-xs text-charcoal/55">
                    In your banking app the merchant name reads <strong className="text-charcoal">{merchantName}</strong>.
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="rounded-lg border border-charcoal/10 bg-card p-5 shadow-[0_40px_80px_-50px_rgb(0_154_165/0.5)] sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-medium">QRIS</span>
                  <span className="annot">One-time · any amount</span>
                </div>
                <div className={`relative mx-auto mt-5 overflow-hidden rounded-md bg-paper ${state === "missing" ? "aspect-square" : "aspect-[12/17] max-w-[22rem]"}`}>
                  {state !== "missing" ? (
                    <button
                      type="button"
                      onClick={() => dialog.current?.showModal()}
                      disabled={state !== "ok"}
                      className="group block h-full w-full bg-white"
                      aria-label="Enlarge QRIS code"
                    >
                      {state === "loading" ? <span aria-hidden className="absolute inset-0 animate-pulse bg-paper-surface" /> : null}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        ref={imgRef}
                        src={qris.src}
                        alt={alt}
                        width={1200}
                        height={1700}
                        decoding="async"
                        onLoad={() => setState("ok")}
                        onError={() => setState("missing")}
                        className={`relative h-full w-full object-contain transition-[opacity,transform] duration-500 group-hover:scale-[1.02] ${state === "ok" ? "opacity-100" : "opacity-0"}`}
                      />
                    </button>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-4 border border-dashed border-charcoal/25 p-8 text-center">
                      {/* corner registration marks: reads as a slot, not a code */}
                      {["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "left-3 bottom-3 border-l border-b", "right-3 bottom-3 border-r border-b"].map((p) => (
                        <span key={p} aria-hidden className={`absolute h-6 w-6 border-charcoal/40 ${p}`} />
                      ))}
                      <QrCode className="h-10 w-10 text-charcoal/40" aria-hidden />
                      <p className="font-medium text-charcoal">QRIS coming soon</p>
                      <p className="max-w-[26ch] text-sm text-charcoal/60">The payment code hasn’t been published yet. Please check back later.</p>
                    </div>
                  )}
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={state !== "ok"}
                    onClick={() => dialog.current?.showModal()}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-charcoal/20 text-sm font-medium transition-colors hover:border-prcuisa disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Maximize2 className="h-4 w-4" aria-hidden /> Enlarge
                  </button>
                  {state === "ok" ? (
                    <a
                      href={qris.src}
                      download={qris.downloadName}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-charcoal text-sm font-medium text-paper transition-colors hover:bg-prcuisa"
                    >
                      <Download className="h-4 w-4" aria-hidden /> Download
                    </a>
                  ) : (
                    <button type="button" disabled className="inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-full bg-charcoal text-sm font-medium text-paper opacity-40">
                      <Download className="h-4 w-4" aria-hidden /> Download
                    </button>
                  )}
                </div>
              </div>
            )}
          </Reveal>

          {donation.donateUrl ? (
            <Reveal delay={120} className="lg:col-span-6 lg:row-start-2">
              <SupportWall />
            </Reveal>
          ) : null}
        </div>
      </div>

      {donation.donateUrl ? null : (
        <dialog
          ref={dialog}
          onClick={(e) => e.target === dialog.current && dialog.current?.close()}
          className="m-auto w-[min(92vw,34rem)] rounded-lg bg-card p-0 text-charcoal backdrop:bg-ink/80"
          aria-label="QRIS code, enlarged"
        >
          <div className="p-5">
            <div className="flex items-center justify-between">
              <span className="font-medium">Scan to support{merchantName ? ` ${merchantName}` : ""}</span>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-paper-surface"
                aria-label="Close"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            {state === "ok" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qris.src} alt={`${alt}, enlarged`} className="mt-3 h-auto w-full" />
            ) : null}
          </div>
        </dialog>
      )}
    </section>
  );
}
