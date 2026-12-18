import { SiteChrome } from "@/components/layout/SiteChrome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions légales — Akno",
  description: "Mentions légales du site Akno, application pour artisans du BTP.",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: true, follow: true },
};

export default function MentionsLegalesPage() {
  return (
    <SiteChrome>
      <main className="legal-page">
        <div className="legal-wrap legal-prose">
          <p className="legal-eyebrow">Informations légales</p>
          <h1 className="legal-h1">Mentions légales</h1>
          <p className="legal-updated">Dernière mise à jour : décembre 2026</p>

          <h2>Éditeur du site</h2>
          <p>
            Le site <strong>akno.fr</strong> est édité par{" "}
            <strong>Keryan Bouzerda</strong>, exerçant sous le nom commercial{" "}
            <strong>AKNO</strong> en qualité d&apos;entrepreneur individuel.
          </p>
          <ul>
            <li>
              <strong>SIRET</strong> : 101 354 413 00011
            </li>
            <li>
              <strong>SIREN</strong> : 101 354 413
            </li>
            <li>
              <strong>Code APE</strong> : 62.01Z — Programmation informatique
            </li>
            <li>
              <strong>TVA</strong> : TVA non applicable, art. 293 B du CGI
              (franchise en base de TVA)
            </li>
          </ul>
          <p>
            <strong>Adresse</strong> : 17 allée Paul Gauguin, Annecy, France
          </p>
          <p>
            <strong>E-mail</strong> :{" "}
            <a href="mailto:aknoweb.contact@gmail.com">aknoweb.contact@gmail.com</a>
          </p>
          <p>
            <strong>Téléphone</strong> :{" "}
            <a href="tel:+33781990761">07 81 99 07 61</a>
          </p>
          <p>
            <strong>Directeur de la publication</strong> : Keryan Bouzerda
          </p>

          <h2>Hébergement</h2>
          <p>
            Le site est hébergé par{" "}
            <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133, Covina, CA
            91723, États-Unis (
            <a
              href="https://vercel.com"
              rel="noopener noreferrer"
              target="_blank"
            >
              vercel.com
            </a>
            ).
          </p>

          <h2>Propriété intellectuelle</h2>
          <p>
            L&apos;ensemble du contenu de ce site (textes, visuels, logo, mise
            en page, code source) est protégé par le droit d&apos;auteur. Toute
            reproduction, représentation ou diffusion, totale ou partielle, sans
            autorisation écrite préalable de l&apos;éditeur est interdite.
          </p>

          <h2>Données personnelles</h2>
          <p>
            Pour le traitement de vos données et l&apos;exercice de vos droits,
            consultez notre{" "}
            <a href="/confidentialite">politique de confidentialité</a>.
          </p>

          <h2>Crédits</h2>
          <p>
            Captures et visuels de l&apos;application Akno © Akno. Icônes et
            éléments graphiques utilisés conformément à leurs licences
            respectives.
          </p>
        </div>
      </main>
    </SiteChrome>
  );
}