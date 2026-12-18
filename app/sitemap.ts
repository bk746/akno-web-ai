import { getAllPosts } from "@/lib/blog";
import {
  lastModifiedFromIso,
  LEGAL_PAGES_LAST_MODIFIED,
} from "@/lib/dates";
import { getSiteUrl } from "@/lib/site";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const posts = getAllPosts();
  const latestContentMod =
    posts.length > 0
      ? lastModifiedFromIso(posts[0].publishedAt)
      : LEGAL_PAGES_LAST_MODIFIED;

  return [
    {
      url: base,
      lastModified: latestContentMod,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/blog`,
      lastModified: latestContentMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...posts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: lastModifiedFromIso(post.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${base}/contact`,
      lastModified: latestContentMod,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${base}/mentions-legales`,
      lastModified: LEGAL_PAGES_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/confidentialite`,
      lastModified: LEGAL_PAGES_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}