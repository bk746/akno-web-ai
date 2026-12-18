import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { SiteChrome } from "@/components/layout/SiteChrome";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Connexion — Akno",
  description: "Connectez-vous à votre compte Akno pour gérer votre abonnement.",
  robots: { index: false, follow: false },
};

export default function ConnexionPage() {
  return (
    <SiteChrome>
      <AuthShell
        eyebrow="Compte"
        title="Connexion"
        subtitle="Accédez à votre espace et à votre abonnement."
        footer={
          <p>
            Pas encore de compte ? <Link href="/inscription">Créer un compte</Link>
          </p>
        }
      >
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </AuthShell>
    </SiteChrome>
  );
}