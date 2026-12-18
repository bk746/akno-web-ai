"use client";

import Link from "next/link";
import { useId, useState } from "react";

const GENERIC_ERROR =
  "Le message n'a pas pu être envoyé. Réessaie dans un instant, ou écris-nous par e-mail.";

export function ContactForm() {
  const id = useId();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [subject, setSubject] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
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
        body: JSON.stringify({
          firstName,
          lastName,
          subject,
          phone,
          email,
          description,
          website,
        }),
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
    setFirstName("");
    setLastName("");
    setSubject("");
    setPhone("");
    setEmail("");
    setDescription("");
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
      <div className="contact-row">
        <div className="auth-field">
          <label htmlFor={`${id}-firstName`}>Prénom</label>
          <input
            id={`${id}-firstName`}
            name="firstName"
            type="text"
            autoComplete="given-name"
            required
            minLength={1}
            maxLength={50}
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </div>
        <div className="auth-field">
          <label htmlFor={`${id}-lastName`}>Nom</label>
          <input
            id={`${id}-lastName`}
            name="lastName"
            type="text"
            autoComplete="family-name"
            required
            minLength={1}
            maxLength={50}
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
      </div>
      <div className="auth-field">
        <label htmlFor={`${id}-subject`}>Objet</label>
        <input
          id={`${id}-subject`}
          name="subject"
          type="text"
          placeholder="Ex. Demande de démo, question tarif…"
          required
          minLength={2}
          maxLength={100}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor={`${id}-phone`}>Numéro de téléphone</label>
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="06 12 34 56 78"
          required
          minLength={6}
          maxLength={30}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor={`${id}-email`}>
          E-mail <span className="auth-optional">(facultatif)</span>
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="prenom@entreprise.fr"
          maxLength={120}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor={`${id}-description`}>Description</label>
        <textarea
          id={`${id}-description`}
          name="description"
          rows={4}
          required
          minLength={5}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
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
