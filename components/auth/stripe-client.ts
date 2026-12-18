import type { BillingInterval, PlanId } from "@/lib/types/database";

export async function redirectToStripeCheckout(
  plan: Extract<PlanId, "standard" | "pro">,
  billing: BillingInterval,
): Promise<{ error?: string }> {
  const res = await fetch("/api/stripe/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan, billing }),
  });

  const data = (await res.json()) as { url?: string; error?: string };

  if (!res.ok) {
    return { error: data.error ?? "Paiement indisponible" };
  }

  if (data.url) {
    window.location.href = data.url;
    return {};
  }

  return { error: "URL Stripe manquante" };
}

export async function redirectToStripePortal(): Promise<{ error?: string }> {
  const res = await fetch("/api/stripe/portal", { method: "POST" });
  const data = (await res.json()) as { url?: string; error?: string };

  if (!res.ok) {
    return { error: data.error ?? "Portail indisponible" };
  }

  if (data.url) {
    window.location.href = data.url;
    return {};
  }

  return { error: "URL portail manquante" };
}