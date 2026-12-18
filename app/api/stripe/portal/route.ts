import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site";
import { getStripe } from "@/lib/stripe";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id, provider")
      .eq("artisan_id", user.id)
      .maybeSingle();

    if (!subscription?.stripe_customer_id || subscription.provider !== "stripe") {
      return NextResponse.json(
        { error: "Aucun abonnement Stripe à gérer" },
        { status: 400 },
      );
    }

    const stripe = getStripe();
    const siteUrl = getSiteUrl();

    const portal = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: `${siteUrl}/compte`,
    });

    return NextResponse.json({ url: portal.url });
  } catch (error) {
    console.error("[stripe/portal]", error);
    return NextResponse.json(
      { error: "Impossible d'ouvrir le portail Stripe" },
      { status: 500 },
    );
  }
}