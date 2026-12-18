"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BLOG_CATEGORIES } from "@/lib/blog-categories";

const FILTERS = ["Tous", ...BLOG_CATEGORIES] as const;

export function BlogCategoryFilter() {
  const searchParams = useSearchParams();
  const active = searchParams.get("category") ?? "Tous";

  return (
    <nav className="blog-filters" aria-label="Filtrer par catégorie">
      {FILTERS.map((filter) => {
        const href =
          filter === "Tous"
            ? "/blog"
            : `/blog?category=${encodeURIComponent(filter)}`;
        const isActive = active === filter;

        return (
          <Link
            key={filter}
            href={href}
            className={`blog-filter${isActive ? " is-active" : ""}`}
            aria-current={isActive ? "true" : undefined}
          >
            {filter}
          </Link>
        );
      })}
    </nav>
  );
}