import type { Metadata } from "next";
import "@/styles/cms.css";

export const metadata: Metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
};

/** The CMS renders on its own canvas, isolated from the site's theme. */
export default function KeystaticLayout({ children }: { children: React.ReactNode }) {
  return <div className="keystatic-shell">{children}</div>;
}
