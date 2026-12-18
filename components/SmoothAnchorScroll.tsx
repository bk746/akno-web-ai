"use client";

import {
  anchorTargetPath,
  ANCHOR_SECTION_IDS,
  hashFromAnchor,
  smoothScrollToElement,
} from "@/lib/smooth-anchor-scroll";
import { useEffect } from "react";

export const CLOSE_MOBILE_MENU_EVENT = "akno:close-mobile-menu";

export function SmoothAnchorScroll() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;

      const hash = hashFromAnchor(anchor);
      if (!hash || !ANCHOR_SECTION_IDS.has(hash)) return;

      const targetPath = anchorTargetPath(anchor);
      if (targetPath !== window.location.pathname) return;

      const target = document.getElementById(hash);
      if (!target) return;

      event.preventDefault();

      const menuOpen = Boolean(
        document.querySelector(".nav-wrap.nav-menu-open"),
      );
      const scrollDelay = menuOpen ? 100 : 0;

      if (menuOpen) {
        window.dispatchEvent(
          new CustomEvent(CLOSE_MOBILE_MENU_EVENT, { detail: { fast: true } }),
        );
      }

      const runScroll = () => {
        // Le hash est posé tout de suite : il reste juste même si
        // l'utilisateur reprend la main (molette / tactile) en route.
        const nextUrl = `${window.location.pathname}${window.location.search}#${hash}`;
        window.history.replaceState(window.history.state, "", nextUrl);
        void smoothScrollToElement(target);
      };

      if (scrollDelay > 0) {
        window.setTimeout(runScroll, scrollDelay);
      } else {
        runScroll();
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}