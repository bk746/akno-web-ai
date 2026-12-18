export const ANCHOR_SCROLL_OFFSET = 84;
export const ANCHOR_SCROLL_DURATION_MS = 700;

export const ANCHOR_SECTION_IDS = new Set([
  "fonctionnalites",
  "tarifs",
  "faq",
  "blog",
]);

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

export function smoothScrollToY(
  targetY: number,
  instant = prefersReducedMotion(),
): Promise<void> {
  const y = Math.max(0, targetY);
  if (instant) {
    window.scrollTo(0, y);
    return Promise.resolve();
  }

  const startY = window.scrollY;
  const distance = y - startY;
  const start = performance.now();

  return new Promise((resolve) => {
    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / ANCHOR_SCROLL_DURATION_MS);
      const eased = easeInOutCubic(progress);
      window.scrollTo(0, startY + distance * eased);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(step);
  });
}

export function smoothScrollToElement(
  element: HTMLElement,
  offset = ANCHOR_SCROLL_OFFSET,
): Promise<void> {
  const top =
    window.scrollY + element.getBoundingClientRect().top - offset;
  return smoothScrollToY(top);
}

export function hashFromAnchor(anchor: HTMLAnchorElement): string | null {
  const href = anchor.getAttribute("href");
  if (!href || href === "#") return null;

  if (href.startsWith("#")) {
    return href.slice(1);
  }

  try {
    const url = new URL(href, window.location.href);
    if (!url.hash) return null;
    return url.hash.slice(1);
  } catch {
    return null;
  }
}

export function anchorTargetPath(anchor: HTMLAnchorElement): string | null {
  const href = anchor.getAttribute("href");
  if (!href) return null;
  if (href.startsWith("#")) return window.location.pathname;
  try {
    return new URL(href, window.location.href).pathname;
  } catch {
    return null;
  }
}