import { getStripe } from "@/lib/stripe";
import {
  downgradeToLite,
  syncSubscriptionFromStripe,
} from "@/lib/stripe-sync";
import type { PlanId } from "@/lib/types/database";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

async function artisanIdFromSubscription(
  subscription: Stripe.Subscription,
): Promise<string | null> {
  if (subscription.metadata?.artisan_id) {
    return subscription.metadata.artisan_id;
  }
  return null;
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook non configuré" },
      { status: 500 },
    );
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Signature manquante" }, { status: 400 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error("[stripe/webhook] signature", error);
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const artisanId =
          session.metadata?.artisan_id ?? session.client_reference_id;
        const plan = session.metadata?.plan as PlanId | undefined;

        if (!artisanId || !session.subscription) break;

        const subscriptionId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription.id;

        const subscription =
          await stripe.subscriptions.retrieve(subscriptionId);

        await syncSubscriptionFromStripe(artisanId, subscription, plan ?? null);
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const artisanId = await artisanIdFromSubscription(subscription);
        if (!artisanId) break;
        const plan = subscription.metadata?.plan as PlanId | undefined;
        await syncSubscriptionFromStripe(
          artisanId,
          subscription,
          plan ?? null,
        );
        break;
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const artisanId = await artisanIdFromSubscription(subscription);
        if (!artisanId) break;
        await downgradeToLite(artisanId);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error("[stripe/webhook] handler", error);
    return NextResponse.json({ error: "Erreur traitement" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}