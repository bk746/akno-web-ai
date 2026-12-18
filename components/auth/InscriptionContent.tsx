import { AuthShell } from "@/components/auth/AuthShell";
import { SignUpForm } from "@/components/auth/SignUpForm";
import {
  billingLabel,
  parseBillingInterval,
  parsePlanId,
  PLAN_LABELS,
} from "@/lib/plans";
import type { BillingInterval, PlanId } from "@/lib/types/database";
import Link from "next/link";

type InscriptionContentProps = {
  searchParams: Promise<{ plan?: string; billing?: string }>;
};

export async function InscriptionContent({
  searchParams,
}: InscriptionContentProps) {
  const params = await searchParams;
  const plan: PlanId = parsePlanId(params.plan) ?? "lite";
  const billing: BillingInterval =
    parseBillingInterval(params.billing) ?? "monthly";

  const planHint = (
    <div className="auth-plan-pill">
      <span>
        Offre {PLAN_LABELS[plan]}
        {plan === "lite" ? " · Gratuite" : ` · ${billingLabel(billing)}`}
      </span>
    </div>
  );

  return (
    <AuthShell
      eyebrow="Compte"
      title="Créer un compte"
      subtitle="Les mêmes identifiants fonctionnent sur le site et dans l'app Akno."
      planHint={planHint}
      footer={
        <p>
          Déjà inscrit ?{" "}
          <Link href={`/connexion?plan=${plan}&billing=${billing}`}>
            Se connecter
          </Link>
        </p>
      }
    >
      <SignUpForm plan={plan} billing={billing} />
    </AuthShell>
  );
}