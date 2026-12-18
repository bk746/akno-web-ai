import { BlogCard } from "@/components/blog/BlogCard";
import { getRecentPosts } from "@/lib/blog";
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

export async function BlogPreview() {
  const posts = getRecentPosts(3);

  return (
    <section
      className="s7"
      id="blog"
      aria-labelledby="s7-title"
      data-nav-theme="dark"
    >
      <div className="s7-inner">
        <div className="s7-head">
          <div>
            <p className="s7-eyebrow">Blog</p>
            <h2 className="s7-title" id="s7-title">
              Actualités.
            </h2>
          </div>
          <Link className="s7-all" href="/blog">
            <span>Voir tous les articles</span>
            <ArrowIcon />
          </Link>
        </div>

        <div className="s7-grid">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}