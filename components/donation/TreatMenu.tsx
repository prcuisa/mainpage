"use client";
import { useReducedMotion } from "@/lib/hooks";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Heart } from "lucide-react";
import { TREATS, rupiah, shortRupiah } from "@/lib/support";
import { external } from "@/lib/utils";

/**
 * "Treat the lab": pick something from the menu (coffee, nasi padang, server time…) and the
 * donation pop-up opens with that amount filled in. Links carry data-prcuisa-donate, so the
 * donation site's embed.js opens them as a pop-up; without it they open the page itself.
 */
export function TreatMenu({ url, lang = "en" }: { url: string; lang?: "en" | "id" }) {
  const [pick, setPick] = useState(1);
  const reduce = useReducedMotion();
  const t = TREATS[pick];
  const L = (en: string, id: string) => (lang === "id" ? id : en);

  return (
    <div className="relative overflow-hidden rounded-lg border border-charcoal/10 bg-card p-5 shadow-[0_40px_80px_-50px_rgb(0_154_165/0.5)] sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-display text-lg font-medium">{L("Treat the lab", "Traktir lab-nya")}</span>
        <span className="annot">{L("Pick one", "Pilih satu")}</span>
      </div>

      <div role="radiogroup" aria-label={L("Treat", "Traktiran")} className="mt-5 grid gap-2">
        {TREATS.map((x, i) => {
          const on = i === pick;
          return (
            <button
              key={x.amount}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setPick(i)}
              className={`group relative flex min-h-14 items-center gap-3.5 rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                on ? "border-prcuisa bg-prcuisa/[0.07]" : "border-charcoal/12 hover:border-charcoal/30"
              }`}
            >
              <motion.span
                aria-hidden
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper-surface text-xl"
                animate={on && !reduce ? { rotate: [0, -12, 10, 0], scale: [1, 1.18, 1] } : { rotate: 0, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                {x.emoji}
              </motion.span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium leading-tight">{x.name[lang]}</span>
                <span className="mt-0.5 block truncate text-xs text-charcoal/60">{x.note[lang]}</span>
              </span>
              <span className={`font-mono text-sm ${on ? "text-prcuisa" : "text-charcoal/70"}`}>{shortRupiah(x.amount)}</span>
            </button>
          );
        })}
      </div>

      <a
        href={`${url}/?amount=${t.amount}`}
        data-prcuisa-donate=""
        data-amount={t.amount}
        data-lang={lang}
        {...external}
        className="group mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-charcoal px-5 text-sm font-medium text-paper transition-colors hover:bg-prcuisa"
      >
        <Heart className="h-4 w-4 transition-transform group-hover:scale-125" aria-hidden />
        {L(`Treat ${t.emoji} ${rupiah(t.amount)}`, `Traktir ${t.emoji} ${rupiah(t.amount)}`)}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </a>
      <a href={url} data-prcuisa-donate="" data-lang={lang} {...external} className="mt-2.5 block text-center text-sm font-medium text-prcuisa hover:underline">
        {L("Or choose your own amount", "Atau isi nominal sendiri")}
      </a>
      <p className="mt-5 border-t hairline pt-4 text-center text-xs leading-relaxed text-charcoal/60">
        {L(
          "QRIS from any bank or e-wallet, PayPal for international cards. Takes about 30 seconds; a name and a message are optional and appear on the wall.",
          "QRIS dari bank atau e-wallet apa pun, PayPal untuk kartu luar negeri. Sekitar 30 detik; nama dan pesan opsional dan tampil di wall."
        )}
      </p>
    </div>
  );
}
