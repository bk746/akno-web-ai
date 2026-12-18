"use client";

import { useCallback, useEffect, useState } from "react";

const FAQ_ITEMS = [
  {
    id: "s6-q1",
    panelId: "s6-a1",
    question: "Comment fonctionne la réceptionniste avec mon numéro ?",
    answer:
      "Vous gardez votre numéro pro. Activez le renvoi d'appel quand vous êtes occupé : Akno décroche, qualifie le besoin et vous envoie le résumé.",
    defaultOpen: true,
  },
  {
    id: "s6-q2",
    panelId: "s6-a2",
    question: "Mes devis et factures sont-ils conformes BTP ?",
    answer:
      "Oui. Factur-X, TVA multi-taux (10 % et 20 %), décennale, pénalités et mentions obligatoires sont déjà intégrés.",
  },
  {
    id: "s6-q3",
    panelId: "s6-a3",
    question: "L'offre Lite est-elle vraiment gratuite ?",
    answer:
      "Oui, 0 €/mois sans carte bancaire : toute l'app hors réceptionniste IA, devis et factures illimités, 10 envois par mois et 1 chantier actif.",
  },
  {
    id: "s6-q4",
    panelId: "s6-a4",
    question: "Que se passe-t-il si je dépasse mes minutes d'appels ?",
    answer:
      "Vous êtes prévenu avant la limite (300 min en Standard, 1 000 min en Pro). Vous changez de forfait en un clic, sans frais cachés.",
  },
  {
    id: "s6-q5",
    panelId: "s6-a5",
    question: "Y a-t-il un engagement ?",
    answer:
      "Aucun. Vous passez d'une offre à l'autre ou arrêtez quand vous voulez, sans frais ni préavis.",
  },
  {
    id: "s6-q6",
    panelId: "s6-a6",
    question: "Mes données clients restent-elles privées ?",
    answer:
      "Oui. Vos appels, devis, factures et chantiers sont chiffrés et strictement privés, jamais revendus.",
  },
] as const;

function ChevronIcon() {
  return (
    <svg
      className="s6-ico"
      viewBox="0 0 18 18"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 6.75 9 11.25l4.5-4.5" />
    </svg>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState(
    FAQ_ITEMS.findIndex((item) => "defaultOpen" in item && item.defaultOpen),
  );

  const toggle = useCallback((index: number) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  }, []);

  useEffect(() => {
    if (openIndex < 0) return;
    const panel = document.getElementById(FAQ_ITEMS[openIndex].panelId);
    panel?.removeAttribute("inert");
    FAQ_ITEMS.forEach((item, i) => {
      if (i === openIndex) return;
      document.getElementById(item.panelId)?.setAttribute("inert", "");
    });
  }, [openIndex]);

  return (
    <section
      className="s6"
      id="faq"
      aria-labelledby="s6-title"
      data-nav-theme="dark"
    >
      <div className="s6-inner">
        <div className="s6-head">
          <p className="s6-eyebrow">FAQ</p>
          <h2 className="s6-title" id="s6-title">
            Questions fréquentes.
          </h2>
        </div>
        <div className="s6-list">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.id}
                className={`s6-item${isOpen ? " is-open" : ""}`}
              >
                <h3 className="s6-q">
                  <button
                    className="s6-btn s6-q-btn"
                    type="button"
                    id={item.id}
                    aria-expanded={isOpen}
                    aria-controls={item.panelId}
                    onClick={() => toggle(index)}
                  >
                    <span>{item.question}</span>
                    <ChevronIcon />
                  </button>
                </h3>
                <div
                  className="s6-panel"
                  id={item.panelId}
                  role="region"
                  aria-labelledby={item.id}
                >
                  <div className="s6-panel-in">
                    <p className="s6-a s6-a-inner">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}