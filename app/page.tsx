import { Nav } from "@/components/navigation/Nav";
import { Hero } from "@/components/hero/Hero";
import { Philosophy } from "@/components/sections/Philosophy";
import { Disciplines } from "@/components/sections/Disciplines";
import { SelectedProjects } from "@/components/projects/SelectedProjects";
import { Experiments } from "@/components/experiments/Experiments";
import { Process } from "@/components/sections/Process";
import { About } from "@/components/about/About";
import { Donation } from "@/components/donation/Donation";
import { Footer } from "@/components/footer/Footer";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { PointerTracker } from "@/components/motion/PointerTracker";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { featuredProjects } from "@/config/projects";
import { site } from "@/config/site";
import { social } from "@/config/social";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.seoDescription,
      inLanguage: "en",
      publisher: { "@id": `${site.url}/#org` },
    },
    {
      "@type": "Organization",
      "@id": `${site.url}/#org`,
      name: site.name,
      url: site.url,
      logo: `${site.url}/apple-icon`,
      slogan: site.tagline,
      description: site.description,
      founder: { "@id": `${site.url}/#maker` },
      sameAs: [social.github, social.linkedin].filter(Boolean),
    },
    {
      "@type": "Person",
      "@id": `${site.url}/#maker`,
      name: site.maker.name,
      jobTitle: site.maker.role,
      url: social.cv,
      sameAs: [social.github, social.linkedin].filter(Boolean),
    },
    ...featuredProjects.map((p) => ({
      "@type": "WebApplication",
      name: p.name,
      url: p.href,
      mainEntityOfPage: `${site.url}/projects/${p.slug}`,
      applicationCategory: p.category,
      operatingSystem: p.platforms,
      creator: { "@id": `${site.url}/#org` },
    })),
  ],
};

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <PointerTracker />
      <CustomCursor />
      <Nav />
      <main id="main">
        <Hero />
        <Philosophy />
        <Disciplines />
        <SelectedProjects />
        <Experiments />
        <Process />
        <About />
        <Donation />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
