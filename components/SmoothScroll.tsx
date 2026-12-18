"use client";

import { useEffect } from "react";

/**
 * Inertie douce de la molette (rendu « apple.com »).
 *
 * - Ne lisse QUE les crans discrets d'une souris à molette : le trackpad
 *   (deltas fins, décimaux ou horizontaux, rafales d'inertie macOS) reste
 *   entièrement natif, sans double lissage.
 * - Le défilement réel reste celui du navigateur (window.scrollTo à chaque
 *   frame) : `position: sticky`, les écouteurs `scroll`, le clavier, le
 *   glisser de la barre de défilement et le tactile ne changent pas.
 * - Les zones défilantes internes (modales en overflow auto, éléments
 *   [data-lenis-prevent]) gardent leur scroll natif.
 * - Désactivé si `prefers-reduced-motion: reduce`.
 */

const LINE_HEIGHT_PX = 33;
/** Constante de temps du lissage (ms) : plus grand = glisse plus longue. */
const TAU_MS = 110;
/** Écart minimal entre deux événements trackpad successifs (ms). */
const TRACKPAD_BURST_MS = 50;

function normalizeDelta(e: WheelEvent): number {
  if (e.deltaMode === 1) return e.deltaY * LINE_HEIGHT_PX;
  if (e.deltaMode === 2) return e.deltaY * window.innerHeight;
  return e.deltaY;
}

function maxScrollY(): number {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function pageScrollLocked(): boolean {
  const body = getComputedStyle(document.body);
  const html = getComputedStyle(document.documentElement);
  return (
    body.overflow === "hidden" ||
    body.overflowY === "hidden" ||
    html.overflow === "hidden" ||
    html.overflowY === "hidden"
  );
}

/** Vrai si un ancêtre défilant peut encore absorber ce delta. */
function insideScrollable(target: EventTarget | null, delta: number): boolean {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.hasAttribute("data-lenis-prevent")) return true;
    const oy = getComputedStyle(el).overflowY;
    if (
      (oy === "auto" || oy === "scroll") &&
      el.scrollHeight > el.clientHeight + 1
    ) {
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      if ((delta < 0 && !atTop) || (delta > 0 && !atBottom)) return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function SmoothScroll() {
  useEffect(() => {
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    let target = window.scrollY;
    let current = window.scrollY;
    let recent: number[] = [];
    let animating = false;
    let raf = 0;
    let lastTime = 0;
    let lastWheelTime = 0;
    let trackpadUntil = 0;
    let wrote = false;

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      animating = false;
    };

    // Les événements scroll sont asynchrones : on garde les dernières
    // positions écrites pour reconnaître nos propres déplacements.
    const remember = () => {
      wrote = true;
      recent.push(window.scrollY);
      if (recent.length > 6) recent.shift();
    };

    const frame = (now: number) => {
      const dt = Math.min(64, Math.max(1, now - lastTime));
      lastTime = now;
      const max = maxScrollY();
      target = Math.min(max, Math.max(0, target));
      const k = 1 - Math.exp(-dt / TAU_MS);
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.5) {
        current = target;
        window.scrollTo(0, current);
        remember();
        stop();
        return;
      }
      window.scrollTo(0, current);
      remember();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (animating) return;
      animating = true;
      wrote = false;
      recent = [];
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    };

    /** Le trackpad émet des deltas fins / décimaux / horizontaux en rafale. */
    const isTrackpad = (e: WheelEvent, now: number): boolean => {
      const gap = now - lastWheelTime;
      lastWheelTime = now;
      const fine =
        e.deltaMode === 0 &&
        (e.deltaX !== 0 ||
          !Number.isInteger(e.deltaY) ||
          Math.abs(e.deltaY) < 40);
      if (fine) {
        trackpadUntil = now + 300;
        return true;
      }
      // Queue d'inertie du trackpad : gros deltas qui suivent de près.
      if (now < trackpadUntil && gap < TRACKPAD_BURST_MS * 3) {
        trackpadUntil = now + 300;
        return true;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (reduceMq.matches || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      const now = performance.now();
      if (isTrackpad(e, now)) {
        // On rend la main au natif immédiatement.
        if (animating) stop();
        return;
      }
      const delta = normalizeDelta(e);
      if (delta === 0) return;
      if (pageScrollLocked()) return;
      if (insideScrollable(e.target, delta)) return;

      e.preventDefault();
      if (!animating) {
        current = window.scrollY;
        target = current;
      }
      target = Math.min(maxScrollY(), Math.max(0, target + delta));
      start();
    };

    const onScroll = () => {
      if (!animating) return;
      // Avant notre première écriture, les événements scroll viennent encore
      // de l'animation précédente (ancre) : on les ignore.
      if (!wrote) return;
      // Un autre acteur (ancre, clavier, barre de défilement) a bougé la page.
      const y = window.scrollY;
      if (!recent.some((v) => Math.abs(v - y) < 2)) stop();
    };

    const onInterrupt = () => {
      if (animating) stop();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onInterrupt);
    window.addEventListener("touchstart", onInterrupt, { passive: true });
    window.addEventListener("pointerdown", onInterrupt, { passive: true });

    return () => {
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onInterrupt);
      window.removeEventListener("touchstart", onInterrupt);
      window.removeEventListener("pointerdown", onInterrupt);
    };
  }, []);

  return null;
}
