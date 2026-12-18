"use client";

import {
  activateLiteSubscription,
  bootstrapArtisanProfile,
} from "@/app/actions/account";
import { redirectToStripeCheckout } from "@/components/auth/stripe-client";
import { isPaidPlan, PLAN_LABELS } from "@/lib/plans";
import { createClient } from "@/lib/supabase/client";
import type { BillingInterval, PlanId } from "@/lib/types/database";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type SignUpFormProps = {
  plan: PlanId;
  billing: BillingInterval;
};

export function SignUpForm({ plan, billing }: SignUpFormProps) {
  const router = useRouter();
  const [prenom, setPrenom] = useState("");
  const [nomEntreprise, setNomEntreprise] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (!data.session) {
      setError(
        "Compte créé. Vérifiez votre e-mail pour confirmer l'inscription, puis connectez-vous.",
      );
      setLoading(false);
      return;
    }

    const profile = await bootstrapArtisanProfile({
      prenom,
      nom_entreprise: nomEntreprise,
      email,
    });

    if (profile.error) {
      setError(profile.error);
      setLoading(false);
      return;
    }

    if (plan === "lite") {
      const lite = await activateLiteSubscription();
      if (lite.error) {
        setError(lite.error);
        setLoading(false);
        return;
      }
      router.push("/compte?welcome=1");
      router.refresh();
      return;
    }

    if (isPaidPlan(plan)) {
      const checkout = await redirectToStripeCheckout(plan, billing);
      if (checkout.error) {
        setError(checkout.error);
        setLoading(false);
      }
      return;
    }

    setLoading(false);
  }

  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <div className="auth-field">
        <label htmlFor="prenom">Prénom</label>
        <input
          id="prenom"
          required
          value={prenom}
          onChange={(e) => setPrenom(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor="nom_entreprise">Nom d&apos;entreprise</label>
        <input
          id="nom_entreprise"
          required
          value={nomEntreprise}
          onChange={(e) => setNomEntreprise(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor="signup-email">E-mail</label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="auth-field">
        <label htmlFor="signup-password">Mot de passe</label>
        <input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error ? <p className="auth-error">{error}</p> : null}
      <button className="auth-submit" type="submit" disabled={loading}>
        {loading
          ? "Création…"
          : plan === "lite"
            ? "Créer mon compte gratuit"
            : `Continuer vers le paiement ${PLAN_LABELS[plan]}`}
      </button>
      <p className="auth-footer" style={{ marginTop: 12 }}>
        Déjà un compte ?{" "}
        <Link
          href={`/connexion?plan=${plan}&billing=${billing}`}
        >
          Se connecter
        </Link>
      </p>
    </form>
  );
}