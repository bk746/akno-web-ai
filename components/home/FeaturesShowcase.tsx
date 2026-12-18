"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { FeatureDetailsModal } from "./FeatureDetailsModal";
import { FEATURE_CHAPTERS, STICKY_SCREEN_SRCS } from "./featuresData";
import { Orb } from "./Orb";
import { ReceptionVoicePlayer } from "./ReceptionVoicePlayer";

const PHONE_FADE_MS = 300;

type PhoneFade = { from: number; to: number; on: boolean };

type Phone3DStackProps = {
  screens: { src: string; alt: string }[];
  phoneBase: number;
  phoneFade: PhoneFade | null;
  id?: string;
  single?: boolean;
};

function phoneLayerClass(
  k: number,
  phoneBase: number,
  phoneFade: PhoneFade | null,
  single: boolean,
): string {
  if (single) {
    return k === 0 ? "is-visible" : "";
  }
  if (phoneFade) {
    if (k === phoneFade.from) return "is-under";
    if (k === phoneFade.to) {
      return `is-fade-over${phoneFade.on ? " is-on" : ""}`;
    }
    return "";
  }
  if (k === phoneBase) return "is-visible";
  return "";
}

function Phone3DStack({
  screens,
  phoneBase,
  phoneFade,
  id,
  single = false,
}: Phone3DStackProps) {
  return (
    <div className={`s4-phone-stage${single ? " s4-phone-stage--single" : ""}`} id={id}>
      {screens.map((screen, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={screen.src}
          className={`s4-phone-3d ${phoneLayerClass(k, phoneBase, phoneFade, single)}`.trim()}
          src={screen.src}
          alt={screen.alt}
          width={1167}
          height={2727}
          loading="eager"
          decoding="async"
          draggable={false}
          aria-hidden={single ? false : k !== (phoneFade?.to ?? phoneBase)}
        />
      ))}
    </div>
  );
}

export function FeaturesShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const phoneFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [phoneBase, setPhoneBase] = useState(0);
  const [phoneFade, setPhoneFade] = useState<PhoneFade | null>(null);
  const [headRevealed, setHeadRevealed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalModuleIndex, setModalModuleIndex] = useState(0);
  const ticking = useRef(false);
  const lastActiveRef = useRef(0);

  const openModuleDetails = useCallback((chapterIndex: number) => {
    setModalModuleIndex(chapterIndex);
    setModalOpen(true);
  }, []);

  const closeModuleDetails = useCallback(() => {
    setModalOpen(false);
  }, []);

  const beginPhoneCrossfade = useCallback((next: number, prev: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (phoneFadeTimerRef.current) {
      clearTimeout(phoneFadeTimerRef.current);
      phoneFadeTimerRef.current = null;
    }

    if (reduce || next === prev) {
      setPhoneFade(null);
      setPhoneBase(next);
      return;
    }

    setPhoneFade({ from: prev, to: next, on: false });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhoneFade((f) => (f && f.to === next ? { ...f, on: true } : f));
      });
    });

    phoneFadeTimerRef.current = setTimeout(() => {
      setPhoneBase(next);
      setPhoneFade(null);
      phoneFadeTimerRef.current = null;
    }, PHONE_FADE_MS);
  }, []);

  const render = useCallback(() => {
    ticking.current = false;
    const chapters = chapterRefs.current.filter(Boolean) as HTMLElement[];
    if (!chapters.length) return;

    const mid = window.innerHeight * 0.5;
    let best = 0;
    let bestD = Infinity;

    chapters.forEach((c, k) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    });

    if (best !== lastActiveRef.current) {
      beginPhoneCrossfade(best, lastActiveRef.current);
      lastActiveRef.current = best;
      setActiveIndex(best);
    }
  }, [beginPhoneCrossfade]);

  const onScroll = useCallback(() => {
    if (!ticking.current) {
      ticking.current = true;
      requestAnimationFrame(render);
    }
  }, [render]);

  useEffect(() => {
    STICKY_SCREEN_SRCS.forEach((screen) => {
      const img = new Image();
      img.src = screen.src;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (phoneFadeTimerRef.current) {
        clearTimeout(phoneFadeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [onScroll, render]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const els = section.querySelectorAll(".s4-reveal");

    if (reduce || !("IntersectionObserver" in window)) {
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            setHeadRevealed(true);
            io.disconnect();
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section
      className="s4"
      aria-labelledby="s4-title"
      data-nav-theme="light"
      ref={sectionRef}
    >
      <div className={`s4-head s4-reveal${headRevealed ? " is-in" : ""}`}>
        <p className="s4-eyebrow">L&apos;application</p>
        <h2 className="s4-title" id="s4-title">
          Chaque étape du chantier.
          <span>Dans un seul endroit.</span>
        </h2>
      </div>

      <div className="s4-show">
        <div className="s4-sticky-col">
          <div className="s4-sticky">
            <Phone3DStack
              id="s4-screens"
              screens={STICKY_SCREEN_SRCS}
              phoneBase={phoneBase}
              phoneFade={phoneFade}
            />
          </div>
        </div>

        <div className="s4-chapters">
          {FEATURE_CHAPTERS.map((chapter, k) => (
            <article
              key={chapter.id}
              className={`s4-chapter${k === activeIndex ? " is-active" : ""}`}
              id={chapter.id}
              ref={(el) => {
                chapterRefs.current[k] = el;
              }}
              data-i={chapter.index}
            >
              <div className="s4-m-phone">
                <Phone3DStack
                  single
                  screens={[
                    { src: chapter.screenSrc, alt: chapter.screenAlt },
                  ]}
                  phoneBase={0}
                  phoneFade={null}
                />
              </div>
              <div className="s4-kicker">
                <Orb variant={chapter.variant} />
                <span className="s4-kicker-label">{chapter.kicker}</span>
              </div>
              <h3 className="s4-h3">{chapter.title}</h3>
              <p className="s4-lead">
                <span className="s4-lead-strong">
                  {chapter.descriptionLead}
                </span>{" "}
                <span className="s4-lead-rest">{chapter.descriptionBody}</span>
              </p>
              <ul className="s4-highlights">
                {chapter.highlights.map((item) => (
                  <li key={item.title} className="s4-highlight-item">
                    <p className="s4-highlight-t">{item.title}</p>
                    <p className="s4-highlight-d">{item.description}</p>
                  </li>
                ))}
              </ul>
              <div className="s4-chapter-actions">
                {chapter.id === "s4-reception" ? (
                  <ReceptionVoicePlayer />
                ) : null}
                <button
                  type="button"
                  className="s4-more-btn"
                  onClick={() => openModuleDetails(k)}
                >
                  <span className="s4-more-btn-label">
                    Tout voir sur {chapter.kicker}
                  </span>
                  <span className="s4-more-btn-icon" aria-hidden>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 10 10"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M5 1.25v7.5M1.25 5h7.5"
                        stroke="currentColor"
                        strokeWidth="1.35"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <FeatureDetailsModal
        open={modalOpen}
        moduleIndex={modalModuleIndex}
        onClose={closeModuleDetails}
        onModuleChange={setModalModuleIndex}
      />
    </section>
  );
}