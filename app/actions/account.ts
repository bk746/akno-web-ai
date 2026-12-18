"use server";

import { hasActiveAppleSubscription } from "@/lib/subscriptions";
import { createClient } from "@/lib/supabase/server";

export async function bootstrapArtisanProfile(input: {
  prenom: string;
  nom_entreprise: string;
  email: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Vous devez être connecté." };
  }

  const { error } = await supabase.from("artisans").upsert(
    {
      id: user.id,
      email: input.email,
      prenom: input.prenom,
      nom_entreprise: input.nom_entreprise,
    },
    { onConflict: "id" },
  );

  if (error) {
    return { error: error.message };
  }

  return { ok: true as const };
}

export async function activateLiteSubscription() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Vous devez être connecté." };
  }

  const { data: existing } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("artisan_id", user.id)
    .maybeSingle();

  if (hasActiveAppleSubscription(existing ?? undefined)) {
    return {
      error:
        "Un abonnement App Store actif est déjà lié à ce compte. Gérez-le depuis l'iPhone.",
    };
  }

  const { error } = await supabase.from("subscriptions").upsert(
    {
      artisan_id: user.id,
      plan: "lite",
      reception_option: false,
      status: "active",
      provider: "stripe",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "artisan_id" },
  );

  if (error) {
    return { error: error.message };
  }

  return { ok: true as const };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}