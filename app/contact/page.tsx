import { AuthShell } from "@/components/auth/AuthShell";
import { ContactForm } from "@/components/contact/ContactForm";
import { SiteChrome } from "@/components/layout/SiteChrome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact — Akno",
  description:
    "Une question sur Akno, l'application tout-en-un des artisans du BTP ? Laisse un message, on te répond directement.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <SiteChrome>
      <AuthShell
        eyebrow="Contact"
        title="Parlons de ton activité"
        subtitle="Une question sur Akno ou envie d'une démo ? Laisse un message, je te réponds directement."
        footer={
          <p>
            Tu préfères l&apos;e-mail ?{" "}
            <a href="mailto:aknoweb.contact@gmail.com">
              aknoweb.contact@gmail.com
            </a>
          </p>
        }
      >
        <ContactForm />
      </AuthShell>
    </SiteChrome>
  );
}
