import type { PlanId } from "@/lib/types/database";

export type PaidPlanCard = {
  plan: Extract<PlanId, "standard" | "pro">;
  name: string;
  sub: string;
  monthAmount: string;
  yearAmount: string;
  monthNote: string;
  yearNote: string;
  features: readonly string[];
};

export const PAID_PLAN_CARDS: readonly PaidPlanCard[] = [
  {
    plan: "standard",
    name: "Standard",
    sub: "Pour les artisans sur le terrain",
    monthAmount: "89 €",
    yearAmount: "71,20 €",
    monthNote: "Ou 71,20 € / mois en annuel",
    yearNote: "Facturé 854,40 € / an (−20 %)",
    features: [
      "Réceptionniste téléphonique IA (300 min / mois)",
      "Envois illimités de devis et factures",
      "SMS et relances automatiques",
      "Chantiers illimités",
      "Facturation Factur-X & conformité",
    ],
  },
  {
    plan: "pro",
    name: "Pro",
    sub: "Pour les forts volumes d'appels",
    monthAmount: "149 €",
    yearAmount: "119,20 €",
    monthNote: "Ou 119,20 € / mois en annuel",
    yearNote: "Facturé 1 430,40 € / an (−20 %)",
    features: [
      "Réceptionniste téléphonique IA (1 000 min / mois)",
      "Tout le forfait Standard inclus",
      "Idéal équipe & fort volume d'appels",
      "Support prioritaire",
    ],
  },
] as const;