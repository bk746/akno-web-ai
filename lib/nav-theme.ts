export const NAV_THEME_PROBE_Y = 40;

export type NavSurfaceTheme = "light" | "dark";

export function navThemeAtViewportY(
  y = NAV_THEME_PROBE_Y,
): NavSurfaceTheme {
  if (typeof document === "undefined") return "dark";

  const x = Math.round(window.innerWidth / 2);
  const stack = document.elementsFromPoint(x, y);

  for (const node of stack) {
    if (!(node instanceof HTMLElement)) continue;
    if (node.closest(".nav-wrap")) continue;

    const host = node.closest("[data-nav-theme]") as HTMLElement | null;
    const theme = host?.dataset.navTheme;
    if (theme === "light" || theme === "dark") {
      return theme;
    }
  }

  return "dark";
}

export function sectionProbeY(): number {
  const nav = document.querySelector(".nav-wrap");
  if (nav instanceof HTMLElement) {
    return Math.min(nav.getBoundingClientRect().bottom + 2, window.innerHeight - 1);
  }
  return NAV_THEME_PROBE_Y;
}