import { AccountPlanCards } from "@/components/auth/AccountPlanCards";
import { AccountSignOut } from "@/components/auth/AccountSignOut";
import { CheckoutSuccessModal } from "@/components/auth/CheckoutSuccessModal";
import { isPaidPlan, PLAN_LABELS } from "@/lib/plans";
import {
  formatPeriodEnd,
  formatSubscriptionStatus,
  hasActiveAppleSubscription,
} from "@/lib/subscriptions";
import { syncSubscriptionFromCheckoutReturn } from "@/lib/stripe-checkout-return";
import { createClient } from "@/lib/supabase/server";
import type { PlanId } from "@/lib/types/database";
import { connection } from "next/server";

type CompteViewProps = {
  searchParams: Promise<{
    welcome?: string;
    checkout?: string;
    session_id?: string;
  }>;
};

export async function CompteView({ searchParams }: CompteViewProps) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const params = await searchParams;

  if (
    params.checkout === "success" &&
    typeof params.session_id === "string" &&
    params.session_id.startsWith("cs_")
  ) {
    try {
      await syncSubscriptionFromCheckoutReturn(user.id, params.session_id);
    } catch (error) {
      console.error("[compte/checkout-return]", error);
    }
  }

  const { data: artisan } = await supabase
    .from("artisans")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("artisan_id", user.id)
    .maybeSingle();

  const isAppleManaged = hasActiveAppleSubscription(subscription ?? undefined);
  const plan: PlanId =
    (subscription?.plan as PlanId | undefined) ?? "lite";
  const renewLabel = formatPeriodEnd(subscription?.current_period_end);
  const canUseStripePortal =
    !isAppleManaged &&
    Boolean(subscription?.stripe_customer_id) &&
    isPaidPlan(plan);

  return (
    <div className="auth-account-inner">
      <header className="auth-account-top">
        <h1 className="auth-account-title">Mon compte</h1>
        <AccountSignOut />
      </header>
      <p className="auth-sub auth-account-intro">
        Gérez votre profil et votre abonnement Akno.
      </p>

      {params.welcome === "1" ? (
        <p className="auth-welcome">
          Bienvenue ! Votre compte est prêt. Connectez-vous dans l&apos;app
          mobile avec le même e-mail et mot de passe.
        </p>
      ) : null}

      <CheckoutSuccessModal open={params.checkout === "success"} />

      <section className="auth-account-card" aria-labelledby="profil-title">
        <h2 id="profil-title">Profil</h2>
        <div className="auth-account-row">
          <span>E-mail</span>
          <span>{artisan?.email ?? user.email}</span>
        </div>
        <div className="auth-account-row">
          <span>Prénom</span>
          <span>{artisan?.prenom ?? "—"}</span>
        </div>
        <div className="auth-account-row">
          <span>Entreprise</span>
          <span>{artisan?.nom_entreprise ?? "—"}</span>
        </div>
      </section>

      <section className="auth-account-card" aria-labelledby="sub-title">
        <h2 id="sub-title">Abonnement</h2>
        <div className="auth-account-row">
          <span>Offre</span>
          <span>{PLAN_LABELS[plan]}</span>
        </div>
        <div className="auth-account-row">
          <span>Statut</span>
          <span>
            {subscription
              ? formatSubscriptionStatus(subscription.status)
              : "—"}
          </span>
        </div>
        {renewLabel ? (
          <div className="auth-account-row">
            <span>Renouvellement</span>
            <span>{renewLabel}</span>
          </div>
        ) : null}
        {subscription?.cancel_at_period_end ? (
          <div className="auth-account-row">
            <span>Fin programmée</span>
            <span>À la fin de la période en cours</span>
          </div>
        ) : null}

        {isAppleManaged ? (
          <p className="auth-notice auth-notice-apple">
            <strong>Abonnement App Store.</strong> Votre offre est gérée via
            l&apos;application Akno sur iPhone (Réglages &gt; Apple ID &gt;
            Abonnements). Les changements Stripe ne s&apos;appliquent pas à ce
            compte.
          </p>
        ) : null}

        {!isAppleManaged ? (
          <AccountPlanCards
            currentPlan={plan}
            canUseStripePortal={canUseStripePortal}
          />
        ) : null}
      </section>

      <p className="auth-notice">
        <strong>Application mobile Akno</strong> — utilisez exactement cet
        e-mail et ce mot de passe dans l&apos;app pour synchroniser devis,
        factures et chantiers.
      </p>
    </div>
  );
}