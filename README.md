# PRCUISA — Independent Technology Lab

Homepage for prcuisa.com. Next.js 14 (App Router) + TypeScript + Tailwind 3 + Framer Motion. The homepage, blog, project pages, and Keystatic Studio are based on `prcuisa/prcuisa-page`.

## Run
```
npm ci
npm run dev        # http://localhost:3000
npm run lint       # ESLint (next/core-web-vitals)
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

The legacy portfolio and tools are served from `public/projects/` and `public/tools/`. Their extensionless URLs are handled by `next.config.mjs`.

## Editing content (CMS)
Content is edited from the dashboard at **/keystatic** (Keystatic, Git-based). Every Save commits to `main`
and Vercel redeploys. One-time setup and the full list of editable content: **[docs/CMS.md](docs/CMS.md)**.

## Where things live
```
keystatic.config.ts  CMS schema (what the dashboard can edit)
content/*.json       the content itself, written by the CMS
config/              typed loaders for content/*.json; components import from here
  site.ts            brand copy, maker
  navigation.ts      nav items (anchors must match section ids)
  social.ts          CV / GitHub / LinkedIn (null hides a link)
  projects.ts        featured projects, experiments, maturity levels
  content.ts         disciplines, process steps, philosophy layers
  sections.ts        section labels, headings and intros
  donation.ts        QRIS path, merchant name, copyable details, links
lib/
  animations.ts      motion system: easing, durations, springs, variants
  hooks.ts           fine-pointer / desktop / low-power / motion-depth
  utils.ts           cn, accent maps
styles/              tokens.css (palette, type, easing) · background.css · motion.css
components/
  brand/             official mark (Logo), custom wordmark (Wordmark, traced per letter), Lockup
  navigation/ hero/ sections/ projects/ experiments/ about/ donation/ footer/
  motion/            Reveal, SplitHeading, Parallax, ScrollProgress, PointerTracker, CustomCursor
  ui/                MagneticLink, SectionHead, Status
public/brand/        prcuisa-logo.svg (also app/icon.svg), prcuisa-wordmark.svg
```

## Owner TODOs (search for `TODO(owner)`)
- **Screenshots**: every featured project has a main screenshot plus a UI tour (`screens` in `content/projects.json`,
  shown as "Inside the app" on `/projects/<slug>`). Captured from the live sites on 2026-12-04; files are
  `public/assets/projects/<slug>-<screen>.webp` (desktop 1600×1000, phone 780×1688). Retake them when an app's UI changes.
- **Experiments**: review notes/statuses in `config/projects.ts` (written from public repo metadata only).

## Theme
- Light mode is fully light, dark mode fully dark. Sections that are dark by design carry `.section-dark`
  and swap to paper tones in light mode; paper sections carry `.section-light` and swap to ink in dark mode. The toggle in the nav stores the choice in `localStorage`
  (`prcuisa-theme`); with no stored choice the OS preference is used. `lib/theme.ts` sets `data-theme`
  before first paint, so there is no flash.
- Both swaps are token overrides in `styles/tokens.css`. Use tokens (`bg-ink`, `text-paper`, `bg-paper`,
  `text-charcoal`, `bg-card`, `--line-*`, `--iso-*`, `--logo-*`, `--field-*`) rather than hard-coded colours.
- The switch is revealed as a circle from the button (View Transitions API), with a colour cross-fade fallback.

## Brand motion
- Splash (once per browser session, not with reduced motion): the mark draws itself while a 0–100% counter and bar fill over 2s, then lifts; scrolling is locked until then.
- Idle loop on the mark and wordmark (nav and footer): outline draws 0→100%, fill comes up, holds, erases, repeats
  (`.draw-loop` in `styles/motion.css`). The outline fades once filled, so at rest the mark keeps its normal weight. Hover shows the finished mark.

## Motion and performance
- Scroll effects use Framer Motion values (`useScroll` + `useTransform`); no React state per scroll frame.
- Hero node field is one 2D canvas: DPR ≤ 1.5, paused offscreen/hidden tab, 30fps on low-power devices, static frame under reduced motion.
- Pointer effects (tilt, magnetic, cursor ring, hover preview) only on fine pointers; iPad/phones get touch-friendly layouts.
- Sticky scroll storytelling (Process) is desktop-only; tablet/phone get a vertical timeline.
- Reveals are IntersectionObserver + CSS; content stays visible without JS and under `prefers-reduced-motion`.
