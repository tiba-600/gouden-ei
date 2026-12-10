"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  nummer: number;
  tekst: string;
};

export default function StartOpdrachtKnop({ nummer, tekst }: Props) {
  const router = useRouter();
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  async function startOpdracht() {
    if (bezig) return;

    const sessionId = Number(sessionStorage.getItem("gouden-ei-session-id"));

    // Geen registratie gevonden: terug naar het begin
    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      router.push("/registratie");
      return;
    }

    setBezig(true);
    setFout("");

    try {
      const response = await fetch("/api/opdracht-tijden", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          opdracht_nummer: nummer,
          actie: "start",
        }),
      });

      if (!response.ok) {
        throw new Error("Starttijd opslaan mislukt");
      }

      router.push(`/opdracht-${nummer}`);
    } catch (error) {
      console.error("Fout bij tijdregistratie:", error);
      setFout("Oeps, het lukt niet. Probeer het nog eens!");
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
        {bezig ? "Even wachten…" : `${tekst} →`}
      </button>
    </div>
  );
}