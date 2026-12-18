"use client";

import { redirectToStripeCheckout } from "@/components/auth/stripe-client";
import { parseBillingInterval, parsePlanId, isPaidPlan } from "@/lib/plans";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/compte";
  const plan = parsePlanId(searchParams.get("plan"));
  const billing = parseBillingInterval(searchParams.get("billing"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (plan && billing && isPaidPlan(plan)) {
      const checkout = await redirectToStripeCheckout(plan, billing);
      if (checkout.error) {
        setError(checkout.error);
        setLoading(false);
        return;
      }
      return;
    }

    router.push(redirect);
    router.refresh();
  }

  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-field">
        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error ? <p className="auth-error">{error}</p> : null}
      <button className="auth-submit" type="submit" disabled={loading}>
        {loading ? "Connexion…" : "Se connecter"}
      </button>
      <p className="auth-footer" style={{ marginTop: 12 }}>
        <Link href="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
      </p>
    </form>
  );
}