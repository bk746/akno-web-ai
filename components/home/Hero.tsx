import { HeroPhones } from "@/components/home/HeroPhones";
import { HeroSocialIcon } from "@/components/home/HeroSocialIcons";
import { SOCIAL_LINKS } from "@/lib/socials";
import Link from "next/link";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title" data-nav-theme="dark">
      <div className="hero-copy">
        <h1 className="hero-h1" id="hero-title">
          Sur le chantier.
          <span className="muted">Akno gère le bureau.</span>
        </h1>

        <p className="hero-desc">
          Plus aucun appel manqué, vos devis partent du chantier en 2 minutes et
          vos factures Factur-X sont relancées toutes seules. Pensé pour les
          artisans du BTP.
        </p>

        <div className="hero-ctas">
          <Link className="btn-primary" href="/inscription">
            Commencer gratuitement
          </Link>
          <a className="btn-secondary" href="#fonctionnalites">
            Découvrir l&apos;app
          </a>
        </div>

        <div className="hero-store">
          <a
            className="appstore-badge"
            href="#app-store"
            aria-label="Télécharger dans l'App Store"
          >
            <svg viewBox="0 0 384 512" aria-hidden="true">
              <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
            </svg>
            <span className="appstore-text">
              <span className="appstore-small">Télécharger dans</span>
              <span className="appstore-big">l&apos;App Store</span>
            </span>
          </a>
          <span className="hero-meta">
            Gratuit pour démarrer · Sans engagement
          </span>
        </div>

        <div className="hero-socials" role="list">
          {SOCIAL_LINKS.map((social) => {
            const isPlaceholder = social.href === "#";
            return (
              <a
                key={social.id}
                role="listitem"
                className="hero-social-link"
                href={social.href}
                aria-label={social.label}
                {...(isPlaceholder
                  ? {}
                  : {
                      target: "_blank",
                      rel: "noopener noreferrer",
                    })}
              >
                <HeroSocialIcon id={social.id} />
              </a>
            );
          })}
        </div>
      </div>

      <HeroPhones />
    </section>
  );
}