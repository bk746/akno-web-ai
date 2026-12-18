"use client";

import Link from "next/link";
import type { BotVariant } from "./Orb";
import { Orb } from "./Orb";
import { goToHandScreen, HAND_SCREEN_MAP } from "./handShowcaseNav";

const BOTS: { key: keyof typeof HAND_SCREEN_MAP; label: string; variant: BotVariant }[] =
  [
    { key: "reception", label: "Réceptionniste", variant: "reception" },
    { key: "facturation", label: "Facturation", variant: "facturation" },
    { key: "agenda", label: "Agenda", variant: "agenda" },
    { key: "chantier", label: "Chantier", variant: "chantier" },
  ];

export function BotsRail() {
  return (
    <section
      className="bots-rail"
      aria-label="Les assistants intégrés"
      data-nav-theme="dark"
    >
      <div className="bots-rail-inner">
        <span className="bots-rail-label">Quatre assistants intégrés</span>
        <div className="bots-rail-list">
          {BOTS.map((bot) => (
            <Link
              key={bot.key}
              className="bot-link"
              href={`#${bot.key}`}
              onClick={(e) => {
                if (goToHandScreen(bot.key)) {
                  e.preventDefault();
                  window.history.replaceState(null, "", `#${bot.key}`);
                }
              }}
            >
              <Orb variant={bot.variant} />
              {bot.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}