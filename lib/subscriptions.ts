import { formatArticleDateLong } from "@/lib/dates";
import type { SubscriptionRow } from "@/lib/types/database";

export function hasActiveAppleSubscription(
  subscription: SubscriptionRow | null | undefined,
): boolean {
  return (
    subscription?.provider === "apple" && subscription?.status === "active"
  );
}

export function formatSubscriptionStatus(status: SubscriptionRow["status"]): string {
  switch (status) {
    case "active":
      return "Actif";
    case "past_due":
      return "Paiement en retard";
    case "canceled":
      return "Résilié";
    case "incomplete":
      return "Incomplet";
    default:
      return status;
  }
}

export function formatPeriodEnd(iso: string | null | undefined): string | null {
  if (!iso) return null;
  return formatArticleDateLong(iso);
}