"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AuthNavButton } from "@/components/auth/AuthNavButton";
import { CLOSE_MOBILE_MENU_EVENT } from "@/components/SmoothAnchorScroll";
import { navThemeAtViewportY, sectionProbeY } from "@/lib/nav-theme";
import { BrandLogo } from "./BrandLogo";

type NavAnchorLink = {
  kind: "anchor";
  hash: string;
  id: string;
  label: string;
};

type NavRouteLink = {
  kind: "route";
  id: string;
  label: string;
  href: string;
};

const NAV_LINKS: readonly (NavAnchorLink | NavRouteLink)[] = [
  {
    kind: "anchor",
    hash: "fonctionnalites",
    id: "fonctionnalites",
    label: "Fonctionnalités",
  },
  { kind: "anchor", hash: "tarifs", id: "tarifs", label: "Tarifs" },
  { kind: "anchor", hash: "faq", id: "faq", label: "FAQ" },
  { kind: "route", id: "blog", label: "Blog", href: "/blog" },
  { kind: "route", id: "contact", label: "Contact", href: "/contact" },
];

function navHref(hash: string, onHome: boolean): string {
  return onHome ? `#${hash}` : `/#${hash}`;
}

export function Navbar() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [onLight, setOnLight] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuFastClose, setMenuFastClose] = useState(false);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setMenuOpen((open) => !open);
  }, []);

  const updateNav = useCallback(() => {
    if (onHome) {
      setOnLight(navThemeAtViewportY() === "light");
    } else {
      setOnLight(false);
    }

    const probe = sectionProbeY();
    let cur: string | null = null;

    for (const link of NAV_LINKS) {
      if (link.id === "fonctionnalites") {
        const s3 = document.getElementById("fonctionnalites");
        const s4 = document.querySelector(".s4");
        const inS3 =
          s3 instanceof HTMLElement &&
          (() => {
            const r = s3.getBoundingClientRect();
            return r.top <= probe && r.bottom > probe;
          })();
        const inS4 =
          s4 instanceof HTMLElement &&
          (() => {
            const r = s4.getBoundingClientRect();
            return r.top <= probe && r.bottom > probe;
          })();
        if (inS3 || inS4) cur = "fonctionnalites";
        continue;
      }

      const el = document.getElementById(link.id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) cur = link.id;
    }

    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
    if (atBottom && NAV_LINKS.length) {
      const last = NAV_LINKS[NAV_LINKS.length - 1];
      const lastEl = document.getElementById(last.id);
      if (lastEl && lastEl.getBoundingClientRect().top < window.innerHeight) {
        cur = last.id;
      }
    }

    if (!cur && pathname?.startsWith("/blog")) {
      cur = "blog";
    }

    if (!cur && pathname === "/contact") {
      cur = "contact";
    }

    setCurrentId(cur);
  }, [onHome, pathname]);

  useEffect(() => {
    let ticking = false;

    const scheduleUpdate = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        updateNav();
        ticking = false;
      });
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("load", scheduleUpdate);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("load", scheduleUpdate);
    };
  }, [updateNav]);

  useEffect(() => {
    const onCloseMenu = (event: Event) => {
      const fast = Boolean(
        (event as CustomEvent<{ fast?: boolean }>).detail?.fast,
      );
      if (fast) setMenuFastClose(true);
      setMenuOpen(false);
      if (fast) {
        window.setTimeout(() => setMenuFastClose(false), 200);
      }
    };

    window.addEventListener(CLOSE_MOBILE_MENU_EVENT, onCloseMenu);
    return () =>
      window.removeEventListener(CLOSE_MOBILE_MENU_EVENT, onCloseMenu);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, closeMenu]);

  const onDarkPage =
    pathname === "/compte" ||
    pathname === "/connexion" ||
    pathname?.startsWith("/inscription");

  const renderNavLink = (
    link: NavAnchorLink | NavRouteLink,
    className: string | undefined,
    onClick?: () => void,
  ) => {
    if (link.kind === "route") {
      return (
        <Link
          href={link.href}
          className={className}
          aria-current={currentId === link.id ? "page" : undefined}
          onClick={onClick}
        >
          {link.label}
        </Link>
      );
    }

    const href = navHref(link.hash, onHome);

    if (onHome) {
      return (
        <a
          href={href}
          className={className}
          aria-current={currentId === link.id ? "true" : undefined}
          onClick={onClick}
        >
          {link.label}
        </a>
      );
    }

    return (
      <Link
        href={href}
        className={className}
        aria-current={currentId === link.id ? "page" : undefined}
        onClick={onClick}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <>
    <header
      className={`nav-wrap${onLight ? " nav-on-light" : ""}${onDarkPage ? " nav-on-dark-page" : ""}${menuOpen ? " nav-menu-open" : ""}`}
    >
      <nav className="nav" aria-label="Navigation principale">
        <BrandLogo href="/" />

        <div className="nav-pill" role="navigation">
          {NAV_LINKS.map((link) =>
            renderNavLink(
              link,
              currentId === link.id ? "is-current" : undefined,
            ),
          )}
        </div>

        <div className="nav-actions">
          <AuthNavButton />
          <button
            type="button"
            className={`nav-menu-toggle${menuOpen ? " is-open" : ""}`}
            aria-label={menuOpen ? "Fermer le menu" : "Menu"}
            aria-expanded={menuOpen}
            aria-controls="nav-mobile-panel"
            onClick={toggleMenu}
          >
            <span className="nav-menu-icon" aria-hidden="true">
              <span className="nav-menu-line nav-menu-line--1" />
              <span className="nav-menu-line nav-menu-line--2" />
            </span>
          </button>
        </div>
      </nav>

      <div
        id="nav-mobile-panel"
        className={`nav-mobile-panel${menuOpen ? " is-open" : ""}${menuFastClose ? " is-fast-close" : ""}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        onClick={closeMenu}
      >
        <nav
          className="nav-mobile-nav"
          aria-label="Navigation mobile"
          onClick={(event) => event.stopPropagation()}
        >
          <ul className="nav-mobile-list">
            {NAV_LINKS.map((link) => (
              <li key={link.id} className="nav-mobile-item">
                {renderNavLink(
                  link,
                  currentId === link.id
                    ? "nav-mobile-link is-current"
                    : "nav-mobile-link",
                  link.kind === "route" ? () => closeMenu() : undefined,
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
    {/* Réserve la hauteur de la barre, désormais en position: fixed. */}
    <div className="nav-spacer" aria-hidden="true" />
    </>
  );
}