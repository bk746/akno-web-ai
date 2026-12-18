import { getStripe } from "@/lib/stripe";
import { syncSubscriptionFromStripe } from "@/lib/stripe-sync";
import type { PlanId } from "@/lib/types/database";
import type Stripe from "stripe";

function sessionBelongsToUser(
  session: Stripe.Checkout.Session,
  userId: string,
): boolean {
  return (
    session.client_reference_id === userId ||
    session.metadata?.artisan_id === userId ||
    session.metadata?.user_id === userId
  );
}

function isCheckoutSessionPaid(
  session: Stripe.Checkout.Session,
  subscription: Stripe.Subscription,
): boolean {
  if (session.payment_status === "paid") return true;
  return subscription.status === "active" || subscription.status === "trialing";
}

export async function syncSubscriptionFromCheckoutReturn(
  userId: string,
  sessionId: string,
): Promise<{ synced: boolean; reason?: string }> {
  if (!sessionId.startsWith("cs_")) {
    return { synced: false, reason: "invalid_session_id" };
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["subscription"],
  });

  if (!sessionBelongsToUser(session, userId)) {
    return { synced: false, reason: "forbidden" };
  }

  const rawSub = session.subscription;
  if (!rawSub) {
    return { synced: false, reason: "no_subscription" };
  }

  const subscription: Stripe.Subscription =
    typeof rawSub === "string"
      ? await stripe.subscriptions.retrieve(rawSub)
      : rawSub;

  if (!isCheckoutSessionPaid(session, subscription)) {
    return { synced: false, reason: "not_paid" };
  }

  const metaPlan = session.metadata?.plan;
  const explicitPlan: PlanId | null =
    metaPlan === "standard" || metaPlan === "pro" ? metaPlan : null;

  const result = await syncSubscriptionFromStripe(
    userId,
    subscription,
    explicitPlan,
  );

  if (result.skipped) {
    return { synced: false, reason: result.reason };
  }

  return { synced: true };
}