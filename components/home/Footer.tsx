import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="s8-footer" data-nav-theme="dark">
      <div className="s8-inner">
        <div className="s8-bar">
          <BrandLogo
            className="s8-brand"
            orbClassName="brand-o-orb"
            href="/"
          />
          <nav className="s8-links" aria-label="Pied de page">
            <Link href="#tarifs">Tarifs</Link>
            <Link href="#faq">FAQ</Link>
            <Link href="#blog">Blog</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/confidentialite">Confidentialité</Link>
            <a href="mailto:aknoweb.contact@gmail.com">
              aknoweb.contact@gmail.com
            </a>
          </nav>
          <p className="s8-copy">© 2026 Akno</p>
        </div>
      </div>
    </footer>
  );
}