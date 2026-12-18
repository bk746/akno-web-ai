import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { SiteChrome } from "@/components/layout/SiteChrome";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mot de passe oublié — Akno",
  robots: { index: false, follow: false },
};

export default function MotDePasseOubliePage() {
  return (
    <SiteChrome>
      <AuthShell
        eyebrow="Compte"
        title="Mot de passe oublié"
        subtitle="Recevez un lien sécurisé par e-mail pour choisir un nouveau mot de passe."
        footer={
          <p>
            <Link href="/connexion">Retour à la connexion</Link>
          </p>
        }
      >
        <ForgotPasswordForm />
      </AuthShell>
    </SiteChrome>
  );
}