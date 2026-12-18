"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { FEATURE_DETAILS } from "./featureDetailsData";
import { FEATURE_CHAPTERS } from "./featuresData";
import { Orb } from "./Orb";

type FeatureDetailsModalProps = {
  open: boolean;
  moduleIndex: number;
  onClose: () => void;
  onModuleChange: (index: number) => void;
};

export function FeatureDetailsModal({
  open,
  moduleIndex,
  onClose,
  onModuleChange,
}: FeatureDetailsModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const chapter = FEATURE_CHAPTERS[moduleIndex];
  const items = chapter ? FEATURE_DETAILS[chapter.variant] : [];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, handleKeyDown]);

  if (!open || !chapter) return null;

  return createPortal(
  <div
    className="s4-modal-root"
    role="presentation"
  >
    <button
      type="button"
      className="s4-modal-backdrop"
      aria-label="Fermer la fenêtre"
      onClick={onClose}
    />
    <div
      className="s4-modal-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="s4-modal-topbar">
        <button
          ref={closeRef}
          type="button"
          className="s4-modal-close"
          aria-label="Fermer"
          onClick={onClose}
        >
          <span aria-hidden>×</span>
        </button>
      </div>

      <header className="s4-modal-head">
        <div className="s4-modal-head-row">
          <Orb variant={chapter.variant} />
          <h2 className="s4-modal-title" id={titleId}>
            {chapter.kicker}
          </h2>
        </div>
        <nav className="s4-modal-tabs" aria-label="Modules Akno">
          {FEATURE_CHAPTERS.map((tab, i) => (
            <button
              key={tab.id}
              type="button"
              className={`s4-modal-tab${i === moduleIndex ? " is-on" : ""}`}
              aria-current={i === moduleIndex ? "true" : undefined}
              onClick={() => onModuleChange(i)}
            >
              {tab.kicker}
            </button>
          ))}
        </nav>
      </header>

      <div className="s4-modal-body">
        <ul className="s4-modal-grid">
          {items.map((item) => (
            <li key={item.title} className="s4-modal-item">
              <p className="s4-modal-item-t">{item.title}</p>
              <p className="s4-modal-item-d">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>,
    document.body,
  );
}