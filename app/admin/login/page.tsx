"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const [bezig, setBezig] = useState(false);
  const [foutmelding, setFoutmelding] = useState("");

  async function inloggen(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (bezig) return;

    setBezig(true);
    setFoutmelding("");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: wachtwoord,
      });

      if (error) {
        setFoutmelding(
          "Inloggen mislukt. Controleer je e-mailadres en wachtwoord."
        );
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setFoutmelding(
        "Er is een probleem met de verbinding. Probeer opnieuw."
      );
    } finally {
      setBezig(false);
    }
  }

  return (
    <main className="adminLoginPage">
      <section className="adminLoginCard">
        <div className="adminLoginIcon">🐔🥚</div>

        <p className="adminLoginSubtitle">
          HUYSMANHOEVE
        </p>

        <h1>Beheerderslogin</h1>

        <p className="adminLoginIntro">
          Log in om de bezoekersgegevens en
          de zoektocht te beheren.
        </p>

        <form onSubmit={inloggen}>
          <label htmlFor="adminEmail">
            E-mailadres
          </label>

          <input
            id="adminEmail"
            type="email"
            placeholder="E-mailadres"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            autoComplete="email"
            required
          />

          <label htmlFor="adminPassword">
            Wachtwoord
          </label>

          <input
            id="adminPassword"
            type="password"
            placeholder="Wachtwoord"
            value={wachtwoord}
            onChange={(event) =>
              setWachtwoord(event.target.value)
            }
            autoComplete="current-password"
            required
          />

          {foutmelding && (
            <p className="adminLoginError" role="alert">
              {foutmelding}
            </p>
          )}

          <button type="submit" disabled={bezig}>
            {bezig ? "Inloggen..." : "Inloggen →"}
          </button>
        </form>

        <p className="adminLoginFooter">
          Alleen voor bevoegde medewerkers
        </p>
      </section>
    </main>
  );
}
