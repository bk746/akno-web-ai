import type { BlogPostMeta } from "@/lib/blog";
import { formatArticleDate } from "@/lib/blog";
import Link from "next/link";

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 8h9M8.5 4l4 4-4 4" />
    </svg>
  );
}

type BlogCardProps = {
  post: BlogPostMeta;
};

export function BlogCard({ post }: BlogCardProps) {
  const dateLabel = formatArticleDate(post.publishedAt);
  const dateIso = post.publishedAt.slice(0, 10);

  return (
    <article className="s7-card">
      <Link className="s7-card-link" href={`/blog/${post.slug}`}>
        <div className="s7-meta">
          <span className="s7-cat">{post.category}</span>
          <span className="s7-sep" aria-hidden="true">
            ·
          </span>
          <time className="s7-date" dateTime={dateIso}>
            {dateLabel}
          </time>
        </div>
        <h3 className="s7-card-title">{post.title}</h3>
        <p className="s7-excerpt">{post.excerpt}</p>
        <span className="s7-read">
          Lire l&apos;article <ArrowIcon />
        </span>
      </Link>
    </article>
  );
}