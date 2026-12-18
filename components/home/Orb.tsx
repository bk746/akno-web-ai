"use client";

import { useEffect, useState } from "react";

export type BotVariant = "reception" | "facturation" | "agenda" | "chantier";

const BOT_CLASS: Record<BotVariant, string> = {
  reception: "bot-reception",
  facturation: "bot-facturation",
  agenda: "bot-agenda",
  chantier: "bot-chantier",
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

const LOOK_TRANSITION = "transform 0.28s cubic-bezier(0.22, 1.35, 0.36, 1)";
const BLINK_CLOSE_TRANSITION = "transform 0.06s ease-in";
const BLINK_OPEN_TRANSITION = "transform 0.18s cubic-bezier(0.22, 1.4, 0.36, 1)";

function OrbEyes() {
  const [blink, setBlink] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let alive = true;
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => {
      timeouts.push(
        setTimeout(() => {
          if (alive) fn();
        }, ms),
      );
    };

    const doBlink = () => {
      setBlink(true);
      at(120, () => setBlink(false));
      if (Math.random() < 0.22) {
        at(260, () => setBlink(true));
        at(380, () => setBlink(false));
      }
      at(rnd(3000, 6000), doBlink);
    };

    const amp = 9;
    const doLook = () => {
      const r = Math.random();
      const target =
        r < 0.3
          ? { x: -amp, y: rnd(-2, 2) }
          : r < 0.6
            ? { x: amp, y: rnd(-2, 2) }
            : r < 0.75
              ? { x: rnd(-3, 3), y: -amp * 0.7 }
              : r < 0.85
                ? { x: rnd(-3, 3), y: amp * 0.5 }
                : { x: rnd(-3, 3), y: rnd(-2, 2) };

      setLook(target);
      if (Math.random() < 0.4) {
        at(rnd(180, 320), () =>
          setLook({
            x: target.x + rnd(-2.5, 2.5),
            y: target.y + rnd(-1.5, 1.5),
          }),
        );
      }
      at(rnd(700, 1600), () => setLook({ x: 0, y: 0 }));
      at(rnd(2200, 5000), doLook);
    };

    at(rnd(800, 3000), doBlink);
    at(rnd(1200, 3500), doLook);

    return () => {
      alive = false;
      timeouts.forEach(clearTimeout);
    };
  }, []);

  return (
    <g
      style={{
        transform: `translate(${look.x}px, ${look.y}px)`,
        transition: LOOK_TRANSITION,
      }}
    >
      <g
        style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          transform: `scaleY(${blink ? 0.1 : 1})`,
          transition: blink ? BLINK_CLOSE_TRANSITION : BLINK_OPEN_TRANSITION,
        }}
      >
        <ellipse cx="109" cy="117" rx="14.5" ry="31" fill="#000" />
        <ellipse cx="165" cy="117" rx="14.5" ry="31" fill="#000" />
      </g>
    </g>
  );
}

type OrbProps = {
  variant: BotVariant;
  className?: string;
};

export function Orb({ variant, className }: OrbProps) {
  const classes = ["orb", BOT_CLASS[variant], className].filter(Boolean).join(" ");

  return (
    <span className={classes} aria-hidden="true">
      <span className="orb-in">
        <span className="orb-rot">
          <i />
          <i />
          <i />
          <i />
        </span>
      </span>
      <span className="orb-sh" />
      <svg className="orb-ey" viewBox="0 0 267 267">
        <OrbEyes />
      </svg>
    </span>
  );
}