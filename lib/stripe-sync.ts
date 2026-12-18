import { createAdminClient } from "@/lib/supabase/admin";
import { receptionOptionForPlan } from "@/lib/plans";
import { hasActiveAppleSubscription } from "@/lib/subscriptions";
import { planFromStripePriceId } from "@/lib/stripe";
import type { PlanId, SubscriptionStatus } from "@/lib/types/database";
import type Stripe from "stripe";

export function mapStripeStatus(
  status: Stripe.Subscription.Status,
): SubscriptionStatus {
  switch (status) {
    case "active":
    case "trialing":
      return "active";
    case "past_due":
    case "unpaid":
      return "past_due";
    case "canceled":
      return "canceled";
    default:
      return "incomplete";
  }
}

export function resolvePlanFromSubscription(
  subscription: Stripe.Subscription,
  fallbackPlan?: PlanId | null,
): PlanId {
  const metaPlan = subscription.metadata?.plan;
  if (metaPlan === "standard" || metaPlan === "pro") {
    return metaPlan;
  }
  if (fallbackPlan && fallbackPlan !== "lite") return fallbackPlan;

  const priceId = subscription.items.data[0]?.price?.id;
  if (priceId) {
    const fromPrice = planFromStripePriceId(priceId);
    if (fromPrice) return fromPrice;
  }
  return "standard";
}

export async function syncSubscriptionFromStripe(
  artisanId: string,
  subscription: Stripe.Subscription,
  explicitPlan?: PlanId | null,
) {
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("subscriptions")
    .select("*")
    .eq("artisan_id", artisanId)
    .maybeSingle();

  if (hasActiveAppleSubscription(existing ?? undefined)) {
    return { skipped: true as const, reason: "apple_active" as const };
  }

  const plan = resolvePlanFromSubscription(subscription, explicitPlan);
  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  const periodEndUnix =
    subscription.items.data[0]?.current_period_end ??
    (
      subscription as Stripe.Subscription & {
        current_period_end?: number;
      }
    ).current_period_end;

  const currentPeriodEnd = periodEndUnix
    ? new Date(periodEndUnix * 1000).toISOString()
    : null;

  const trialEnd = subscription.trial_end
    ? new Date(subscription.trial_end * 1000).toISOString()
    : null;

  const row = {
    artisan_id: artisanId,
    stripe_customer_id: customerId,
    stripe_subscription_id: subscription.id,
    plan,
    reception_option: receptionOptionForPlan(plan),
    status: mapStripeStatus(subscription.status),
    trial_end: trialEnd,
    current_period_end: currentPeriodEnd,
    cancel_at_period_end: subscription.cancel_at_period_end ?? false,
    provider: "stripe" as const,
    updated_at: new Date().toISOString(),
  };

  const { error } = await admin.from("subscriptions").upsert(row, {
    onConflict: "artisan_id",
  });

  if (error) throw error;
  return { skipped: false as const };
}

export async function downgradeToLite(artisanId: string) {
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("subscriptions")
    .select("*")
    .eq("artisan_id", artisanId)
    .maybeSingle();

  if (hasActiveAppleSubscription(existing ?? undefined)) {
    return { skipped: true as const, reason: "apple_active" as const };
  }

  const { error } = await admin.from("subscriptions").upsert(
    {
      artisan_id: artisanId,
      stripe_customer_id: existing?.stripe_customer_id ?? null,
      plan: "lite",
      reception_option: false,
      status: "canceled",
      stripe_subscription_id: null,
      provider: "stripe",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "artisan_id" },
  );

  if (error) throw error;
  return { skipped: false as const };
}