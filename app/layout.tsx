import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { seo, site } from "@/config/site";
import Script from "next/script";
import { adsense } from "@/lib/ads";
import { donation } from "@/config/donation";
import { splashInitScript, themeInitScript } from "@/lib/theme";
import { Splash } from "@/components/brand/Splash";
import { SmoothScroll } from "@/components/motion/SmoothScroll";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });

const donateOrigin = donation.donateUrl ? new URL(donation.donateUrl).origin : null;
// A click on a donate link before embed.js has loaded (slow page, early click) would leave the site.
// This holds the click and opens the pop-up as soon as embed.js is ready; after 8 s it follows the link instead.
// Same matching rules as embed.js. Once embed.js is loaded this does nothing and embed.js handles the click.
const donateEarlyClickScript = donateOrigin
  ? `(function(){var O=${JSON.stringify(donateOrigin)},q=null;document.addEventListener("click",function(e){if(window.PrcuisaDonate||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest("[data-prcuisa-donate],a[href]");if(!a)return;if(!a.hasAttribute("data-prcuisa-donate")){var u;try{u=new URL(a.href,location.href)}catch(x){return}if(u.origin!==O||u.pathname!=="/"||u.search)return}e.preventDefault();var o={theme:a.getAttribute("data-theme"),amount:a.getAttribute("data-amount"),lang:a.getAttribute("data-lang")},h=a.href||O+"/";if(q)return;var t=Date.now();q=setInterval(function(){if(window.PrcuisaDonate){clearInterval(q);q=null;window.PrcuisaDonate.open(o)}else if(Date.now()-t>8000){clearInterval(q);q=null;location.href=h}},50)},true)})();`
  : null;

const title = seo.titleOverride ?? `${site.name} — ${site.identity}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s — ${site.name}` },
  description: site.seoDescription,
  applicationName: site.name,
  authors: [{ name: site.maker.name, url: "https://cv.prcuisa.com" }],
  creator: site.maker.name,
  publisher: site.name,
  keywords: [...site.keywords],
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title,
    description: site.seoDescription,
    locale: seo.locale,
  },
  twitter: { card: "summary_large_image", title, description: site.seoDescription },
  robots: {
    index: seo.allowIndexing,
    follow: seo.allowIndexing,
    googleBot: { index: seo.allowIndexing, follow: seo.allowIndexing, "max-image-preview": "large", "max-snippet": -1 },
  },
  ...(site.googleSiteVerification ? { verification: { google: site.googleSiteVerification } } : {}),
  // Lets AdSense verify the site on every page without loading its script there.
  ...(adsense.client ? { other: { "google-adsense-account": adsense.client } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#0d1314",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`no-js ${inter.variable} ${grotesk.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        {/* Removes the no-js guard before paint so reveal styles apply only when JS runs. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.remove('no-js')" }} />
        {/* Sets data-theme before paint, so there is no flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: splashInitScript }} />
        {donateEarlyClickScript ? (
          <>
            <link rel="preload" as="script" href={`${donateOrigin}/embed.js`} />
            <script dangerouslySetInnerHTML={{ __html: donateEarlyClickScript }} />
          </>
        ) : null}
        {/* Google AdSense, in the <head> of every page as AdSense asks (site verification and Auto ads). */}
        {adsense.client ? (
          // eslint-disable-next-line @next/next/no-sync-scripts
          <script id="adsbygoogle-js" async crossOrigin="anonymous" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsense.client}`} />
        ) : null}
      </head>
      <body>
        <Splash />
        <SmoothScroll />
        {children}
        {/* donate.prcuisa.com's embed.js: every link to it (and [data-prcuisa-donate]) opens its pop-up. */}
        {donateOrigin ? <Script src={`${donateOrigin}/embed.js`} strategy="afterInteractive" /> : null}
      </body>
    </html>
  );
}
