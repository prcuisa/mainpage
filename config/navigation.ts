/** Primary navigation (content/navigation.json, edited from the CMS). */
import json from "@/content/navigation.json";
import { donation } from "@/config/donation";

const data = json as { items: { label: string; href: string; external?: boolean }[] };

export type NavItem = { label: string; href: string; external?: boolean };

/** Links to the donation site open its pop-up (embed.js), so they are not marked as leaving the site. */
const isDonate = (href: string) => !!donation.donateUrl && href.replace(/\/+$/, "") === donation.donateUrl;

/** Home-page anchors ("/#id") must match a section `id`; they also work from sub-pages. */
export const navigation: NavItem[] = data.items
  .filter((n) => n.label && n.href)
  .map((n) => ({ label: n.label, href: n.href, external: n.external || (/^https?:\/\//.test(n.href) && !isDonate(n.href)) }));

export const sectionIds = navigation.filter((n) => n.href.startsWith("/#")).map((n) => n.href.replace("/#", ""));
