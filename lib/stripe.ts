import type { BillingInterval, PlanId } from "@/lib/types/database";
import Stripe from "stripe";

let stripeSingleton: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeSingleton) {
    const secret = process.env.STRIPE_SECRET_KEY?.trim();
    if (!secret) {
      throw new Error("STRIPE_SECRET_KEY manquante");
    }
    stripeSingleton = new Stripe(secret);
  }
  return stripeSingleton;
}

export function getStripePriceId(
  plan: Extract<PlanId, "standard" | "pro">,
  billing: BillingInterval,
): string {
  const envKey =
    plan === "standard"
      ? billing === "monthly"
        ? "STRIPE_PRICE_STANDARD_MONTHLY"
        : "STRIPE_PRICE_STANDARD_YEARLY"
      : billing === "monthly"
        ? "STRIPE_PRICE_PRO_MONTHLY"
        : "STRIPE_PRICE_PRO_YEARLY";

  const priceId = process.env[envKey]?.trim();
  if (!priceId) {
    throw new Error(`Variable d'environnement ${envKey} manquante`);
  }
  return priceId;
}

export function planFromStripePriceId(priceId: string): PlanId | null {
  const pairs: [PlanId, BillingInterval][] = [
    ["standard", "monthly"],
    ["standard", "yearly"],
    ["pro", "monthly"],
    ["pro", "yearly"],
  ];

  for (const [plan, billing] of pairs) {
    if (plan === "lite") continue;
    try {
      if (getStripePriceId(plan, billing) === priceId) return plan;
    } catch {
      // env manquante en build / dev
    }
  }
  return null;
}