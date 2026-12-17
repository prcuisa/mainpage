import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPosts, getPost, getPosts } from "@/lib/blog";
import { ArticleView } from "@/components/blog/ArticleView";
import { PreviewBanner } from "@/components/blog/PreviewBanner";

/**
 * Draft review (Indonesian): the article as it will look once published, drafts included.
 * Only for someone signed in to PRCUISA Studio (middleware), never indexed. Built at deploy time,
 * so it shows the draft as of its last save (a save in the CMS deploys in about two minutes).
 */
type Params = { params: { slug: string } };

export async function generateStaticParams() {
  return (await getAllPosts()).filter((p) => p.hasId).map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getPost(params.slug, "id", { drafts: true });
  return { title: p ? `Pratinjau: ${p.title}` : "Pratinjau", robots: { index: false, follow: false } };
}

export default async function PreviewPage({ params }: Params) {
  const p = await getPost(params.slug, "id", { drafts: true });
  if (!p) notFound();
  return (
    <>
      <PreviewBanner p={p} />
      <ArticleView p={p} all={await getPosts()} />
    </>
  );
}
