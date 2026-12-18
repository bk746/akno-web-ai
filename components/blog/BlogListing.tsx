import { BlogCard } from "@/components/blog/BlogCard";
import { BlogCategoryFilter } from "@/components/blog/BlogCategoryFilter";
import { BLOG_CATEGORIES, getPostsByCategory } from "@/lib/blog";
import { Suspense } from "react";

type BlogListingProps = {
  searchParams: Promise<{ category?: string }>;
};

function isValidCategory(
  value: string | undefined,
): value is (typeof BLOG_CATEGORIES)[number] | undefined {
  if (!value || value === "Tous") return true;
  return (BLOG_CATEGORIES as readonly string[]).includes(value);
}

export async function BlogListing({ searchParams }: BlogListingProps) {
  const { category: rawCategory } = await searchParams;
  const category = isValidCategory(rawCategory) ? rawCategory : undefined;
  const posts = getPostsByCategory(category);

  return (
    <>
      <Suspense fallback={null}>
        <BlogCategoryFilter />
      </Suspense>
      <div className="s7-grid">
        {posts.map((post) => (
          <BlogCard key={post.slug} post={post} />
        ))}
      </div>
    </>
  );
}