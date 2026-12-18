import { SiteChrome } from "@/components/layout/SiteChrome";
import {
  formatArticleDateLong,
  getAllSlugs,
  getPostBySlug,
} from "@/lib/blog";
import { getSiteUrl } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  return {
    title: `${post.title} — Blog Akno`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      publishedTime: post.publishedAt,
      title: post.title,
      description: post.excerpt,
      url: `/blog/${post.slug}`,
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const siteUrl = getSiteUrl();
  const dateLabel = formatArticleDateLong(post.publishedAt);
  const dateIso = post.publishedAt.slice(0, 10);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: {
      "@type": "Organization",
      name: "Akno",
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Akno",
      url: siteUrl,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/blog/${post.slug}`,
    },
  };

  return (
    <SiteChrome>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="blog-article-page">
        <div className="blog-article-wrap">
          <Link className="blog-back" href="/blog">
            ← Tous les articles
          </Link>

          <div className="blog-article-meta">
            <span className="blog-article-cat">{post.category}</span>
            <span className="blog-article-sep" aria-hidden="true">
              ·
            </span>
            <time className="blog-article-date" dateTime={dateIso}>
              {dateLabel}
            </time>
            <span className="blog-article-sep" aria-hidden="true">
              ·
            </span>
            <span className="blog-article-read">{post.readTime} de lecture</span>
          </div>

          <h1 className="blog-article-h1">{post.title}</h1>

          <div
            className="blog-prose"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          <aside className="blog-article-cta" aria-label="Découvrir Akno">
            <p>
              Devis, factures Factur-X, relances et réceptionniste IA : testez
              Akno gratuitement sur le terrain.
            </p>
            <Link href="/#tarifs">Voir les tarifs</Link>
          </aside>
        </div>
      </article>
    </SiteChrome>
  );
}