"use client";

import { useCallback, useEffect, useRef } from "react";
import { registerHandScroll } from "./handShowcaseNav";
import { smoothScrollToY } from "@/lib/smooth-anchor-scroll";

const HAND_SCREENS = [
  {
    src: "/screens/reception.png",
    label: "Réception",
    alt: "Écran Réception de l'application Akno",
  },
  {
    src: "/screens/agenda.png",
    label: "Agenda",
    alt: "Écran Agenda de l'application Akno",
  },
  {
    src: "/screens/chantier.png",
    label: "Chantier",
    alt: "Écran Chantier de l'application Akno",
  },
  {
    src: "/screens/facturation.png",
    label: "Facturation",
    alt: "Écran Facturation de l'application Akno",
  },
  {
    src: "/screens/clients.png",
    label: "Clients",
    alt: "Écran Clients de l'application Akno",
  },
] as const;

const SCREEN_COUNT = HAND_SCREENS.length;
const TRANSITION_STEPS = SCREEN_COUNT - 1;

/** Captures de la grille parallaxe (fond), distinctes des écrans dans l’iPhone. */
const GRID_BACKGROUNDS = [
  "/IMG_1704.PNG",
  "/IMG_1705.PNG",
  "/IMG_1706.PNG",
  "/IMG_1707.PNG",
  "/IMG_1708.PNG",
] as const;

const GRID_COLS: { dir: "up" | "down"; images: string[] }[] = [
  {
    dir: "up",
    images: [
      GRID_BACKGROUNDS[4],
      GRID_BACKGROUNDS[0],
      GRID_BACKGROUNDS[1],
      GRID_BACKGROUNDS[2],
      GRID_BACKGROUNDS[3],
      GRID_BACKGROUNDS[0],
    ],
  },
  {
    dir: "down",
    images: [
      GRID_BACKGROUNDS[3],
      GRID_BACKGROUNDS[1],
      GRID_BACKGROUNDS[4],
      GRID_BACKGROUNDS[2],
      GRID_BACKGROUNDS[0],
      GRID_BACKGROUNDS[1],
    ],
  },
  {
    dir: "up",
    images: [
      GRID_BACKGROUNDS[1],
      GRID_BACKGROUNDS[2],
      GRID_BACKGROUNDS[3],
      GRID_BACKGROUNDS[0],
      GRID_BACKGROUNDS[4],
      GRID_BACKGROUNDS[2],
    ],
  },
  {
    dir: "down",
    images: [
      GRID_BACKGROUNDS[2],
      GRID_BACKGROUNDS[0],
      GRID_BACKGROUNDS[3],
      GRID_BACKGROUNDS[4],
      GRID_BACKGROUNDS[1],
      GRID_BACKGROUNDS[3],
    ],
  },
];

function activeScreenIndex(progress: number) {
  if (progress >= 0.999) return SCREEN_COUNT - 1;
  return Math.min(
    SCREEN_COUNT - 1,
    Math.round(progress * TRANSITION_STEPS),
  );
}

type HandShowcaseProps = {
  screenVideoSrc?: string;
};

export function HandShowcase({ screenVideoSrc }: HandShowcaseProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastActiveRef = useRef(0);

  // Toujours recalculé depuis la position réelle de la section (aucune valeur
  // mémorisée) : avant/au début de la section => 0, après la fin => 1.
  const progress = useCallback(() => {
    const scroll = scrollRef.current;
    if (!scroll) return 0;
    const r = scroll.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    if (total <= 0) return 0;
    if (r.top >= 0) return 0;
    if (r.bottom <= window.innerHeight) return 1;
    return Math.min(1, Math.max(0, -r.top / total));
  }, []);

  const scrollToIndex = useCallback((index: number) => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = scroll.getBoundingClientRect();
    const top = window.scrollY + r.top;
    const total = r.height - window.innerHeight;
    const clamped = Math.min(TRANSITION_STEPS, Math.max(0, index));
    const target = top + total * (clamped / TRANSITION_STEPS);
    // Même animation que les ancres de la navbar (interruptible à la molette).
    void smoothScrollToY(target, reduce);
  }, []);

  const applyActiveScreen = useCallback((activeIdx: number) => {
    for (let i = 0; i < SCREEN_COUNT; i++) {
      const layer = layerRefs.current[i];
      if (!layer) continue;
      const on = i === activeIdx;
      // Un seul écran visible : l'actif est à opacity 1, tous les autres à 0.
      // Chaque calque a un fond noir opaque, donc pendant le fondu croisé on
      // ne voit jamais deux écrans se superposer, même en inversant vite.
      layer.style.opacity = on ? "1" : "0";
      layer.style.zIndex = on ? "2" : "1";
      layer.setAttribute("aria-hidden", on ? "false" : "true");
    }
  }, []);

  const render = useCallback(() => {
    const p = progress();
    const vh = window.innerHeight;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduce) {
      colRefs.current.forEach((col, i) => {
        if (!col) return;
        const up = col.getAttribute("data-dir") === "up";
        const amp = vh * (0.22 + (i % 2) * 0.06);
        const y = up ? -p * amp : -(1 - p) * amp;
        col.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      });
    }

    const activeIdx = activeScreenIndex(p);
    applyActiveScreen(activeIdx);

    if (activeIdx !== lastActiveRef.current) {
      lastActiveRef.current = activeIdx;
      const screens = scrollRef.current?.querySelector(".s3-screens");
      if (screens) {
        screens.setAttribute("data-active-label", HAND_SCREENS[activeIdx].label);
        screens.setAttribute(
          "aria-label",
          `Aperçu application : ${HAND_SCREENS[activeIdx].label}`,
        );
      }
    }
  }, [applyActiveScreen, progress]);

  // Mise à jour synchrone dans l'événement scroll (léger : styles uniquement),
  // pour que l'écran affiché corresponde toujours à la position réelle,
  // même lors de défilements très rapides.
  const onScroll = useCallback(() => {
    render();
  }, [render]);

  useEffect(() => {
    HAND_SCREENS.forEach((screen) => {
      const img = new Image();
      img.src = screen.src;
    });
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pageshow", onScroll);
    const frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pageshow", onScroll);
    };
  }, [onScroll, render]);

  useEffect(() => {
    return registerHandScroll(scrollToIndex);
  }, [scrollToIndex]);

  return (
    <section
      className="s3"
      id="fonctionnalites"
      aria-labelledby="s3-title"
      data-nav-theme="dark"
    >
      <div className="s3-intro">
        <h2 className="s3-title" id="s3-title">
          Toute votre entreprise.
          <span>Dans une seule main.</span>
        </h2>
        <p className="s3-sub">
          Appels, devis, factures, agenda et chantiers réunis dans la même app.
        </p>
      </div>

      <div className="s3-scroll" ref={scrollRef}>
        <div className="s3-stage">
          <div className="s3-grid" aria-hidden="true">
            {GRID_COLS.map((col, colIndex) => (
              <div
                key={colIndex}
                className="s3-col"
                data-dir={col.dir}
                ref={(el) => {
                  colRefs.current[colIndex] = el;
                }}
              >
                {col.images.map((src, i) => (
                  <div key={`${colIndex}-${i}`} className="s3-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" loading="lazy" decoding="async" />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="s3-vignette" aria-hidden="true" />
          <div className="s3-hand">
            <div
              className="s3-screens s3-screen"
              data-active-label={HAND_SCREENS[0].label}
              aria-label={`Aperçu application : ${HAND_SCREENS[0].label}`}
            >
              {screenVideoSrc ? (
                <video
                  className="s3-screen-video"
                  src={screenVideoSrc}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label={HAND_SCREENS[0].alt}
                />
              ) : (
                <div className="s3-screens-stack">
                  {HAND_SCREENS.map((screen, i) => (
                    <div
                      key={screen.src}
                      className="s3-screen-layer"
                      ref={(el) => {
                        layerRefs.current[i] = el;
                      }}
                      style={{
                        opacity: i === 0 ? 1 : 0,
                        zIndex: i === 0 ? 2 : 1,
                      }}
                      aria-hidden={i !== 0}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="s3-screen-shot"
                        src={screen.src}
                        alt={screen.alt}
                        width={1179}
                        height={2556}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="s3-hand-img"
              src="/s3/assets/hand-iphone.png"
              alt="Une main tenant un iPhone avec l'application Akno"
            />
          </div>
        </div>
      </div>
    </section>
  );
}