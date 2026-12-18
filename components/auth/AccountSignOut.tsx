"use client";

import { signOutAction } from "@/app/actions/account";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AccountSignOut() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    await signOutAction();
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      className="auth-sign-out"
      onClick={handleSignOut}
      disabled={loading}
    >
      {loading ? "…" : "Déconnexion"}
    </button>
  );
}