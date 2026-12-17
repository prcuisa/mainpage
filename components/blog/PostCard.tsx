import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { PostSummary } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { categoryOf } from "@/lib/categories";

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Cover-less articles get a generated plate so the grid never looks empty. */
function Plate({ title }: { title: string }) {
  return (
    <div className="post-plate" aria-hidden>
      <div className="bg-grid absolute inset-0 opacity-70" />
      <span>{title.slice(0, 1)}</span>
    </div>
  );
}

export function PostCard({ post, lead = false, priority = false }: { post: PostSummary; lead?: boolean; priority?: boolean }) {
  const cat = categoryOf(post.category);
  return (
    <article className={cn("post-card group", lead && "post-card--lead")}>
      <a href={`/blog/${post.slug}`} className="post-card__link" aria-label={post.title} />
      <div className="post-card__media">
        {post.cover ? (
          <Image
            src={post.cover}
            alt={post.coverAlt}
            fill
            priority={priority}
            sizes={lead ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <Plate title={post.title} />
        )}
        {post.draft ? <span className="post-card__draft">Draft</span> : null}
        {cat ? (
          <span className={cn("post-card__cat", `post-card__cat--${cat.value}`)}>
            <span aria-hidden>{cat.emoji}</span> {cat.label}
          </span>
        ) : null}
      </div>
      <div className="post-card__body">
        <p className="post-card__meta">
          <time dateTime={post.publishedAt}>{date(post.publishedAt)}</time>
          <span aria-hidden>·</span>
          {post.minutes} min read
          {post.hasId ? (
            <span className="post-card__lang" title="Also in Bahasa Indonesia">
              EN · ID
            </span>
          ) : null}
        </p>
        <h3 className="post-card__title">
          {post.title}
          <ArrowUpRight className="post-card__arrow" aria-hidden />
        </h3>
        {post.excerpt ? <p className="post-card__excerpt">{post.excerpt}</p> : null}
        {post.tags.length ? (
          <ul className="post-card__tags">
            {post.tags.slice(0, 3).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
