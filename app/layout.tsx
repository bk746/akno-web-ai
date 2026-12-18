import { SmoothAnchorScroll } from "@/components/SmoothAnchorScroll";
import { SmoothScroll } from "@/components/SmoothScroll";
import type { Metadata } from "next";
import "./globals.css";
import "../styles/home.css";
import "../styles/blog.css";
import "../styles/auth.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://akno.fr";

export const metadata: Metadata = {
  title: "Akno — L'application tout-en-un des artisans du BTP",
  description:
    "Réceptionniste IA, devis, factures Factur-X, agenda et suivi de chantier dans une seule app mobile. Pensé pour les artisans du BTP.",
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    siteName: "Akno",
    title: "Akno — L'application tout-en-un des artisans du BTP",
    description:
      "Plus aucun appel manqué, devis en 2 minutes depuis le chantier et relances automatiques. Le SaaS mobile pour artisans du BTP.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Akno — L'application tout-en-un des artisans du BTP",
    description:
      "Réceptionniste IA, facturation conforme et chantiers réunis dans une seule app pour artisans du BTP.",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full">
      <body>
        <SmoothAnchorScroll />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}