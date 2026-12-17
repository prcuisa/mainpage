import { getPost } from "@/lib/blog";
import { storyImage } from "@/lib/story-image";

/**
 * Instagram Story image of the Indonesian version of an article.
 * Not drawn at build time: each takes ~8 s, and drawing all of them made every deploy ~5 minutes longer.
 * It is drawn the first time it is asked for (the share buttons fetch it in the background as the
 * article opens) and then served from the cache until the next deploy.
 */
export const dynamic = "force-static";
export const dynamicParams = true;
export const revalidate = false;

export function generateStaticParams() {
  return [];
}

export async function GET(_: Request, { params }: { params: { slug: string } }) {
  const p = await getPost(params.slug, "id");
  if (!p) return new Response("Not found", { status: 404 });
  return storyImage(p);
}
