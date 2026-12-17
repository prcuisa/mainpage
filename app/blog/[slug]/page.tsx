import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/blog";
import { ArticleView, articleMetadata } from "@/components/blog/ArticleView";

type Params = { params: { slug: string } };

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getPost(params.slug);
  return p ? articleMetadata(p) : {};
}

export default async function ArticlePage({ params }: Params) {
  const p = await getPost(params.slug);
  if (!p) notFound();
  return <ArticleView p={p} all={await getPosts()} />;
}
