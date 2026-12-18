"use client";

import Link from "next/link";
import { useId, useState } from "react";

const GENERIC_ERROR =
  "Le message n'a pas pu être envoyé. Réessaie dans un instant, ou écris-nous par e-mail.";

export function ContactForm() {
  const id = useId();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, company, message, website }),
      });

      let data: { ok?: boolean; error?: string } = {};
      try {
        data = (await response.json()) as { ok?: boolean; error?: string };
      } catch {
        // réponse non JSON
      }

      if (!response.ok || !data.ok) {
        setError(data.error || GENERIC_ERROR);
        return;
      }

      setSent(true);
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setName("");
    setContact("");
    setCompany("");
    setMessage("");
    setWebsite("");
    setError(null);
    setSent(false);
  }

  if (sent) {
    return (
      <div className="contact-success" role="status" aria-live="polite">
        <span className="contact-success-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <path
              d="M5 12.5l4.2 4.2L19 7"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h2 className="contact-success-title">Message envoyé</h2>
        <p className="contact-success-text">
          Merci, je reviens vers toi très vite.
        </p>
        <div className="contact-success-actions">
          <Link href="/" className="auth-btn auth-btn-primary">
            Retour à l&apos;accueil
          </Link>
          <button
            type="button"
            className="auth-btn auth-btn-ghost"
            onClick={resetForm}
          >
            Envoyer un autre message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-field">
        <label htmlFor={`${id}-name`}>Prénom / Nom</label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor={`${id}-contact`}>Téléphone ou e-mail</label>
        <input
          id={`${id}-contact`}
          name="contact"
          type="text"
          autoComplete="email"
          required
          minLength={3}
          maxLength={120}
          value={contact}
          onChange={(e) => setContact(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor={`${id}-company`}>
          Entreprise <span className="auth-optional">(facultatif)</span>
        </label>
        <input
          id={`${id}-company`}
          name="company"
          type="text"
          autoComplete="organization"
          maxLength={80}
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor={`${id}-message`}>Message</label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={4}
          required
          minLength={5}
          maxLength={1000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      {/* Honeypot anti-spam : invisible pour les visiteurs. */}
      <div className="contact-hp" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Site web</label>
        <input
          id={`${id}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {error ? (
        <p className="auth-error" role="alert">
          {error}
        </p>
      ) : null}
      <button className="auth-submit" type="submit" disabled={loading}>
        {loading ? "Envoi…" : "Envoyer le message"}
      </button>
    </form>
  );
}
