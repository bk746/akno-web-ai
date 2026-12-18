import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkHtml from "remark-html";
import remarkGfm from "remark-gfm";
import type { BlogCategory } from "./blog-categories";

export type { BlogCategory } from "./blog-categories";
export { BLOG_CATEGORIES } from "./blog-categories";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

export type BlogPostMeta = {
  title: string;
  slug: string;
  excerpt: string;
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
};

export type BlogPost = BlogPostMeta & {
  contentHtml: string;
};

function readMarkdownFiles() {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md"));
}

function parseFileMeta(file: string): BlogPostMeta {
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data } = matter(raw);
  return data as BlogPostMeta;
}

export function getAllPosts(): BlogPostMeta[] {
  return readMarkdownFiles()
    .map(parseFileMeta)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getRecentPosts(limit = 3): BlogPostMeta[] {
  return getAllPosts().slice(0, limit);
}

export function getPostsByCategory(category: string | undefined): BlogPostMeta[] {
  const posts = getAllPosts();
  if (!category || category === "Tous") return posts;
  return posts.filter((post) => post.category === category);
}

export function getAllSlugs(): string[] {
  return getAllPosts().map((post) => post.slug);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const files = readMarkdownFiles();
  for (const file of files) {
    const filePath = path.join(BLOG_DIR, file);
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    const meta = data as BlogPostMeta;
    if (meta.slug !== slug) continue;

    const processed = await remark()
      .use(remarkGfm)
      .use(remarkHtml)
      .process(content);
    return {
      ...meta,
      contentHtml: processed.toString(),
    };
  }
  return null;
}

export {
  formatArticleDate,
  formatArticleDateLong,
} from "@/lib/dates";
