"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  nummer: number;
  tekst: string;
};

export default function StartOpdrachtKnop({
  nummer,
  tekst,
}: Props) {
  const router = useRouter();

  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  async function startOpdracht() {
    if (bezig) return;

    const sessionId = Number(
      sessionStorage.getItem("gouden-ei-session-id")
    );

    // Registratie controleren

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      router.push("/registratie");
      return;
    }

    setBezig(true);
    setFout("");

    // Maximaal 10 seconden wachten op de API

    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
      controller.abort();
    }, 50000);

    try {
      // Starttijd opslaan in Supabase

      const response = await fetch("/api/opdracht-tijden", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          opdracht_nummer: nummer,
          actie: "start",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error("Starttijd opslaan mislukt");
      }

      // Naar de opdracht gaan

      router.push(`/opdracht-${nummer}`);

    } catch (error) {
      console.error("Fout bij tijdregistratie:", error);

      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        setFout(
          "Het duurt iets langer dan verwacht. Probeer opnieuw!"
        );
      } else {
        setFout(
          "Oeps, het lukt niet. Probeer het nog eens!"
        );
      }

    } finally {
      // Timer stoppen

      window.clearTimeout(timeout);

      // Knop altijd opnieuw beschikbaar maken

      setBezig(false);
    }
  }

  return (
    <div className="locKnopBlok">

      {fout && (
        <p className="locFout" role="alert">
          {fout}
        </p>
      )}

      <button
        type="button"
        className="knop"
        onClick={startOpdracht}
        disabled={bezig}
      >
        {bezig ? "Even wachten…" : tekst}
      </button>

    </div>
  );
}