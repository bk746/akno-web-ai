export const ANCHOR_SCROLL_OFFSET = 64;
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

let activeCancel: (() => void) | null = null;

/** Arrête le défilement d'ancre en cours (l'utilisateur reprend la main). */
export function cancelSmoothScroll(): void {
  activeCancel?.();
}

const CANCEL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
  "Spacebar",
]);

export function smoothScrollToY(
  targetY: number,
  instant = prefersReducedMotion(),
): Promise<void> {
  const maxY = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const y = Math.min(Math.max(0, targetY), maxY);

  // Une nouvelle demande remplace l'animation précédente.
  activeCancel?.();

  if (instant) {
    window.scrollTo(0, y);
    return Promise.resolve();
  }

  const startY = window.scrollY;
  const distance = y - startY;
  if (Math.abs(distance) < 1) return Promise.resolve();
  const start = performance.now();

  return new Promise((resolve) => {
    let frame = 0;
    let done = false;

    const cleanup = () => {
      window.removeEventListener("wheel", onUserInput);
      window.removeEventListener("touchstart", onUserInput);
      window.removeEventListener("keydown", onKey);
      if (activeCancel === cancel) activeCancel = null;
    };
    const finish = () => {
      if (done) return;
      done = true;
      cleanup();
      resolve();
    };
    const cancel = () => {
      if (done) return;
      cancelAnimationFrame(frame);
      finish();
    };
    function onUserInput() {
      cancel();
    }
    function onKey(event: KeyboardEvent) {
      if (CANCEL_KEYS.has(event.key)) cancel();
    }

    activeCancel = cancel;
    window.addEventListener("wheel", onUserInput, { passive: true });
    window.addEventListener("touchstart", onUserInput, { passive: true });
    window.addEventListener("keydown", onKey);

    const step = (now: number) => {
      if (done) return;
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / ANCHOR_SCROLL_DURATION_MS);
      const eased = easeInOutCubic(progress);
      window.scrollTo(0, startY + distance * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        finish();
      }
    };
    frame = requestAnimationFrame(step);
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