import { SiteChrome } from "@/components/layout/SiteChrome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de confidentialité — Akno",
  description:
    "Comment Akno collecte, utilise et protège vos données (RGPD).",
  alternates: { canonical: "/confidentialite" },
  robots: { index: true, follow: true },
};

export default function ConfidentialitePage() {
  return (
    <SiteChrome>
      <main className="legal-page">
        <div className="legal-wrap legal-prose">
          <p className="legal-eyebrow">Données personnelles</p>
          <h1 className="legal-h1">Politique de confidentialité</h1>
          <p className="legal-updated">Dernière mise à jour : décembre 2026</p>

          <p>
            Akno s&apos;engage à protéger les données des artisans et de leurs
            clients. Cette politique décrit quelles informations nous
            traitons, pour quelles finalités et quels sont vos droits au sens du
            RGPD.
          </p>

          <h2>Responsable du traitement</h2>
          <p>
            <strong>Keryan Bouzerda</strong> — <strong>AKNO</strong> —{" "}
            <a href="mailto:aknoweb.contact@gmail.com">aknoweb.contact@gmail.com</a>.
          </p>

          <h2>Données que nous collectons</h2>
          <p>Nous traitons notamment :</p>
          <ul>
            <li>
              <strong>Données de compte et d&apos;abonnement</strong> : e-mail,
              prénom, nom d&apos;entreprise, statut d&apos;abonnement.
            </li>
            <li>
              <strong>Messages envoyés par e-mail</strong> adressés à Akno via
              les canaux de contact du site ou de l&apos;application.
            </li>
          </ul>

          <h2>Sous-traitants</h2>
          <p>
            Certaines données sont traitées par des prestataires agissant pour
            notre compte :
          </p>
          <ul>
            <li>
              <strong>Vercel Inc.</strong> — hébergement du site et des
              fonctions serveur ;
            </li>
            <li>
              <strong>Supabase</strong> — base de données et authentification
              (région UE) ;
            </li>
            <li>
              <strong>Stripe</strong> — paiement sécurisé et gestion des
              abonnements ;
            </li>
            <li>
              <strong>xAI</strong>, <strong>Twilio</strong>,{" "}
              <strong>Resend</strong> — fonctionnalités de l&apos;application
              Akno (réceptionniste vocale IA, téléphonie/SMS, envoi
              d&apos;e-mails).
            </li>
          </ul>

          <h2>Durée de conservation</h2>
          <p>
            Les données sont conservées pendant la durée de la relation
            commerciale, puis <strong>3 ans</strong> à compter du dernier
            contact. Les pièces comptables et factures sont conservées{" "}
            <strong>10 ans</strong>, conformément aux obligations légales.
          </p>

          <h2>Vos droits (RGPD)</h2>
          <p>
            Vous disposez des droits d&apos;accès, de rectification, de
            suppression et d&apos;opposition. Pour les exercer, écrivez à{" "}
            <a href="mailto:aknoweb.contact@gmail.com">aknoweb.contact@gmail.com</a>
            . Vous pouvez également introduire une réclamation auprès de la{" "}
            <a
              href="https://www.cnil.fr"
              rel="noopener noreferrer"
              target="_blank"
            >
              CNIL
            </a>{" "}
            (cnil.fr).
          </p>

          <h2>Cookies</h2>
          <p>
            Le site utilise des cookies strictement techniques (authentification
            Supabase et sécurité d&apos;hébergement). Nous ne déployons aucun
            cookie publicitaire ni traceur tiers non essentiel.
          </p>

          <h2>Sécurité</h2>
          <p>
            Chiffrement des flux, cloisonnement des environnements, contrôle des
            accès et sauvegardes régulières. Aucune revente de vos données
            clients à des tiers.
          </p>
        </div>
      </main>
    </SiteChrome>
  );
}