"use client";

import { createClient } from "@/lib/supabase/client";
import { getSiteUrl } from "@/lib/site";
import { useState } from "react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const supabase = createClient();
    const siteUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : getSiteUrl();

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      { redirectTo: `${siteUrl}/connexion` },
    );

    if (resetError) {
      setError(resetError.message);
      setLoading(false);
      return;
    }

    setMessage(
      "Si un compte existe pour cet e-mail, vous recevrez un lien de réinitialisation.",
    );
    setLoading(false);
  }

  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-field">
        <label htmlFor="reset-email">E-mail</label>
        <input
          id="reset-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {error ? <p className="auth-error">{error}</p> : null}
      {message ? (
        <p className="auth-notice" style={{ margin: 0 }}>
          {message}
        </p>
      ) : null}
      <button className="auth-submit" type="submit" disabled={loading}>
        {loading ? "Envoi…" : "Envoyer le lien"}
      </button>
    </form>
  );
}