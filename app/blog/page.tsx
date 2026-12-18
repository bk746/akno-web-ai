import { BlogListing } from "@/components/blog/BlogListing";
import { SiteChrome } from "@/components/layout/SiteChrome";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Actualités — Blog Akno",
  description:
    "Réglementation, terrain et trésorerie : conseils concrets pour les artisans du BTP en France.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Actualités — Blog Akno",
    description:
      "Facturation électronique, appels sur chantier, relances : l'essentiel pour les artisans du BTP.",
    url: "/blog",
  },
};

type BlogPageProps = {
  searchParams: Promise<{ category?: string }>;
};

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

function BlogListingFallback() {
  return <div className="blog-listing-fallback" aria-hidden="true" />;
}

export default function BlogPage({ searchParams }: BlogPageProps) {
  return (
    <SiteChrome>
      <div className="blog-page">
        <div className="blog-page-inner">
          <header className="blog-page-head s7-head">
            <div>
              <p className="s7-eyebrow">Blog</p>
              <h1 className="s7-title">Actualités.</h1>
            </div>
            <Link className="s7-all" href="/">
              <span>Retour à l&apos;accueil</span>
              <ArrowIcon />
            </Link>
          </header>

          <Suspense fallback={<BlogListingFallback />}>
            <BlogListing searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </SiteChrome>
  );
}