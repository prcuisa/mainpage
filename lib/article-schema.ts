/**
 * Blog article editor: the toolbar options and custom blocks of the CMS editor.
 * Shared by keystatic.config.ts (editing) and lib/blog.ts (rendering), so both
 * always agree on what an article can contain.
 */
import { createElement } from "react";
import { fields } from "@keystatic/core";
import { block, wrapper } from "@keystatic/core/content-components";
import { Code2, Megaphone, MousePointerClick, ShoppingBag, Youtube } from "lucide-react";

/** "My Photo (1).PNG" → "my-photo-1-lq3x9.png": readable, unique, URL-safe. */
export function tidyFilename(original: string) {
  const m = original.match(/^(.*?)(\.[^.]+)?$/);
  const name = (m?.[1] ?? "image").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "image";
  const ext = (m?.[2] ?? ".png").toLowerCase();
  return `${name}-${Date.now().toString(36)}${ext}`;
}

export const articleOptions = {
  bold: true,
  italic: true,
  strikethrough: true,
  code: true,
  heading: [2, 3, 4] as const,
  blockquote: true,
  orderedList: true,
  unorderedList: true,
  table: true,
  link: true,
  divider: true,
  codeBlock: true,
  image: {
    directory: "public/assets/blog/content",
    publicPath: "/assets/blog/content/",
    transformFilename: tidyFilename,
  },
};

/**
 * Links that count as affiliate links: marked rel="sponsored nofollow" (as Google asks)
 * and disclosed at the top of the article. Any shop link from these hosts counts…
 */
export const AFFILIATE_HOSTS = [
  /(^|\.)tokopedia\.(com|link|id)$/,
  /(^|\.)shopee\.co\.id$/,
  /(^|\.)shope\.ee$/,
  /(^|\.)shp\.ee$/,
  /(^|\.)lazada\.co\.id$/,
  /(^|\.)blibli\.com$/,
  /(^|\.)invol\.co$/, // Involve Asia short links
  /(^|\.)amzn\.to$/,
];
/** …and so does any link carrying a referral code, e.g. ?ref=…, ?referral=…, /ref/123, /affiliate/… */
const REFERRAL_PARAMS = /^(ref|referral|referralcode|referral_code|refcode|ref_code|aff|aff_id|affid|affiliate|affiliate_id|aff_sub|irclickid|partner|invite|invite_code)$/i;
const REFERRAL_PATH = /\/(ref|referral|aff|affiliate|invite)(\/|$)/i;

export const isAffiliateUrl = (href: string) => {
  try {
    const url = new URL(href);
    if (AFFILIATE_HOSTS.some((r) => r.test(url.hostname.toLowerCase()))) return true;
    if (/(^|\.)prcuisa\.com$/.test(url.hostname)) return false;
    return [...url.searchParams.keys()].some((k) => REFERRAL_PARAMS.test(k)) || REFERRAL_PATH.test(url.pathname);
  } catch {
    return false;
  }
};

const shopUrl = (label: string, description: string) =>
  fields.text({
    label,
    description,
    validation: { pattern: { regex: /^(https:\/\/\S+)?$/, message: "Paste the full link, starting with https://" } },
  });

const mono = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 12 };

export const articleComponents = {
  html: block({
    label: "HTML",
    description: "Paste raw HTML: an embed code, iframe, form or custom markup. It is placed into the article as-is.",
    icon: createElement(Code2),
    schema: {
      code: fields.text({ label: "HTML code", multiline: true, validation: { length: { min: 1 } } }),
    },
    ContentView: ({ value }) =>
      createElement(
        "pre",
        { style: { ...mono, margin: 0, padding: 12, borderRadius: 8, whiteSpace: "pre-wrap", maxHeight: 220, overflow: "auto", opacity: 0.85 } },
        value.code || "Empty HTML block: click to paste code"
      ),
  }),

  callout: wrapper({
    label: "Callout",
    description: "A highlighted box for a note, tip or warning.",
    icon: createElement(Megaphone),
    schema: {
      tone: fields.select({
        label: "Style",
        defaultValue: "note",
        options: [
          { label: "Note (teal)", value: "note" },
          { label: "Tip (lime)", value: "tip" },
          { label: "Warning (amber)", value: "warning" },
          { label: "Important (coral)", value: "danger" },
        ],
      }),
      title: fields.text({ label: "Title (optional)" }),
    },
  }),

  youtube: block({
    label: "YouTube video",
    description: "Paste a YouTube link; it plays inside the article.",
    icon: createElement(Youtube),
    schema: {
      url: fields.url({ label: "YouTube link", validation: { isRequired: true } }),
      caption: fields.text({ label: "Caption (optional)" }),
    },
    ContentView: ({ value }) => createElement("div", { style: { ...mono, padding: 8 } }, `▶ ${value.url || "No link yet"}`),
  }),

  product: block({
    label: "Affiliate product",
    description: "A product card with “Buy on Tokopedia” / “Buy on Shopee” buttons. Paste your affiliate links.",
    icon: createElement(ShoppingBag),
    schema: {
      name: fields.text({ label: "Product name", validation: { length: { min: 1 } } }),
      image: fields.image({
        label: "Product photo",
        description: "Square photos look best, e.g. 800 × 800.",
        directory: "public/assets/blog/products",
        publicPath: "/assets/blog/products/",
        transformFilename: tidyFilename,
      }),
      price: fields.text({ label: "Price (optional)", description: "As you want it shown, e.g. Rp 249.000 or “from Rp 1,2 jt”." }),
      description: fields.text({ label: "Why you recommend it (optional)", multiline: true }),
      badge: fields.text({ label: "Badge (optional)", description: "e.g. Best pick, Budget, What I use" }),
      tokopedia: shopUrl("Tokopedia affiliate link", "From Tokopedia Affiliate, e.g. https://tokopedia.link/… Leave empty to hide the button."),
      shopee: shopUrl("Shopee affiliate link", "From Shopee Affiliate, e.g. https://s.shopee.co.id/… Leave empty to hide the button."),
    },
    ContentView: ({ value }) =>
      createElement(
        "div",
        { style: { display: "flex", alignItems: "center", gap: 10, padding: 8, fontSize: 13 } },
        createElement("strong", null, `🛍 ${value.name || "Product"}`),
        value.price ? createElement("span", { style: { opacity: 0.7 } }, value.price) : null,
        createElement(
          "span",
          { style: { marginLeft: "auto", ...mono } },
          [value.tokopedia ? "Tokopedia ✓" : "Tokopedia –", value.shopee ? "Shopee ✓" : "Shopee –"].join("  ")
        )
      ),
  }),

  button: block({
    label: "Button",
    description: "A call-to-action button, e.g. “Try it” or “Download”.",
    icon: createElement(MousePointerClick),
    schema: {
      label: fields.text({ label: "Button text", validation: { length: { min: 1 } } }),
      href: fields.text({ label: "Link", description: "https://… or a page on this site, e.g. /projects/qrcraft", validation: { length: { min: 1 } } }),
      sponsored: fields.checkbox({
        label: "Affiliate / sponsored link",
        description: "Tick for referral links (hosting, apps, courses…). Tokopedia, Shopee, Lazada and links with ?ref= are detected on their own.",
      }),
    },
    ContentView: ({ value }) =>
      createElement(
        "span",
        { style: { display: "inline-block", padding: "6px 14px", borderRadius: 999, background: "#009aa5", color: "#fff", fontWeight: 600, fontSize: 13 } },
        value.label || "Button"
      ),
  }),
};
