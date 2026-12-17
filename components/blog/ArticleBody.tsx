import React from "react";
import Markdoc, { type RenderableTreeNode } from "@markdoc/markdoc";
import { ArrowUpRight, Info, Lightbulb, OctagonAlert, ShoppingBag, TriangleAlert } from "lucide-react";
import { isAffiliateUrl } from "@/lib/article-schema";
import { adsense } from "@/lib/ads";
import { AdSlot } from "@/components/ads/AdSlot";

/** youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID → ID */
function youtubeId(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith("youtu.be")) return u.pathname.slice(1).split("/")[0];
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const m = u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

function HtmlEmbed({ code }: { code?: string }) {
  if (!code) return null;
  return <div className="article-html" dangerouslySetInnerHTML={{ __html: code }} />;
}

const calloutIcon = { note: Info, tip: Lightbulb, warning: TriangleAlert, danger: OctagonAlert } as const;

function Callout({ tone = "note", title, children }: { tone?: keyof typeof calloutIcon; title?: string; children?: React.ReactNode }) {
  const Icon = calloutIcon[tone] ?? Info;
  return (
    <aside className="article-callout" data-tone={tone}>
      <Icon className="article-callout__icon h-5 w-5" aria-hidden />
      <div>
        {title ? <p className="article-callout__title">{title}</p> : null}
        {children}
      </div>
    </aside>
  );
}

function YouTube({ url, caption }: { url: string; caption?: string }) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <figure className="article-video">
      <div>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}`}
          title={caption || "YouTube video"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

function CtaButton({ label, href, sponsored }: { label: string; href: string; sponsored?: boolean }) {
  const external = /^https?:\/\//.test(href) && !href.startsWith("https://prcuisa.com");
  const rel = sponsored || isAffiliateUrl(href) ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer";
  return (
    <p className="article-cta">
      <a href={href} {...(external ? { target: "_blank", rel } : {})}>
        {label}
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </a>
    </p>
  );
}

type Product = { name: string; image?: string; price?: string; description?: string; badge?: string; tokopedia?: string; shopee?: string };

const sponsored = { target: "_blank", rel: "sponsored nofollow noopener noreferrer" } as const;

/** Product card with affiliate buttons. Links are marked rel="sponsored" as Google asks. */
function AffiliateProduct({ name, image, price, description, badge, tokopedia, shopee, buyLabel = "Buy on" }: Product & { buyLabel?: string }) {
  return (
    <aside className="aff-card" aria-label={`Product: ${name}`}>
      <div className="aff-card__media">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={name} loading="lazy" decoding="async" />
        ) : (
          <ShoppingBag className="h-8 w-8" aria-hidden />
        )}
      </div>
      <div className="aff-card__body">
        {badge ? <span className="aff-card__badge">{badge}</span> : null}
        <p className="aff-card__name">{name}</p>
        {price ? <p className="aff-card__price">{price}</p> : null}
        {description ? <p className="aff-card__desc">{description}</p> : null}
        {tokopedia || shopee ? (
          <div className="aff-card__shops">
            {tokopedia ? (
              <a href={tokopedia} {...sponsored} className="aff-btn aff-btn--tokopedia">
                {buyLabel} Tokopedia <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
            {shopee ? (
              <a href={shopee} {...sponsored} className="aff-btn aff-btn--shopee">
                {buyLabel} Shopee <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}

const components = { HtmlEmbed, Callout, YouTube, CtaButton, AffiliateProduct };

/**
 * `adLabel` is the reader-language label for the in-article ad placed by withInArticleAd;
 * `buyLabel` starts the shop buttons on affiliate product cards ("Buy on" / "Beli di").
 */
export function ArticleBody({ tree, adLabel = "Advertisement", buyLabel = "Buy on" }: { tree: RenderableTreeNode; adLabel?: string; buyLabel?: string }) {
  const InArticleAd = () => (adsense.client && adsense.slot ? <AdSlot client={adsense.client} slot={adsense.slot} label={adLabel} /> : null);
  return <div className="article-prose">{Markdoc.renderers.react(tree, React, { components: { ...components, InArticleAd, AffiliateProduct: (p: Product) => <AffiliateProduct {...p} buyLabel={buyLabel} /> } })}</div>;
}
