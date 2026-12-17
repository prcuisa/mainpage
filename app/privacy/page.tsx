import type { Metadata } from "next";
import { site } from "@/config/site";
import { social } from "@/config/social";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/footer/Footer";

const title = "Privacy Policy";
const description = `How ${site.name} handles data on prcuisa.com: cookies, Google AdSense advertising, affiliate links and embedded content.`;
const updated = "8 December 2026";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", url: "/privacy", siteName: site.name, title: `${title} — ${site.name}`, description },
};

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function PrivacyPage() {
  const contact = social.linkedin ?? social.github ?? social.cv;
  return (
    <>
      <Nav />
      <main id="main">
        <section className="section-dark relative isolate overflow-hidden bg-ink pb-12 pt-[calc(var(--nav-h)+3rem)] sm:pb-16 sm:pt-[calc(var(--nav-h)+4.5rem)]">
          <div className="bg-grid absolute inset-0 -z-10 opacity-50" aria-hidden />
          <div className="frame">
            <p className="annot mb-4 text-paper/50">Legal</p>
            <h1 className="article-title text-paper">{title}</h1>
            <p className="lede mt-6 !max-w-[44rem]">Last updated {updated}. Ringkasan dalam Bahasa Indonesia ada di bagian bawah.</p>
          </div>
        </section>

        <section className="section-light bg-paper py-14 sm:py-20">
          <div className="frame">
            <div className="article-prose">
              <article>
                <p>
                  This policy covers prcuisa.com, the website of {site.name}, run by {site.maker.name}. It explains what data is used when you visit,
                  and why. Our projects on their own subdomains (such as qr.prcuisa.com or cashflow.prcuisa.com) may have their own notes inside the app.
                </p>

                <h2>What we collect</h2>
                <p>
                  prcuisa.com has no user accounts and no contact forms, and we do not run our own analytics. Our hosting provider (Vercel) keeps
                  standard server logs, such as IP address, browser and requested page, to deliver the site and keep it secure.
                </p>
                <p>
                  Your light or dark theme choice is saved in your browser&apos;s local storage. It never leaves your device.
                </p>

                <h2>Advertising (Google AdSense)</h2>
                <p>
                  Some blog articles show ads served by Google AdSense. Google and its partners use cookies and similar technologies to show ads,
                  measure them and prevent fraud. Ads may be based on your previous visits to this or other websites.
                </p>
                <ul>
                  <li>
                    Learn how Google uses data from sites that use its services:{" "}
                    <a href="https://policies.google.com/technologies/partner-sites" {...ext}>
                      policies.google.com/technologies/partner-sites
                    </a>
                    .
                  </li>
                  <li>
                    Turn off personalised ads in{" "}
                    <a href="https://adssettings.google.com" {...ext}>
                      Google Ad Settings
                    </a>
                    , or opt out of other vendors&apos; personalised ads at{" "}
                    <a href="https://www.aboutads.info/choices" {...ext}>
                      aboutads.info
                    </a>
                    .
                  </li>
                  <li>Visitors in the EEA, the UK and Switzerland are asked for consent before personalised ads are shown.</li>
                </ul>

                <h2>Affiliate links</h2>
                <p>
                  Some articles may contain affiliate links to shops such as Tokopedia and Shopee. They are marked as sponsored. If you buy through one,
                  we may earn a small commission at no extra cost to you. The shop may set its own cookies when you click.
                </p>

                <h2>Embedded content and other services</h2>
                <p>
                  Articles may embed YouTube videos (in privacy-enhanced mode, youtube-nocookie.com) and link to Google Translate. These services
                  follow their own privacy policies once you play a video or open the link.
                </p>

                <h2>Your choices</h2>
                <p>
                  You can block or delete cookies in your browser settings, use an ad blocker, or adjust ad personalisation with the links above.
                  The site keeps working without cookies.
                </p>

                <h2>Contact</h2>
                <p>
                  Questions about this policy? Reach {site.maker.name} at{" "}
                  <a href={contact} {...ext}>
                    {contact.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "")}
                  </a>
                  . We will update this page when anything changes.
                </p>

                <h2 lang="id">Ringkasan (Bahasa Indonesia)</h2>
                <div lang="id">
                  <p>
                    prcuisa.com tidak punya akun pengguna, formulir kontak, maupun analytics sendiri. Hosting (Vercel) menyimpan log server standar.
                    Pilihan tema terang/gelap disimpan di browser-mu.
                  </p>
                  <p>
                    Sebagian artikel blog menampilkan iklan dari Google AdSense. Google dan mitranya memakai cookie untuk menampilkan dan mengukur iklan,
                    termasuk iklan yang dipersonalisasi berdasarkan kunjunganmu. Kamu bisa mematikannya di{" "}
                    <a href="https://adssettings.google.com" {...ext}>
                      Setelan Iklan Google
                    </a>
                    . Beberapa artikel juga bisa berisi link afiliasi (Tokopedia, Shopee) yang ditandai sponsored.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
