import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/blog";
import { ArticleView, articleMetadata } from "@/components/blog/ArticleView";

type Params = { params: { slug: string } };

/** Indonesian version of an article, for the ones translated in the CMS. */
export async function generateStaticParams() {
  return (await getPosts()).filter((p) => p.hasId).map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getPost(params.slug, "id");
  return p ? articleMetadata(p) : {};
}

export default async function ArticlePageId({ params }: Params) {
  const p = await getPost(params.slug, "id");
  if (!p) notFound();
  return <ArticleView p={p} all={await getPosts()} />;
}
