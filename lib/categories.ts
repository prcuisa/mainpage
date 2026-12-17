/**
 * Article categories (one per article, set in the CMS). Each has its own page at
 * /blog/kategori/<slug>, which is what people land on from Instagram and TikTok bios and from Google.
 * Kept free of server imports so client components can use it.
 */
export type CategoryValue = "info" | "tips";

export type Category = {
  value: CategoryValue;
  slug: string;
  label: string;
  /** Short line for chips and cards. */
  short: string;
  description: string;
  /** Indonesian description, for the Indonesian side of the page and search results. */
  descriptionId: string;
  emoji: string;
};

export const CATEGORIES: Category[] = [
  {
    value: "info",
    slug: "info-teknologi",
    label: "Info Teknologi",
    short: "Tech news, explained",
    description: "What is changing in tech in Indonesia and what it means for you: new rules, new scams, new phones and apps, explained without the jargon.",
    descriptionId: "Kabar teknologi yang berdampak ke kamu, dijelaskan tanpa istilah ribet: aturan baru, modus penipuan terbaru, HP dan aplikasi baru.",
    emoji: "📡",
  },
  {
    value: "tips",
    slug: "tips-trik",
    label: "Tips & Trik",
    short: "Fix it in 5 minutes",
    description: "Short, tested how-tos for your phone, WhatsApp, Wi-Fi, AI tools and accounts: the steps, the settings and what to do when something goes wrong.",
    descriptionId: "Cara singkat yang sudah dicoba untuk HP, WhatsApp, Wi-Fi, AI dan akun kamu: langkahnya, setelannya, dan solusinya kalau ada masalah.",
    emoji: "⚡",
  },
];

export const categoryOf = (value?: string | null) => CATEGORIES.find((c) => c.value === value);
export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const categoryPath = (c: Category) => `/blog/kategori/${c.slug}`;
