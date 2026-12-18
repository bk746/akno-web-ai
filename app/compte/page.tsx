import { CompteView } from "@/components/auth/CompteView";
import { SiteChrome } from "@/components/layout/SiteChrome";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Mon compte — Akno",
  robots: { index: false, follow: false },
};

type ComptePageProps = {
  searchParams: Promise<{
    welcome?: string;
    checkout?: string;
    session_id?: string;
  }>;
};

export default function ComptePage({ searchParams }: ComptePageProps) {
  return (
    <SiteChrome>
      <div className="auth-account-page">
        <Suspense fallback={null}>
          <CompteView searchParams={searchParams} />
        </Suspense>
      </div>
    </SiteChrome>
  );
}