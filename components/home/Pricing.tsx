"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.4l3 3 6-6.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type Period = "month" | "year";

const PLANS = [
  {
    name: "Lite",
    sub: "Pour démarrer sur mobile",
    featured: false,
    monthAmount: "0 €",
    yearAmount: "0 €",
    monthNote: "Gratuit à vie, sans carte bancaire",
    yearNote: "Gratuit à vie, sans carte bancaire",
    ctaClass: "s5-cta-lite",
    ctaLabel: "Commencer gratuitement",
    plan: "lite",
    features: [
      "Toute l'app hors réceptionniste IA",
      "Création illimitée de devis et factures",
      "10 envois par mois depuis l'app",
      "1 chantier actif",
    ],
  },
  {
    name: "Standard",
    sub: "Pour les artisans sur le terrain",
    featured: true,
    reco: "Recommandé",
    monthAmount: "89 €",
    yearAmount: "71,20 €",
    monthNote: "Ou 71,20 € / mois en annuel",
    yearNote: "Facturé 854,40 € / an (−20 %)",
    ctaClass: "s5-cta-std",
    ctaLabel: "Choisir Standard",
    plan: "standard",
    features: [
      "Réceptionniste téléphonique IA (300 min / mois)",
      "Envois illimités de devis et factures",
      "SMS et relances automatiques",
      "Chantiers illimités",
      "Facturation Factur-X & conformité",
    ],
  },
  {
    name: "Pro",
    sub: "Pour les forts volumes d'appels",
    featured: false,
    monthAmount: "149 €",
    yearAmount: "119,20 €",
    monthNote: "Ou 119,20 € / mois en annuel",
    yearNote: "Facturé 1 430,40 € / an (−20 %)",
    ctaClass: "s5-cta-pro",
    ctaLabel: "Choisir Pro",
    plan: "pro",
    features: [
      "Réceptionniste téléphonique IA (1 000 min / mois)",
      "Tout le forfait Standard inclus",
      "Idéal équipe & fort volume d'appels",
      "Support prioritaire",
    ],
  },
] as const;

export function Pricing() {
  const [period, setPeriod] = useState<Period>("month");
  const [swapping, setSwapping] = useState(false);
  const toggleRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const moveThumb = useCallback((activeBtn: HTMLButtonElement) => {
    const thumb = thumbRef.current;
    if (!thumb) return;
    thumb.style.width = `${activeBtn.offsetWidth}px`;
    thumb.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
  }, []);

  const setPeriodValue = useCallback(
    (p: Period) => {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (p !== period && !reduce) setSwapping(true);
      setPeriod(p);
      if (!reduce) {
        window.setTimeout(() => setSwapping(false), 200);
      }
      const btn = btnRefs.current.find(
        (b) => b?.getAttribute("data-period") === p,
      );
      if (btn) moveThumb(btn);
    },
    [moveThumb, period],
  );

  useEffect(() => {
    const active =
      btnRefs.current.find((b) => b?.getAttribute("data-period") === period) ??
      btnRefs.current[0];
    if (active) moveThumb(active);
  }, [period, moveThumb]);

  useEffect(() => {
    const onResize = () => {
      const active =
        btnRefs.current.find(
          (b) => b?.getAttribute("aria-checked") === "true",
        ) ?? btnRefs.current[0];
      if (active) moveThumb(active);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [moveThumb]);

  return (
    <section
      className="s5"
      id="tarifs"
      aria-labelledby="s5-title"
      data-nav-theme="light"
    >
      <div className="s5-head">
        <p className="s5-eyebrow">Tarifs</p>
        <h2 className="s5-title" id="s5-title">
          Choisissez votre offre.
          <span>Évoluez à votre rythme.</span>
        </h2>
        <div
          className="s5-toggle"
          role="radiogroup"
          aria-label="Période de facturation"
          ref={toggleRef}
        >
          <span className="s5-thumb" aria-hidden="true" ref={thumbRef} />
          <button
            type="button"
            role="radio"
            aria-checked={period === "month"}
            data-period="month"
            tabIndex={period === "month" ? 0 : -1}
            ref={(el) => {
              btnRefs.current[0] = el;
            }}
            onClick={() => setPeriodValue("month")}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                setPeriodValue("year");
                btnRefs.current[1]?.focus();
              }
            }}
          >
            Mensuel
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={period === "year"}
            data-period="year"
            tabIndex={period === "year" ? 0 : -1}
            ref={(el) => {
              btnRefs.current[1] = el;
            }}
            onClick={() => setPeriodValue("year")}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                setPeriodValue("month");
                btnRefs.current[0]?.focus();
              }
            }}
          >
            Annuel <span className="s5-badge">−20 %</span>
          </button>
        </div>
      </div>

      <div className="s5-grid">
        {PLANS.map((plan) => {
          const amount =
            period === "month" ? plan.monthAmount : plan.yearAmount;
          const note = period === "month" ? plan.monthNote : plan.yearNote;

          return (
            <article
              key={plan.name}
              className={`s5-card${plan.featured ? " is-featured" : ""}`}
            >
              <div className="s5-top">
                <h3 className="s5-name">{plan.name}</h3>
                {"reco" in plan && plan.reco ? (
                  <span className="s5-reco">{plan.reco}</span>
                ) : null}
              </div>
              <p className="s5-sub">{plan.sub}</p>
              <div className="s5-price">
                <span
                  className={`s5-amount${swapping ? " is-swap" : ""}`}
                >
                  {amount}
                </span>
                <span className="s5-per">/ mois</span>
              </div>
              <p className={`s5-note${swapping ? " is-swap" : ""}`}>{note}</p>
              <Link
                className={`s5-cta ${plan.ctaClass}`}
                href={`/inscription?plan=${plan.plan}&billing=${period === "month" ? "monthly" : "yearly"}`}
              >
                {plan.ctaLabel}
              </Link>
              <ul className="s5-list">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <CheckIcon />
                    {feature}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <p className="s5-foot">
        Sans engagement · Changement de forfait ou annulation à tout moment.
      </p>
    </section>
  );
}