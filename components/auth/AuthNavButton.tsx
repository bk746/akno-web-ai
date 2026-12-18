"use client";

import { getArtisanInitials } from "@/lib/artisan-initials";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export function AuthNavButton() {
  const [href, setHref] = useState("/connexion");
  const [label, setLabel] = useState("Connexion");
  const [initials, setInitials] = useState<string | null>(null);

  const applySession = useCallback(async (userId: string, email?: string | null) => {
    const supabase = createClient();
    const { data: artisan } = await supabase
      .from("artisans")
      .select("prenom, nom_entreprise, email")
      .eq("id", userId)
      .maybeSingle();

    setHref("/compte");
    setLabel("Mon compte");
    setInitials(
      getArtisanInitials({
        prenom: artisan?.prenom,
        nom_entreprise: artisan?.nom_entreprise,
        email: artisan?.email ?? email ?? undefined,
      }) ??
        getArtisanInitials({ email: email ?? undefined }),
    );
  }, []);

  const clearSession = useCallback(() => {
    setHref("/connexion");
    setLabel("Connexion");
    setInitials(null);
  }, []);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        void applySession(data.user.id, data.user.email);
      } else {
        clearSession();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void applySession(session.user.id, session.user.email);
      } else {
        clearSession();
      }
    });

    return () => subscription.unsubscribe();
  }, [applySession, clearSession]);

  const isAccount = href === "/compte";

  return (
    <Link
      className={`btn-login${isAccount ? " btn-login--account" : ""}`}
      href={href}
    >
      {isAccount && initials ? (
        <span className="btn-login-avatar" aria-hidden="true">
          {initials}
        </span>
      ) : null}
      <span>{label}</span>
    </Link>
  );
}