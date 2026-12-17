import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { featuredProjects } from "@/config/projects";
import { getPosts } from "@/lib/blog";
import { shareImage } from "@/lib/illustration";
import { CATEGORIES, categoryPath } from "@/lib/categories";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const posts = await getPosts();
  return [
    { url: site.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...featuredProjects.map((p) => ({
      url: `${site.url}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      ...(p.image ? { images: [`${site.url}${p.image}`] } : {}),
    })),
    { url: `${site.url}/privacy`, lastModified: new Date("2026-12-08"), changeFrequency: "yearly", priority: 0.2 },
    { url: `${site.url}/blog`, lastModified: posts[0] ? new Date(posts[0].updatedAt ?? posts[0].publishedAt) : now, changeFrequency: "weekly", priority: 0.7 },
    ...CATEGORIES.map((c) => {
      const latest = posts.find((p) => p.category === c.value);
      return { url: `${site.url}${categoryPath(c)}`, lastModified: latest ? new Date(latest.updatedAt ?? latest.publishedAt) : now, changeFrequency: "weekly" as const, priority: 0.65 };
    }),
    ...posts.flatMap((p) => {
      const en = `${site.url}/blog/${p.slug}`;
      const id = `${en}/id`;
      const languages = p.hasId ? { en, id } : undefined;
      const base = {
        lastModified: new Date(p.updatedAt ?? p.publishedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
        ...(p.cover ? { images: [`${site.url}${shareImage(p.cover)}`] } : {}),
        ...(languages ? { alternates: { languages } } : {}),
      };
      return p.hasId ? [{ url: en, ...base }, { url: id, ...base, priority: 0.5 }] : [{ url: en, ...base }];
    }),
  ];
}
