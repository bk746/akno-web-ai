"use client";

import { useEffect, useRef, type RefObject } from "react";

const LERP = 0.04;
const SETTLE_EPS = 0.05;

const DEPTH = {
  reception: { shift: 5, rotate: 1.2 },
  chantier: { shift: 2.5, rotate: 0.7 },
} as const;

type PhoneLayer = keyof typeof DEPTH;

type MotionState = {
  tx: number;
  ty: number;
  rx: number;
  ry: number;
  targetTx: number;
  targetTy: number;
  targetRx: number;
  targetRy: number;
};

function createMotion(): MotionState {
  return {
    tx: 0,
    ty: 0,
    rx: 0,
    ry: 0,
    targetTx: 0,
    targetTy: 0,
    targetRx: 0,
    targetRy: 0,
  };
}

function stepMotion(m: MotionState) {
  m.tx += (m.targetTx - m.tx) * LERP;
  m.ty += (m.targetTy - m.ty) * LERP;
  m.rx += (m.targetRx - m.rx) * LERP;
  m.ry += (m.targetRy - m.ry) * LERP;
  return (
    Math.abs(m.targetTx - m.tx) < SETTLE_EPS &&
    Math.abs(m.targetTy - m.ty) < SETTLE_EPS &&
    Math.abs(m.targetRx - m.rx) < SETTLE_EPS &&
    Math.abs(m.targetRy - m.ry) < SETTLE_EPS
  );
}

function parallaxTransform(m: MotionState) {
  return `translate3d(${m.tx.toFixed(2)}px, ${m.ty.toFixed(2)}px, 0) rotateX(${m.rx.toFixed(3)}deg) rotateY(${m.ry.toFixed(3)}deg)`;
}

type HeroPhoneImageProps = {
  layer: PhoneLayer;
  className: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  parallaxRef: RefObject<HTMLDivElement | null>;
};

function HeroPhoneImage({
  layer,
  className,
  src,
  alt,
  width,
  height,
  parallaxRef,
}: HeroPhoneImageProps) {
  return (
    <div className={className}>
      <div className={`hero-phone-float hero-phone-float--${layer}`}>
        <div className="hero-phone-parallax" ref={parallaxRef}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero-phone-img"
            src={src}
            alt={alt}
            width={width}
            height={height}
            decoding="async"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}

export function HeroPhones() {
  const visualRef = useRef<HTMLDivElement>(null);
  const receptionParallaxRef = useRef<HTMLDivElement>(null);
  const chantierParallaxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const pointerInsideRef = useRef(false);
  const receptionMotionRef = useRef(createMotion());
  const chantierMotionRef = useRef(createMotion());

  useEffect(() => {
    const visual = visualRef.current;
    const receptionEl = receptionParallaxRef.current;
    const chantierEl = chantierParallaxRef.current;
    if (!visual || !receptionEl || !chantierEl) return;

    const section = visual.closest(".hero") as HTMLElement | null;
    if (!section) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    if (reduceMotion || !finePointer) return;

    const applyTransform = () => {
      const receptionSettled = stepMotion(receptionMotionRef.current);
      const chantierSettled = stepMotion(chantierMotionRef.current);

      receptionEl.style.transform = parallaxTransform(receptionMotionRef.current);
      chantierEl.style.transform = parallaxTransform(chantierMotionRef.current);

      if (pointerInsideRef.current || !receptionSettled || !chantierSettled) {
        frameRef.current = requestAnimationFrame(applyTransform);
      } else {
        frameRef.current = null;
      }
    };

    const startLoop = () => {
      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(applyTransform);
      }
    };

    const setTargets = (nx: number, ny: number) => {
      const reception = receptionMotionRef.current;
      reception.targetRy = nx * DEPTH.reception.rotate;
      reception.targetRx = -ny * DEPTH.reception.rotate;
      reception.targetTx = nx * DEPTH.reception.shift;
      reception.targetTy = ny * DEPTH.reception.shift;

      const chantier = chantierMotionRef.current;
      chantier.targetRy = nx * DEPTH.chantier.rotate;
      chantier.targetRx = -ny * DEPTH.chantier.rotate;
      chantier.targetTx = nx * DEPTH.chantier.shift;
      chantier.targetTy = ny * DEPTH.chantier.shift;
    };

    const resetTargets = () => {
      const reception = receptionMotionRef.current;
      reception.targetTx = 0;
      reception.targetTy = 0;
      reception.targetRx = 0;
      reception.targetRy = 0;

      const chantier = chantierMotionRef.current;
      chantier.targetTx = 0;
      chantier.targetTy = 0;
      chantier.targetRx = 0;
      chantier.targetRy = 0;
    };

    const onMove = (event: Event) => {
      const e = event as MouseEvent;
      const rect = section.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const nx = Math.max(-1, Math.min(1, (x - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (y - 0.5) * 2));
      setTargets(nx, ny);
      startLoop();
    };

    const onEnter = () => {
      pointerInsideRef.current = true;
      startLoop();
    };

    const onLeave = () => {
      pointerInsideRef.current = false;
      resetTargets();
      startLoop();
    };

    section.addEventListener("mouseenter", onEnter);
    section.addEventListener("mouseleave", onLeave);
    section.addEventListener("mousemove", onMove);

    return () => {
      section.removeEventListener("mouseenter", onEnter);
      section.removeEventListener("mouseleave", onLeave);
      section.removeEventListener("mousemove", onMove);
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      receptionEl.style.transform = "";
      chantierEl.style.transform = "";
    };
  }, []);

  return (
    <div className="hero-visual" ref={visualRef}>
      <p className="hero-phones-sr">
        Deux iPhones présentant l&apos;écran Réception et la fiche Chantier de
        l&apos;application Akno.
      </p>
      <div className="hero-phones-stage">
        <HeroPhoneImage
          layer="chantier"
          className="hero-phone hero-phone--chantier"
          src="/hero-phone-chantier.png"
          alt=""
          width={380}
          height={520}
          parallaxRef={chantierParallaxRef}
        />
        <HeroPhoneImage
          layer="reception"
          className="hero-phone hero-phone--reception"
          src="/hero-phone-reception.png"
          alt="Écrans Réception et Chantier de l'application Akno sur iPhone"
          width={400}
          height={540}
          parallaxRef={receptionParallaxRef}
        />
      </div>
    </div>
  );
}