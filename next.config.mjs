/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /** Build timestamp, shown in the CMS ("deployed 3 min ago"). */
  env: {
    CMS_BUILT_AT: new Date().toISOString(),
    /** Added to carousel slide URLs (?v=…) so browsers never show a slide from an older deploy. */
    SLIDE_VERSION: (process.env.VERCEL_GIT_COMMIT_SHA ?? Date.now().toString(36)).slice(0, 8),
  },
  images: { formats: ["image/avif", "image/webp"] },
  /**
   * Carousel slides are drawn on first request (then cached until the next deploy), so the
   * functions need the fonts, the content and the images it draws from.
   */
  experimental: {
    outputFileTracingIncludes: {
      "/social/[slug]/[format]/[n]": ["./lib/fonts/**", "./content/**", "./public/assets/**"],
      "/social/[slug]/asset/[name]": ["./lib/fonts/**", "./content/**", "./public/assets/**"],
      /** Article Story images are drawn on first request too (fonts, the article and its cover). */
      "/blog/[slug]/story.png": ["./lib/fonts/**", "./content/**", "./public/assets/**"],
      "/blog/[slug]/id/story.png": ["./lib/fonts/**", "./content/**", "./public/assets/**"],
      /** The carousel list is rebuilt hourly on the server, so it must find the content too. */
      "/carousel": ["./content/**"],
    },
  },
  /** Lint runs locally before each change; skipping it keeps the deploy build short. Types are still checked. */
  eslint: { ignoreDuringBuilds: true },
  /**
   * x.prcuisa.com only hosts the tools and old pages; its homepage goes to the main site.
   * Limited to this host so it can never loop if the project is served from prcuisa.com.
   */
  async redirects() {
    return ["/", "/index", "/index.html"].map((source) => ({
      source,
      has: [{ type: "host", value: "x.prcuisa.com" }],
      destination: "https://prcuisa.com",
      permanent: false,
    }));
  },
  async rewrites() {
    const legacyPages = [
      "/index",
      "/indexz",
      "/v2",
      "/projects/index",
      "/projects/beta",
      "/projects/beta2",
      "/projects/qr",
      "/projects/rest-api-playground",
    ];
    // Serve the old HTML pages alongside the new App Router pages.
    return {
      beforeFiles: [
        { source: "/projects", destination: "/projects/index.html" },
        { source: "/tools", destination: "/tools/index.html" },
        { source: "/tools/:page([a-z0-9-]+)", destination: "/tools/:page.html" },
        ...legacyPages.map((source) => ({ source, destination: `${source}.html` })),
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};
export default nextConfig;
