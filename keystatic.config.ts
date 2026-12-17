/**
 * PRCUISA CMS (Keystatic). Open /keystatic on the live site, sign in with GitHub, edit, Save.
 * Each Save is a commit to `main`; Vercel then redeploys the site (about a minute).
 * Locally (`npm run dev`) the same dashboard writes straight to the files in content/.
 */
import { createElement } from "react";
import { collection, config, fields, singleton } from "@keystatic/core";
import { LOGO_PATH } from "./components/brand/logo-path";
import { cmsRepository } from "./config/cms";
import { articleComponents, articleOptions, tidyFilename } from "./lib/article-schema";
import projectsJson from "./content/projects.json";

const isLocal = process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG;

/* ---------- shared options ---------- */

const accentOptions = [
  { label: "Teal (PRCUISA)", value: "teal" },
  { label: "Electric blue", value: "electric" },
  { label: "Violet", value: "violet" },
  { label: "Lime", value: "lime" },
  { label: "Coral", value: "coral" },
];

const statusOptions = [
  { label: "Live — deployed and maintained", value: "live" },
  { label: "Prototype — working, still changing", value: "prototype" },
  { label: "Experiment — built to learn", value: "experiment" },
  { label: "Exploring — early, may change", value: "exploring" },
];

/** An illustration for a carousel slide: drawn without a browser or phone frame, at the top of the slide. */
const artField = () =>
  stableImage({
    label: "Illustration (optional)",
    description: "A drawing at the top of the slide. A PNG or WebP with a transparent background blends into the slide; an opaque one gets rounded corners. For app screenshots use the Image field instead.",
    directory: "public/assets/carousels",
    publicPath: "/assets/carousels/",
  });

const slugRule = { length: { min: 1 }, pattern: { regex: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, message: "Lowercase letters, numbers and dashes only, e.g. my-project" } };
const urlRule = { pattern: { regex: /^(https?:\/\/\S+)?$/, message: "Must start with https://" } };
const required = { length: { min: 1 } };

const text = (label: string, description?: string, opts: { multiline?: boolean; required?: boolean } = {}) =>
  fields.text({ label, description, multiline: opts.multiline, validation: opts.required ? required : undefined });

const urlText = (label: string, description?: string) => fields.text({ label, description, validation: urlRule });

const list = (label: string, itemLabel: string, description?: string) =>
  fields.array(fields.text({ label: itemLabel }), { label, description, itemLabel: (p) => p.value || "(empty)" });

/**
 * Image field that keeps each file under its own name (e.g. /assets/projects/celengan-m3k2a.webp).
 * Keystatic's default names files after their position (items/0/image.webp), which would rename
 * screenshots whenever projects are reordered.
 */
const stableImage = (opts: { label: string; description?: string; directory: string; publicPath: string }) => {
  const base = fields.image({
    ...opts,
    transformFilename: tidyFilename,
  });
  const serialize: typeof base.serialize = (value, args) => base.serialize(value, { ...args, suggestedFilenamePrefix: undefined });
  return { ...base, serialize };
};

const heading = (description = "One line per row. Each row becomes a line of the big heading.") =>
  fields.text({ label: "Heading", description, multiline: true, validation: required });

/* ---------- config ---------- */

export default config({
  storage: isLocal ? { kind: "local" } : { kind: "github", repo: cmsRepository },
  ui: {
    brand: {
      name: "PRCUISA Studio",
      mark: ({ colorScheme }) =>
        createElement(
          "svg",
          { viewBox: "0 0 512 512", width: 26, height: 26, "aria-hidden": true },
          createElement("path", { d: LOGO_PATH, fill: colorScheme === "dark" ? "#00E5FF" : "#009AA5", fillRule: "evenodd" })
        ),
    },
    navigation: {
      Blog: ["posts", "translations"],
      Social: ["calendar", "carousels"],
      "Website & SEO": ["site", "seo", "social", "navigation"],
      "Home page": ["sections", "disciplines", "philosophy", "process"],
      Work: ["projects", "experiments"],
      Support: ["donation"],
    },
  },
  collections: {
    posts: collection({
      label: "Articles",
      slugField: "title",
      path: "content/posts/*",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "publishedAt"],
      previewUrl: "/blog/{slug}",
      schema: {
        title: fields.slug({
          name: { label: "Title", validation: required },
          slug: { label: "Web address", description: "The article lives at prcuisa.com/blog/<this>. Keep it short; avoid changing it after publishing." },
        }),
        excerpt: fields.text({
          label: "Summary",
          description: "1–2 sentences. Shown on the blog list, in Google and when the link is shared (aim for 120–160 characters).",
          multiline: true,
          validation: { length: { min: 1, max: 320 } },
        }),
        content: fields.markdoc({
          label: "Article",
          description: "Type like in a document. Use the toolbar for headings, lists, links, images, tables and code; “+” inserts HTML, video, callouts and buttons.",
          options: articleOptions,
          components: articleComponents,
        }),
        draft: fields.checkbox({ label: "Draft", description: "Drafts are saved but not shown on the website. Untick to publish.", defaultValue: true }),
        autoPublish: fields.checkbox({
          label: "Terbit otomatis di Publish date",
          description:
            "Biarkan Draft tercentang dan centang ini: artikel terbit sendiri pukul 06:00 WIB pada Publish date. Sehari sebelumnya Telegram mengirim pengingat dengan tombol Review. Pratinjau: prcuisa.com/preview/<web address>.",
          defaultValue: false,
        }),
        publishedAt: fields.date({ label: "Publish date", defaultValue: { kind: "today" }, validation: { isRequired: true } }),
        updatedAt: fields.date({ label: "Last updated (optional)", description: "Set this when you revise an older article." }),
        featured: fields.checkbox({ label: "Pin to the top of the blog", defaultValue: false }),
        disclaimer: fields.select({
          label: "Disclaimer",
          description: "Shown at the top of the article (and its translation). Use it for money, crypto or health topics: Google holds these to a higher standard.",
          options: [
            { label: "None", value: "none" },
            { label: "Finance / investing (not financial advice)", value: "finance" },
            { label: "Crypto (high risk, not financial advice)", value: "crypto" },
            { label: "Health (not medical advice)", value: "health" },
          ],
          defaultValue: "none",
        }),
        category: fields.select({
          label: "Category",
          description: "Info Teknologi: news and explainers. Tips & Trik: how-tos. Each has its own page (prcuisa.com/blog/kategori/…) for Instagram, TikTok and Google.",
          options: [
            { label: "None", value: "none" },
            { label: "📡 Info Teknologi", value: "info" },
            { label: "⚡ Tips & Trik", value: "tips" },
          ],
          defaultValue: "none",
        }),
        cover: stableImage({
          label: "Cover image",
          description: "Shown at the top of the article and when it is shared. 1600 × 900, WebP/JPG/PNG.",
          directory: "public/assets/blog",
          publicPath: "/assets/blog/",
        }),
        coverAlt: text("Cover description", "What the cover shows, for screen readers and Google."),
        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          description: "A few topics, e.g. Hardware, IoT, Next.js. Readers can filter the blog by tag.",
          itemLabel: (p) => p.value || "(empty)",
        }),
        author: text("Author (optional)", "Leave empty to use the maker’s name."),
        seoTitle: text("SEO title (optional)", "Replaces the title in Google. Keep it under 60 characters."),
        seoDescription: text("SEO description (optional)", "Replaces the summary in Google. 120–160 characters.", { multiline: true }),
      },
    }),
    translations: collection({
      label: "Indonesian translations",
      slugField: "title",
      path: "content/posts-id/*",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "article"],
      schema: {
        title: fields.slug({
          name: { label: "Judul (Bahasa Indonesia)", validation: required },
          slug: { label: "File name", description: "Only names the file. The translation is shown at prcuisa.com/blog/<article>/id." },
        }),
        article: fields.relationship({
          label: "Translation of",
          description: "The English article this translates. Its cover, tags, date and draft status are reused.",
          collection: "posts",
          validation: { isRequired: true },
        }),
        excerpt: fields.text({
          label: "Ringkasan",
          description: "1–2 kalimat untuk daftar blog, Google dan saat dibagikan (120–160 karakter).",
          multiline: true,
          validation: { length: { min: 1, max: 320 } },
        }),
        content: fields.markdoc({
          label: "Artikel",
          description: "Terjemahan isi artikel. Blok HTML, callout, video, tombol dan produk affiliate tersedia di tombol +.",
          options: articleOptions,
          components: articleComponents,
        }),
        seoTitle: text("SEO title (optional)", "Judul untuk Google, di bawah 60 karakter."),
        seoDescription: text("SEO description (optional)", "Deskripsi untuk Google, 120–160 karakter.", { multiline: true }),
      },
    }),
    carousels: collection({
      label: "Social carousels",
      path: "content/carousels/*",
      slugField: "title",
      format: { data: "json" },
      columns: ["project", "lang"],
      previewUrl: "/carousel/{slug}",
      schema: {
        title: fields.slug({
          name: { label: "Name", description: "Only for you, e.g. “Celengan — launch”.", validation: required },
          slug: { label: "Address", description: "Preview and download at prcuisa.com/carousel/<this>." },
        }),
        project: fields.select({
          label: "Project",
          description: "Supplies the screenshot, colour and link when a slide leaves them empty.",
          options: [{ label: "None", value: "" }, ...projectsJson.items.map((p) => ({ label: p.name, value: p.slug }))],
          defaultValue: projectsJson.items[0]?.slug ?? "",
        }),
        article: fields.relationship({
          label: "Replaces the automatic carousel of (optional)",
          description: "Every published article gets a carousel automatically. Pick an article here to use this one instead, in the language below.",
          collection: "posts",
        }),
        lang: fields.select({
          label: "Language",
          description: "Sets the small words on the slides (Geser / Swipe, Link di bio / Link in bio).",
          options: [
            { label: "Bahasa Indonesia", value: "id" },
            { label: "English", value: "en" },
          ],
          defaultValue: "id",
        }),
        accent: fields.select({ label: "Colour", options: [{ label: "Same as the project", value: "" }, ...accentOptions], defaultValue: "" }),
        slides: fields.blocks(
          {
            cover: {
              label: "Cover",
              itemLabel: (p) => `Cover — ${p.fields.heading.value || "…"}`,
              schema: fields.object({
                art: artField(),
                eyebrow: text("Small label", "e.g. the category. Leave empty for the project’s category."),
                heading: text("Heading", "The hook. Short and bold.", { multiline: true, required: true }),
                body: text("Sub-heading", undefined, { multiline: true }),
                image: stableImage({ label: "Image (optional)", description: "Leave empty to use the project screenshot.", directory: "public/assets/carousels", publicPath: "/assets/carousels/" }),
              }),
            },
            text: {
              label: "Text",
              itemLabel: (p) => `Text — ${p.fields.heading.value || "…"}`,
              schema: fields.object({
                art: artField(),
                eyebrow: text("Small label"),
                heading: text("Heading", undefined, { multiline: true, required: true }),
                body: text("Text", undefined, { multiline: true }),
              }),
            },
            quote: {
              label: "Big quote",
              itemLabel: (p) => `Quote — ${p.fields.body.value.slice(0, 40) || "…"}`,
              schema: fields.object({
                art: artField(),
                body: text("Quote", "One or two sentences.", { multiline: true, required: true }),
              }),
            },
            list: {
              label: "Check list",
              itemLabel: (p) => `List — ${p.fields.heading.value || "…"}`,
              schema: fields.object({
                art: artField(),
                eyebrow: text("Small label"),
                heading: text("Heading", undefined, { multiline: true, required: true }),
                points: list("Points", "Point", "Up to 5 reads best."),
              }),
            },
            steps: {
              label: "Numbered steps",
              itemLabel: (p) => `Steps — ${p.fields.heading.value || "…"}`,
              schema: fields.object({
                art: artField(),
                eyebrow: text("Small label"),
                heading: text("Heading", undefined, { multiline: true, required: true }),
                steps: list("Steps", "Step", "Up to 4 reads best."),
              }),
            },
            image: {
              label: "Screenshot",
              itemLabel: (p) => `Screenshot — ${p.fields.heading.value || "…"}`,
              schema: fields.object({
                art: artField(),
                eyebrow: text("Small label"),
                heading: text("Heading", undefined, { multiline: true, required: true }),
                caption: text("Caption", undefined, { multiline: true }),
                image: stableImage({ label: "Image (optional)", description: "Leave empty to use the project screenshot.", directory: "public/assets/carousels", publicPath: "/assets/carousels/" }),
              }),
            },
            stat: {
              label: "Big number",
              itemLabel: (p) => `Number — ${p.fields.value.value || "…"}`,
              schema: fields.object({
                art: artField(),
                value: text("Number or short word", "e.g. 3, Rp0, 1 min", { required: true }),
                label: text("What it means", undefined, { required: true }),
                body: text("Text", undefined, { multiline: true }),
              }),
            },
            note: {
              label: "Tip / note",
              itemLabel: (p) => `Tip — ${p.fields.heading.value || p.fields.body.value.slice(0, 30) || "…"}`,
              schema: fields.object({
                art: artField(),
                tone: fields.select({
                  label: "Kind",
                  options: [
                    { label: "Note", value: "note" },
                    { label: "Tip", value: "tip" },
                    { label: "Warning", value: "warning" },
                  ],
                  defaultValue: "tip",
                }),
                heading: text("Title"),
                body: text("Text", undefined, { multiline: true, required: true }),
              }),
            },
            cta: {
              label: "Call to action",
              itemLabel: (p) => `CTA — ${p.fields.heading.value || "…"}`,
              schema: fields.object({
                art: artField(),
                heading: text("Heading", undefined, { multiline: true, required: true }),
                body: text("Text", undefined, { multiline: true }),
                link: text("Link shown", "e.g. qr.prcuisa.com. Leave empty for the project’s domain."),
              }),
            },
          },
          { label: "Slides", description: "Drag to reorder. 5–8 slides work well; Instagram allows up to 20.", validation: { length: { min: 1, max: 20 } } }
        ),
        caption: fields.text({ label: "Caption", description: "Posted with the carousel. The link and hashtags are added when you copy it.", multiline: true }),
        hashtags: fields.array(fields.text({ label: "Hashtag", description: "Without the #." }), { label: "Hashtags", itemLabel: (p) => `#${p.value}` }),
        linkedin: fields.text({
          label: "LinkedIn post (optional)",
          description: "Posted with the PDF of this carousel on LinkedIn. Copied exactly as written, so include the link and 3–5 hashtags yourself. Up to 3,000 characters.",
          multiline: true,
        }),
        videoIdea: fields.text({
          label: "Video idea (optional)",
          description:
            "For the Gemini video prompt on the carousel page. Describe a short story in any language: who, where, what goes wrong, the twist, the happy ending. Empty = a ready-made story for this topic or project.",
          multiline: true,
        }),
      },
    }),
  },
  singletons: {
    /* ===== Social ===== */
    calendar: singleton({
      label: "Content calendar",
      path: "content/calendar",
      format: { data: "json" },
      schema: {
        items: fields.array(
          fields.object({
            date: fields.date({ label: "Publish date", validation: { isRequired: true } }),
            title: text("Title", undefined, { required: true }),
            type: fields.select({
              label: "Type",
              options: [
                { label: "Article (blog)", value: "article" },
                { label: "Carousel / Reels / TikTok", value: "social" },
              ],
              defaultValue: "article",
            }),
            pillar: fields.select({
              label: "Topic",
              options: ["Info Teknologi", "Tips & Trik", "QR & UMKM", "Keuangan keluarga", "Kripto & trading", "Coding & tablet", "Website & hosting", "AI & produktivitas", "Gadget & setup", "Build log"].map((v) => ({ label: v, value: v })),
              defaultValue: "QR & UMKM",
            }),
            status: fields.select({
              label: "Status",
              options: [
                { label: "Idea", value: "idea" },
                { label: "Writing", value: "writing" },
                { label: "Ready to post", value: "ready" },
                { label: "Posted", value: "posted" },
              ],
              defaultValue: "idea",
            }),
            keyword: text("Target keyword", "The Google search this article should rank for."),
            affiliate: text("Affiliate", "Program to link, e.g. Shopee Affiliate, Hostinger."),
            article: fields.relationship({ label: "Article", description: "Once written. Its automatic carousel is linked too.", collection: "posts" }),
            carousel: fields.relationship({ label: "Carousel", description: "A carousel made in Social carousels.", collection: "carousels" }),
            notes: text("Notes", undefined, { multiline: true }),
          }),
          {
            label: "Plan",
            description: "Shown at prcuisa.com/carousel (signed-in only), sorted by date.",
            itemLabel: (p) => `${p.fields.date.value ?? "—"} · ${p.fields.type.value === "social" ? "📱" : "📝"} ${p.fields.title.value}`,
          }
        ),
      },
    }),

    /* ===== Website & SEO ===== */
    site: singleton({
      label: "Brand & hero",
      path: "content/site",
      format: { data: "json" },
      schema: {
        name: text("Brand name", "Shown in the logo text, page titles and the footer.", { required: true }),
        url: fields.text({ label: "Website URL", description: "Used for canonical links, the sitemap and social previews.", validation: { length: { min: 1 }, ...urlRule } }),
        identity: text("Identity line", "Short line after the brand name, e.g. “Independent Technology Lab”.", { required: true }),
        tagline: text("Tagline", undefined, { required: true }),
        headline: fields.array(fields.text({ label: "Line" }), {
          label: "Hero headline",
          description: "Two lines. The second line is also the typing line on the home page.",
          itemLabel: (p) => p.value,
          validation: { length: { min: 2, max: 2 } },
        }),
        heroTyping: fields.object(
          {
            lead: text("Lead words", "Static text before the typed word, e.g. “It’s a”.", { required: true }),
            words: fields.array(fields.text({ label: "Word", validation: { length: { min: 1, max: 14 } } }), {
              label: "Typed words",
              description: "Each ≤ 14 characters. The first one is what search engines see.",
              itemLabel: (p) => p.value,
              validation: { length: { min: 1 } },
            }),
          },
          { label: "Hero typing animation" }
        ),
        summary: text("Short summary", undefined, { multiline: true, required: true }),
        description: text("Long description", undefined, { multiline: true, required: true }),
        footerTagline: text("Footer tagline"),
        maker: fields.object(
          {
            name: text("Name", "Shown as the big heading of the About section.", { required: true }),
            role: text("Role"),
            bio: text("Bio", undefined, { multiline: true }),
          },
          { label: "About the maker" }
        ),
      },
    }),

    seo: singleton({
      label: "SEO (site-wide)",
      path: "content/seo",
      format: { data: "json" },
      schema: {
        titleOverride: text("Home page title (optional)", "Leave empty to use “Brand name — Identity line”. Aim for ≤ 60 characters."),
        description: fields.text({
          label: "Meta description",
          description: "Shown under the title in Google and in link previews. Aim for 120–160 characters.",
          multiline: true,
          validation: { length: { min: 50, max: 200 } },
        }),
        keywords: list("Keywords", "Keyword", "Search terms people might use to find the site."),
        googleSiteVerification: text(
          "Google Search Console verification",
          "Only the token: the value after google-site-verification=. Leave empty to remove the tag."
        ),
        allowIndexing: fields.checkbox({
          label: "Allow search engines to index the site",
          description: "Untick only to hide the whole site from Google (robots noindex).",
          defaultValue: true,
        }),
        locale: fields.select({
          label: "Language / locale for link previews",
          options: [
            { label: "English (en_US)", value: "en_US" },
            { label: "Indonesian (id_ID)", value: "id_ID" },
          ],
          defaultValue: "en_US",
        }),
      },
    }),

    social: singleton({
      label: "Social links",
      path: "content/social",
      format: { data: "json" },
      schema: {
        cv: fields.text({ label: "CV URL", validation: { length: { min: 1 }, ...urlRule } }),
        github: urlText("GitHub URL", "Leave empty to hide."),
        linkedin: urlText("LinkedIn URL", "Leave empty to hide."),
      },
    }),

    navigation: singleton({
      label: "Navigation menu",
      path: "content/navigation",
      format: { data: "json" },
      schema: {
        items: fields.array(
          fields.object({
            label: text("Label", undefined, { required: true }),
            href: fields.text({
              label: "Link",
              description:
                "A home section: /#projects, /#disciplines, /#experiments, /#about, /#support — or a full URL (https://…).",
              validation: { length: { min: 1 } },
            }),
            external: fields.checkbox({ label: "Opens another website (adds an ↗ icon)", defaultValue: false }),
          }),
          { label: "Menu items", itemLabel: (p) => `${p.fields.label.value} → ${p.fields.href.value}` }
        ),
      },
    }),

    /* ===== Home page ===== */
    sections: singleton({
      label: "Section headings",
      path: "content/sections",
      format: { data: "json" },
      schema: {
        philosophy: fields.object(
          { label: text("Small label", undefined, { required: true }), heading: heading(), lede: text("Intro", undefined, { multiline: true }) },
          { label: "00 · Philosophy" }
        ),
        disciplines: fields.object(
          { label: text("Small label", undefined, { required: true }), heading: heading(), lede: text("Intro", undefined, { multiline: true }) },
          { label: "01 · Disciplines" }
        ),
        projects: fields.object(
          { label: text("Small label", undefined, { required: true }), heading: heading(), lede: text("Intro", undefined, { multiline: true }) },
          { label: "02 · Selected projects" }
        ),
        experiments: fields.object(
          { label: text("Small label", undefined, { required: true }), heading: heading(), lede: text("Intro", undefined, { multiline: true }) },
          { label: "03 · Experiments" }
        ),
        process: fields.object(
          { label: text("Small label", undefined, { required: true }), heading: heading(), lede: text("Intro (mobile)", undefined, { multiline: true }) },
          { label: "04 · Approach / process" }
        ),
        about: fields.object({ label: text("Small label", "The heading is the maker’s name (Brand & hero → About the maker).", { required: true }) }, { label: "05 · About" }),
        donation: fields.object(
          {
            label: text("Small label", undefined, { required: true }),
            heading: heading(),
            lede: text("Intro", undefined, { multiline: true }),
            points: list("Check-mark points", "Point"),
          },
          { label: "06 · Support" }
        ),
      },
    }),

    disciplines: singleton({
      label: "Disciplines",
      path: "content/disciplines",
      format: { data: "json" },
      schema: {
        items: fields.array(
          fields.object({
            title: text("Title", undefined, { required: true }),
            body: text("Short description", undefined, { multiline: true }),
            topics: list("Topics", "Topic"),
            key: fields.select({
              label: "Illustration",
              options: [
                { label: "Software (windows & code)", value: "software" },
                { label: "Hardware (chip & traces)", value: "hardware" },
                { label: "Automation (flow graph)", value: "automation" },
                { label: "Research (signal chart)", value: "research" },
              ],
              defaultValue: "software",
            }),
            accent: fields.select({ label: "Colour", options: accentOptions, defaultValue: "electric" }),
          }),
          { label: "Disciplines", description: "Drag to reorder. Numbers (01, 02…) follow the order.", itemLabel: (p) => p.fields.title.value }
        ),
      },
    }),

    philosophy: singleton({
      label: "Philosophy layers",
      path: "content/philosophy",
      format: { data: "json" },
      schema: {
        layers: fields.array(
          fields.object({
            key: fields.select({
              label: "Pattern",
              description: "The texture drawn for this layer in the stack visual.",
              options: [
                { label: "Interface", value: "interface" },
                { label: "Software", value: "software" },
                { label: "Network", value: "network" },
                { label: "Hardware", value: "hardware" },
                { label: "Physical world", value: "physical" },
              ],
              defaultValue: "interface",
            }),
            label: text("Label", undefined, { required: true }),
            note: text("Note", "Small text, e.g. “screens · apps”."),
            accent: fields.select({ label: "Colour", options: accentOptions, defaultValue: "electric" }),
          }),
          {
            label: "Layers (top to bottom)",
            description: "Five layers, each with a different pattern.",
            itemLabel: (p) => p.fields.label.value,
            validation: { length: { min: 5, max: 5 } },
          }
        ),
      },
    }),

    process: singleton({
      label: "Process / approach",
      path: "content/process",
      format: { data: "json" },
      schema: {
        items: fields.array(
          fields.object({
            title: text("Title", undefined, { required: true }),
            body: text("Summary", undefined, { multiline: true }),
            detail: text("Detail", undefined, { multiline: true }),
          }),
          { label: "Stages", description: "Drag to reorder. Four stages fit the design best.", itemLabel: (p) => p.fields.title.value }
        ),
      },
    }),

    /* ===== Work ===== */
    projects: singleton({
      label: "Projects",
      path: "content/projects",
      format: { data: "json" },
      schema: {
        items: fields.array(
          fields.object({
            name: text("Name", undefined, { required: true }),
            slug: fields.text({
              label: "Page address (slug)",
              description: "The project page lives at /projects/<slug>. Changing it changes the URL.",
              validation: slugRule,
            }),
            category: text("Category", "e.g. Family finance, Developer tools.", { required: true }),
            summary: text("Summary", "Shown on the card and the project page.", { multiline: true, required: true }),
            status: fields.select({ label: "Status", options: statusOptions, defaultValue: "live" }),
            href: fields.text({ label: "Live URL", validation: { length: { min: 1 }, ...urlRule } }),
            domain: text("Domain shown on the card", "e.g. cashflow.prcuisa.com", { required: true }),
            repo: urlText("Public GitHub repository", "Leave empty for private repositories."),
            image: stableImage({
              label: "Screenshot",
              description: "1600 × 1000 (16:10), WebP or PNG. Leave empty to show a placeholder plate.",
              directory: "public/assets/projects",
              publicPath: "/assets/projects/",
            }),
            accent: fields.select({ label: "Colour", options: accentOptions, defaultValue: "teal" }),
            size: fields.select({
              label: "Card width on desktop",
              options: [
                { label: "Half (6 of 12 columns)", value: "half" },
                { label: "Full width", value: "full" },
                { label: "Wide (7 of 12)", value: "wide" },
                { label: "Narrow (5 of 12)", value: "narrow" },
              ],
              defaultValue: "half",
            }),
            platforms: text("Platforms", "e.g. Web app — Android, iPhone, iPad and PC"),
            highlights: list("Highlights (project page)", "Highlight", "What the app does, one point per row."),
            screens: fields.array(
              fields.object({
                image: stableImage({
                  label: "Screenshot",
                  description: "Desktop: 1600 × 1000 (16:10). Phone: 780 × 1688. WebP or PNG.",
                  directory: "public/assets/projects",
                  publicPath: "/assets/projects/",
                }),
                title: text("Screen name", "e.g. Home, Budgets, Chart and signal.", { required: true }),
                caption: text("What this screen shows", "One or two sentences, taken from the screen itself.", { multiline: true }),
                device: fields.select({
                  label: "Device",
                  options: [
                    { label: "Desktop / laptop", value: "desktop" },
                    { label: "Phone", value: "mobile" },
                  ],
                  defaultValue: "desktop",
                }),
              }),
              {
                label: "UI tour (project page)",
                description: "Screens shown in the “Inside the app” gallery on the project page. Drag to reorder.",
                itemLabel: (p) => `${p.fields.title.value || "(screen)"} · ${p.fields.device.value}`,
              }
            ),
            seoTitle: text("SEO title", "Browser tab and Google title. Aim for ≤ 60 characters. Empty = “Name — Category”."),
            seoDescription: fields.text({
              label: "SEO description",
              description: "Google snippet and link preview, 120–160 characters. Empty = the summary.",
              multiline: true,
              validation: { length: { max: 200 } },
            }),
            keywords: list("SEO keywords", "Keyword"),
          }),
          {
            label: "Featured projects",
            description: "Drag to reorder. The order is the order on the home page.",
            itemLabel: (p) => `${p.fields.name.value} · ${p.fields.status.value}`,
          }
        ),
      },
    }),

    experiments: singleton({
      label: "Experiments & labs",
      path: "content/experiments",
      format: { data: "json" },
      schema: {
        items: fields.array(
          fields.object({
            name: text("Name", undefined, { required: true }),
            slug: fields.text({ label: "ID", description: "Unique, lowercase with dashes.", validation: slugRule }),
            category: fields.select({
              label: "Category",
              options: ["Games", "Web", "AI", "Web3", "Automation", "Hardware & IoT", "Utilities"].map((c) => ({ label: c, value: c })),
              defaultValue: "Web",
            }),
            status: fields.select({ label: "Status", options: statusOptions, defaultValue: "experiment" }),
            note: text("Note", undefined, { multiline: true, required: true }),
            year: text("Year", "e.g. 2026"),
            stack: text("Stack", "e.g. TypeScript, ESP32 · MQTT"),
            demo: urlText("Demo URL"),
            repo: urlText("Repository URL"),
            hidden: fields.checkbox({ label: "Hide on the website", description: "Keeps the entry here (and stops the GitHub sync from adding it again) without showing it." }),
          }),
          {
            label: "Experiments",
            description: "Drag to reorder. New public repos on github.com/prcuisa are added at the top automatically once a day. Edit them as you like, or tick Hide to keep one off the site.",
            itemLabel: (p) => `${p.fields.hidden.value ? "🙈 " : ""}${p.fields.name.value} · ${p.fields.category.value}`,
          }
        ),
      },
    }),

    /* ===== Support ===== */
    donation: singleton({
      label: "Donation / QRIS",
      path: "content/donation",
      format: { data: "json" },
      schema: {
        donateUrl: fields.text({
          label: "Donation page",
          description: "e.g. https://donate.prcuisa.com. Support buttons open it as a pop-up (amount, message, a QRIS with the amount filled in). Leave empty to show the static QRIS below instead.",
          validation: { ...urlRule },
        }),
        qrisImage: stableImage({
          label: "QRIS image",
          description: "Used only when Donation page is empty. The original QRIS from your bank. Leave empty to show “QRIS coming soon”.",
          directory: "public/assets/donation",
          publicPath: "/assets/donation/",
        }),
        downloadName: text("Download file name", "e.g. PRCUISA-QRIS"),
        merchantName: text("Merchant name", "Exactly as printed on the QRIS, so people can verify it."),
        details: fields.array(
          fields.object({ label: text("Label", "e.g. Bank Mandiri", { required: true }), value: text("Value", "e.g. account number", { required: true }) }),
          { label: "Copyable details", itemLabel: (p) => p.fields.label.value }
        ),
        links: fields.array(
          fields.object({ label: text("Label", "e.g. Saweria", { required: true }), href: fields.text({ label: "URL", validation: { length: { min: 1 }, ...urlRule } }) }),
          { label: "Other ways to support", itemLabel: (p) => p.fields.label.value }
        ),
      },
    }),
  },
});
