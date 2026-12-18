export const NAV_THEME_PROBE_Y = 40;

export type NavSurfaceTheme = "light" | "dark";

/**
 * Thème de la navbar = thème de la section qui se trouve juste SOUS la barre.
 *
 * Pourquoi pas y = 40 : un clic sur une ancre aligne le haut de la section
 * cible à ~64px (scroll-margin-top, sous la navbar). La bande derrière la navbar
 * appartient alors encore à la section PRÉCÉDENTE. Sonder à 40px donnait donc
 * le thème de la section précédente (ex. Tarifs clair derrière la navbar alors
 * qu'on vient d'arriver sur la FAQ sombre → navbar blanche sur fond noir).
 * En sondant juste sous le bas de la navbar (≥ ligne d'arrivée des ancres),
 * la section réellement affichée sous la barre décide du thème.
 */
export function navThemeProbeY(): number {
  if (typeof document === "undefined") return NAV_THEME_PROBE_Y;
  let line = 86;
  const nav = document.querySelector(".nav-wrap .nav");
  if (nav instanceof HTMLElement) {
    line = Math.max(line, nav.getBoundingClientRect().bottom + 8);
  }
  const anchor = document.getElementById("faq") ?? document.getElementById("tarifs");
  if (anchor) {
    const margin = parseFloat(getComputedStyle(anchor).scrollMarginTop);
    if (Number.isFinite(margin)) line = Math.max(line, margin + 2);
  }
  return Math.min(line, Math.max(0, window.innerHeight - 1));
}

export function navThemeAtViewportY(
  y = navThemeProbeY(),
): NavSurfaceTheme {
  if (typeof document === "undefined") return "dark";

  const sections = document.querySelectorAll<HTMLElement>("[data-nav-theme]");
  let theme: NavSurfaceTheme | null = null;
  let first: HTMLElement | null = null;
  let last: HTMLElement | null = null;

  for (const section of sections) {
    if (!first) first = section;
    last = section;
    const r = section.getBoundingClientRect();
    if (r.height === 0) continue;
    if (r.top <= y && r.bottom > y) {
      const t = section.dataset.navTheme;
      if (t === "light" || t === "dark") theme = t;
    }
  }

  if (theme) return theme;

  // Aucune section balisée sous la ligne (haut de page avant le hero, espace
  // entre deux sections…) : on prend la section suivante la plus proche.
  let next: HTMLElement | null = null;
  let nextTop = Infinity;
  for (const section of sections) {
    const r = section.getBoundingClientRect();
    if (r.height === 0) continue;
    if (r.top > y && r.top < nextTop) {
      next = section;
      nextTop = r.top;
    }
  }
  const fallback = next ?? (first && first.getBoundingClientRect().top > y ? first : last);
  const t = fallback?.dataset.navTheme;
  return t === "light" ? "light" : "dark";
}

export function sectionProbeY(): number {
  return navThemeProbeY();
}
