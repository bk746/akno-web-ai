"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AuthNavButton } from "@/components/auth/AuthNavButton";
import { CLOSE_MOBILE_MENU_EVENT } from "@/components/SmoothAnchorScroll";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { href: "/#fonctionnalites", id: "fonctionnalites", label: "Fonctionnalités" },
  { href: "/#tarifs", id: "tarifs", label: "Tarifs" },
  { href: "/#faq", id: "faq", label: "FAQ" },
  { href: "/blog", id: "blog", label: "Blog" },
] as const;

export function Navbar() {
  const pathname = usePathname();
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
    const nav = document.querySelector(".nav-wrap");
    const s4 = document.getElementById("fonctionnalites");
    const faq = document.getElementById("faq");

    if (nav && s4) {
      const nb = nav.getBoundingClientRect().bottom;
      const darkStart = faq ? faq.getBoundingClientRect().top : Infinity;
      const light =
        s4.getBoundingClientRect().top <= nb - 20 && darkStart > nb - 20;
      setOnLight(light);
    }

    const probe =
      (nav ? nav.getBoundingClientRect().bottom : 64) + 80;
    let cur: string | null = null;

    for (const link of NAV_LINKS) {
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

    setCurrentId(cur);
  }, [pathname]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => updateNav());
    window.addEventListener("scroll", updateNav, { passive: true });
    window.addEventListener("resize", updateNav);
    window.addEventListener("load", updateNav);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateNav);
      window.removeEventListener("resize", updateNav);
      window.removeEventListener("load", updateNav);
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

  return (
    <header
      className={`nav-wrap${onLight ? " nav-on-light" : ""}${onDarkPage ? " nav-on-dark-page" : ""}${menuOpen ? " nav-menu-open" : ""}`}
    >
      <nav className="nav" aria-label="Navigation principale">
        <BrandLogo href="/" />

        <div className="nav-pill" role="navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              className={currentId === link.id ? "is-current" : undefined}
              aria-current={currentId === link.id ? "true" : undefined}
            >
              {link.label}
            </Link>
          ))}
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
                <Link
                  href={link.href}
                  className={
                    currentId === link.id
                      ? "nav-mobile-link is-current"
                      : "nav-mobile-link"
                  }
                  aria-current={currentId === link.id ? "page" : undefined}
                  onClick={() => {
                    if (link.href === "/blog") closeMenu();
                  }}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}