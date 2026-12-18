import { InscriptionContent } from "@/components/auth/InscriptionContent";
import { SiteChrome } from "@/components/layout/SiteChrome";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Inscription — Akno",
  description: "Créez votre compte Akno et choisissez votre offre.",
  robots: { index: false, follow: false },
};

type InscriptionPageProps = {
  searchParams: Promise<{ plan?: string; billing?: string }>;
};

export default function InscriptionPage({ searchParams }: InscriptionPageProps) {
  return (
    <SiteChrome>
      <Suspense fallback={null}>
        <InscriptionContent searchParams={searchParams} />
      </Suspense>
    </SiteChrome>
  );
}