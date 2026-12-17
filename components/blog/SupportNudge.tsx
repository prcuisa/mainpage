import { donation } from "@/config/donation";
import { TREATS, shortRupiah } from "@/lib/support";
import { external } from "@/lib/utils";

const text = {
  en: { title: "Did this help?", body: "Articles and tools here are free, with no paywall. If this one saved you time, treat the writer:", other: "Other amount" },
  id: { title: "Artikel ini membantu?", body: "Artikel dan tool di sini gratis, tanpa paywall. Kalau yang ini menghemat waktumu, traktir penulisnya:", other: "Nominal lain" },
};

/**
 * A small "treat the writer" card at the end of every article: the two cheapest treats as
 * one-tap buttons that open the donation pop-up with the amount filled in.
 */
export function SupportNudge({ lang }: { lang: "en" | "id" }) {
  const url = donation.donateUrl;
  if (!url) return null;
  const s = text[lang];
  return (
    <aside className="support-nudge" aria-label={s.title}>
      <span className="support-nudge__cup" aria-hidden>
        ☕
      </span>
      <div className="min-w-0">
        <p className="support-nudge__title">{s.title}</p>
        <p className="support-nudge__body">{s.body}</p>
        <div className="support-nudge__actions">
          {TREATS.slice(0, 2).map((t) => (
            <a key={t.amount} href={`${url}/?amount=${t.amount}`} data-prcuisa-donate="" data-amount={t.amount} data-lang={lang} {...external} className="support-nudge__btn">
              {t.emoji} {t.name[lang]} · {shortRupiah(t.amount)}
            </a>
          ))}
          <a href={url} data-prcuisa-donate="" data-lang={lang} {...external} className="support-nudge__btn support-nudge__btn--ghost">
            {s.other}
          </a>
        </div>
      </div>
    </aside>
  );
}
