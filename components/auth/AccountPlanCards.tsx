"use client";

import {
  redirectToStripeCheckout,
  redirectToStripePortal,
} from "@/components/auth/stripe-client";
import { PAID_PLAN_CARDS } from "@/lib/paid-plans";
import type { BillingInterval, PlanId } from "@/lib/types/database";
import { useCallback, useEffect, useRef, useState } from "react";

type Period = "month" | "year";

type AccountPlanCardsProps = {
  currentPlan: PlanId;
  canUseStripePortal?: boolean;
};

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

export function AccountPlanCards({
  currentPlan,
  canUseStripePortal = false,
}: AccountPlanCardsProps) {
  const [period, setPeriod] = useState<Period>("month");
  const [swapping, setSwapping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const billing: BillingInterval = period === "month" ? "monthly" : "yearly";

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

  async function handlePortal() {
    setError(null);
    setPortalLoading(true);
    const res = await redirectToStripePortal();
    if (res.error) {
      setError(res.error);
      setPortalLoading(false);
    }
  }

  async function handleCheckout(
    plan: Extract<PlanId, "standard" | "pro">,
  ) {
    if (currentPlan === plan) return;
    setError(null);
    const key = `${plan}-${billing}`;
    setLoadingKey(key);
    const res = await redirectToStripeCheckout(plan, billing);
    if (res.error) {
      setError(res.error);
      setLoadingKey(null);
    }
  }

  return (
    <div className="auth-plans">
      {canUseStripePortal ? (
        <div className="auth-plans-portal-wrap">
          <button
            type="button"
            className="auth-btn auth-plans-portal"
            onClick={handlePortal}
            disabled={portalLoading}
          >
            {portalLoading ? "Ouverture…" : "Gérer mon abonnement"}
          </button>
        </div>
      ) : null}

      <div className="auth-plans-intro">
        <p className="auth-plans-lead">
          Passez à une offre payante ou changez de forfait.
        </p>

        <div
          className="auth-plans-toggle"
          role="radiogroup"
          aria-label="Période de facturation"
        >
        <span className="auth-plans-thumb" aria-hidden="true" ref={thumbRef} />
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
        >
          Annuel <span className="auth-plans-badge">−20 %</span>
        </button>
        </div>
      </div>

      {error ? <p className="auth-error">{error}</p> : null}

      <div className="auth-plans-grid">
        {PAID_PLAN_CARDS.map((plan) => {
          const isCurrent = currentPlan === plan.plan;
          const amount =
            period === "month" ? plan.monthAmount : plan.yearAmount;
          const note = period === "month" ? plan.monthNote : plan.yearNote;
          const loading = loadingKey === `${plan.plan}-${billing}`;

          return (
            <article
              key={plan.plan}
              className={`auth-plan-card${isCurrent ? " is-current" : ""}`}
            >
              <div className="auth-plan-top">
                <h3 className="auth-plan-name">{plan.name}</h3>
                {isCurrent ? (
                  <span className="auth-plan-active-badge">Offre actuelle</span>
                ) : null}
              </div>
              <p className="auth-plan-sub">{plan.sub}</p>
              <div className="auth-plan-price">
                <span
                  className={`auth-plan-amount${swapping ? " is-swap" : ""}`}
                >
                  {amount}
                </span>
                <span className="auth-plan-per">/ mois</span>
              </div>
              <p
                className={`auth-plan-note${swapping ? " is-swap" : ""}`}
              >
                {note}
              </p>
              <button
                type="button"
                className="auth-btn auth-btn-primary auth-plan-cta"
                disabled={isCurrent || loading}
                onClick={() => handleCheckout(plan.plan)}
              >
                {isCurrent
                  ? "Offre actuelle"
                  : loading
                    ? "Redirection…"
                    : currentPlan === "lite"
                      ? `Choisir ${plan.name}`
                      : `Passer à ${plan.name}`}
              </button>
              <ul className="auth-plan-features">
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

      <p className="auth-plans-foot">
        Sans engagement · Changement de forfait ou annulation à tout moment.
      </p>
    </div>
  );
}