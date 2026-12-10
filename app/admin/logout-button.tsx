"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const [fout, setFout] = useState("");

  async function uitloggen() {
    setFout("");

    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      setFout("Uitloggen mislukt. Probeer opnieuw.");
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="admUitloggen">
      <button
        type="button"
        className="admKnop admKnopDonker"
        onClick={uitloggen}
      >
        Uitloggen →
      </button>

      {fout && (
        <p className="admFout" role="alert">
          {fout}
        </p>
      )}
    </div>
  );
}