import { CalendarDays, FileText, Smartphone } from "lucide-react";
import type { CalendarItem } from "@/lib/calendar";

type Week = { start: string; items: CalendarItem[] };

const STATUS: Record<CalendarItem["status"], string> = { idea: "Ide", writing: "Ditulis", ready: "Siap posting", posted: "Terposting" };
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const range = (start: string) => {
  const end = new Date(`${start}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 6);
  const f = (d: Date) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
  return `${f(new Date(`${start}T00:00:00Z`))} – ${f(end)}`;
};

/** The plan from Studio → Content calendar: what to write and post, week by week. */
export function ContentCalendar({ weeks, known, editHref, today }: { weeks: Week[]; known: string[]; editHref: string; today: string }) {
  if (!weeks.length) return null;
  const has = new Set(known);
  // Start at the current week; older weeks stay one tap away.
  const current = weeks.findIndex((w) => w.items.some((i) => i.date >= today));
  const upcoming = current < 0 ? [] : weeks.slice(current);
  const past = current < 0 ? weeks : weeks.slice(0, current);
  const counts = weeks.flatMap((w) => w.items).reduce((m, i) => ({ ...m, [i.type]: (m[i.type] ?? 0) + 1 }), {} as Record<string, number>);

  const renderWeek = (w: Week) => (
    <li key={w.start} className="cal-week">
      <h3>{range(w.start)}</h3>
      <ul>
        {w.items.map((it, i) => {
          const link = it.carousel && has.has(it.carousel) ? `/carousel/${it.carousel}` : null;
          const Icon = it.type === "social" ? Smartphone : FileText;
          return (
            <li key={i} className="cal-item" data-type={it.type} data-status={it.status} data-today={it.date === today || undefined}>
              <span className="cal-item__date">{day(it.date)}</span>
              <span className="cal-item__icon" aria-label={it.type === "social" ? "Carousel / Reels" : "Artikel"}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="cal-item__body">
                {link ? <a href={link}>{it.title}</a> : <strong>{it.title}</strong>}
                <span className="cal-item__meta">
                  <span className="cal-pill" data-status={it.status}>
                    {STATUS[it.status]}
                  </span>
                  <span>{it.pillar}</span>
                  {it.keyword ? <span>🔎 {it.keyword}</span> : null}
                  {it.affiliate ? <span>💰 {it.affiliate}</span> : null}
                </span>
                {it.notes ? <span className="cal-item__notes">{it.notes}</span> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </li>
  );

  return (
    <section className="carousel-section cal" aria-label="Kalender konten">
      <header>
        <h2>
          <CalendarDays className="mr-2 inline h-5 w-5 align-[-3px]" aria-hidden />
          Kalender konten <span className="text-[rgb(var(--rgb-charcoal)/0.45)]">· {counts.article ?? 0} artikel · {counts.social ?? 0} posting</span>
        </h2>
        <p>
          Artikel 2× seminggu, carousel / Reels 3× seminggu. Ketuk judul yang bertautan untuk langsung membagikan.{" "}
          <a href={editHref} className="underline underline-offset-2">
            Ubah kalender
          </a>
        </p>
      </header>
      <ol className="cal-weeks">{upcoming.slice(0, 4).map(renderWeek)}</ol>
      {upcoming.length > 4 || past.length ? (
        <details className="cal-more">
          <summary>
            {upcoming.length > 4 ? `${upcoming.length - 4} minggu berikutnya` : ""}
            {upcoming.length > 4 && past.length ? " · " : ""}
            {past.length ? `${past.length} minggu sebelumnya` : ""}
          </summary>
          <ol className="cal-weeks">{[...upcoming.slice(4), ...past].map(renderWeek)}</ol>
        </details>
      ) : null}
    </section>
  );
}
