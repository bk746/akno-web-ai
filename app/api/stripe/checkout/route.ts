import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site";
import { parseBillingInterval, parsePlanId, isPaidPlan } from "@/lib/plans";
import { hasActiveAppleSubscription } from "@/lib/subscriptions";
import { getStripe, getStripePriceId } from "@/lib/stripe";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

function stripeErrorMessage(error: unknown): string {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return "Erreur lors de la création du paiement";
}

function isStripeResourceMissing(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: string }).code === "resource_missing"
  );
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const body = (await request.json()) as {
      plan?: string;
      billing?: string;
    };

    const plan = parsePlanId(body.plan);
    const billing = parseBillingInterval(body.billing);

    if (!plan || !isPaidPlan(plan) || !billing) {
      return NextResponse.json(
        { error: "Plan ou facturation invalide" },
        { status: 400 },
      );
    }

    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("artisan_id", user.id)
      .maybeSingle();

    if (hasActiveAppleSubscription(subscription ?? undefined)) {
      return NextResponse.json(
        {
          error:
            "Votre abonnement est géré via l'App Store. Modifiez-le depuis Réglages > Abonnements sur votre iPhone.",
        },
        { status: 409 },
      );
    }

    const stripe = getStripe();
    const siteUrl = getSiteUrl();
    const priceId = getStripePriceId(plan, billing);

    let customerId = subscription?.stripe_customer_id?.trim() || null;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email ?? undefined,
        metadata: { artisan_id: user.id },
      });
      customerId = customer.id;

      await supabase.from("subscriptions").upsert(
        {
          artisan_id: user.id,
          stripe_customer_id: customerId,
          plan: subscription?.plan ?? "lite",
          reception_option: subscription?.reception_option ?? false,
          status: subscription?.status ?? "active",
          provider: "stripe",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "artisan_id" },
      );
    }

    const sessionBase: Stripe.Checkout.SessionCreateParams = {
      mode: "subscription",
      locale: "fr",
      allow_promotion_codes: true,
      client_reference_id: user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${siteUrl}/compte?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/compte?checkout=canceled`,
      metadata: {
        artisan_id: user.id,
        plan,
      },
      subscription_data: {
        metadata: {
          artisan_id: user.id,
          plan,
        },
      },
    };

    let session: Stripe.Checkout.Session;

    try {
      session = await stripe.checkout.sessions.create({
        ...sessionBase,
        customer: customerId,
      });
    } catch (customerErr) {
      if (!customerId || !isStripeResourceMissing(customerErr)) {
        throw customerErr;
      }

      await supabase
        .from("subscriptions")
        .update({
          stripe_customer_id: null,
          updated_at: new Date().toISOString(),
        })
        .eq("artisan_id", user.id);

      session = await stripe.checkout.sessions.create({
        ...sessionBase,
        customer_email: user.email ?? undefined,
      });
    }

    if (!session.url) {
      return NextResponse.json(
        { error: "Impossible de créer la session Stripe" },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[stripe/checkout]", error);
    const message =
      process.env.NODE_ENV !== "production"
        ? stripeErrorMessage(error)
        : "Erreur lors de la création du paiement";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}