export type PlanId = "lite" | "standard" | "pro";

export type SubscriptionStatus =
  | "active"
  | "past_due"
  | "canceled"
  | "incomplete";

export type SubscriptionProvider = "stripe" | "apple";

export type ArtisanRow = {
  id: string;
  email: string;
  prenom: string | null;
  nom_entreprise: string | null;
  telephone: string | null;
};

export type SubscriptionRow = {
  artisan_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: PlanId;
  reception_option: boolean;
  status: SubscriptionStatus;
  trial_end: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean | null;
  provider: SubscriptionProvider;
  updated_at: string | null;
};

export type BillingInterval = "monthly" | "yearly";