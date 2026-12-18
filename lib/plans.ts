import type { BillingInterval, PlanId } from "@/lib/types/database";

export const PLAN_LABELS: Record<PlanId, string> = {
  lite: "Lite",
  standard: "Standard",
  pro: "Pro",
};

export function receptionOptionForPlan(plan: PlanId): boolean {
  return plan === "standard" || plan === "pro";
}

export function isPaidPlan(
  plan: PlanId,
): plan is Extract<PlanId, "standard" | "pro"> {
  return plan === "standard" || plan === "pro";
}

export function parsePlanId(value: string | null | undefined): PlanId | null {
  if (value === "lite" || value === "standard" || value === "pro") {
    return value;
  }
  return null;
}

export function parseBillingInterval(
  value: string | null | undefined,
): BillingInterval | null {
  if (value === "monthly" || value === "yearly") return value;
  return null;
}

export function billingLabel(interval: BillingInterval): string {
  return interval === "monthly" ? "Mensuel" : "Annuel (−20 %)";
}