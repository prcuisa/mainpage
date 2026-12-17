import Markdoc, { type RenderableTreeNode } from "@markdoc/markdoc";

/**
 * Google AdSense. The publisher id is public (it is in every page that shows ads), so it
 * has a default here; both values can be overridden with environment variables in Vercel:
 *   NEXT_PUBLIC_ADSENSE_CLIENT  publisher id ("off" turns ads off)
 *   NEXT_PUBLIC_ADSENSE_SLOT    ad unit (slot) id for the in-article and end-of-article units
 * The AdSense script sits in the <head> of every page (app/layout.tsx), which is what site
 * verification and Auto ads need; the slot id only adds the manual in-article units.
 */
const PUBLISHER = "ca-pub-5229044270264837";
const client = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? PUBLISHER).trim();
const slot = (process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? "").trim();

export const adsense = {
  client: /^ca-pub-\d{10,20}$/.test(client) ? client : null,
  slot: /^\d{6,20}$/.test(slot) ? slot : null,
};

/** True when article ads can be shown (both ids set). */
export const articleAdsOn = Boolean(adsense.client && adsense.slot);

/**
 * Put one in-article ad before the middle section heading. Only articles with at
 * least three sections get one, so short posts are not broken up.
 */
export function withInArticleAd(tree: RenderableTreeNode): RenderableTreeNode {
  if (!articleAdsOn || !Markdoc.Tag.isTag(tree)) return tree;
  const h2 = tree.children.flatMap((c, i) => (Markdoc.Tag.isTag(c) && c.name === "h2" ? [i] : []));
  if (h2.length < 3) return tree;
  const at = h2[Math.floor(h2.length / 2)];
  const children = [...tree.children.slice(0, at), new Markdoc.Tag("InArticleAd", {}, []), ...tree.children.slice(at)];
  return new Markdoc.Tag(tree.name, tree.attributes, children);
}
