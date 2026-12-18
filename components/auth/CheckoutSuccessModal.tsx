"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

type CheckoutSuccessModalProps = {
  open: boolean;
};

export function CheckoutSuccessModal({ open }: CheckoutSuccessModalProps) {
  const router = useRouter();
  const [dismissed, setDismissed] = useState(false);
  const visible = open && !dismissed;
  const continueRef = useRef<HTMLButtonElement>(null);

  const dismiss = useCallback(() => {
    setDismissed(true);
    router.replace("/compte");
  }, [router]);

  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    continueRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, dismiss]);

  if (!visible) return null;

  return createPortal(
    <div className="auth-checkout-success-root" role="presentation">
      <button
        type="button"
        className="auth-checkout-success-backdrop"
        aria-label="Fermer"
        onClick={dismiss}
      />
      <div
        className="auth-checkout-success-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-checkout-success-title"
      >
        <div className="auth-checkout-success-icon" aria-hidden="true">
          <svg
            className="auth-checkout-success-check"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              className="auth-checkout-success-check-path"
              d="M8.5 16.2l5.2 5.4L23.5 10.8"
              pathLength="32"
              stroke="#30d158"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 className="auth-checkout-success-title" id="auth-checkout-success-title">
          Paiement confirmé.
        </h2>
        <p className="auth-checkout-success-sub">
          Votre abonnement Akno est en cours d&apos;activation et sera
          synchronisé automatiquement dans votre application mobile.
        </p>
        <button
          ref={continueRef}
          type="button"
          className="auth-checkout-success-cta"
          onClick={dismiss}
        >
          Continuer
        </button>
      </div>
    </div>,
    document.body,
  );
}