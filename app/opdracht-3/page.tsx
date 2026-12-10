"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OpdrachtFeedback from "../components/OpdrachtFeedback";
import { FEEDBACK } from "../../lib/feedback";

const OPDRACHT_NUMMER = 3;
const JUISTE_ANTWOORD = "3"; // het aantal eitjes dat in het nest ligt

const keuzes = [2, 3, 4];

const kleuren = {
  "--accent": "#e86f6f",
  "--accent-licht": "#fbe0e0",
} as CSSProperties;

export default function Opdracht3Page() {
  const router = useRouter();
  const [antwoord, setAntwoord] = useState("");
  const [gecontroleerd, setGecontroleerd] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  const juist = antwoord === JUISTE_ANTWOORD;

  async function controleerAntwoord() {
    if (!antwoord || bezig) return;

    const sessionId = Number(sessionStorage.getItem("gouden-ei-session-id"));

    // Geen registratie gevonden: terug naar het begin
    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      router.push("/registratie");
      return;
    }

    setBezig(true);
    setFout("");

    try {
      // Stap 1: antwoord opslaan in Supabase
      const response = await fetch("/api/interacties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          opdracht_nummer: OPDRACHT_NUMMER,
          antwoord: antwoord,
        }),
      });

      if (!response.ok) {
        throw new Error("Antwoord opslaan mislukt");
      }

      // Stap 2: eindtijd opslaan bij het juiste antwoord
      if (juist) {
        try {
          const tijdResponse = await fetch("/api/opdracht-tijden", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              session_id: sessionId,
              opdracht_nummer: OPDRACHT_NUMMER,
              actie: "einde",
            }),
          });

          if (!tijdResponse.ok) {
            const tijdFout = await tijdResponse.json().catch(() => null);
            console.warn("Eindtijd kon niet worden opgeslagen:", tijdFout);
          }
        } catch (tijdFout) {
          console.warn("Probleem bij tijdregistratie:", tijdFout);
        }
      }

      // Stap 3: resultaat tonen
      setGecontroleerd(true);
    } catch (error) {
      console.error("Fout:", error);
      setFout(FEEDBACK.serverFout);
    } finally {
      setBezig(false);
    }
  }

  function opnieuw() {
    setAntwoord("");
    setGecontroleerd(false);
  }

  return (
    <main className="op" style={kleuren}>
      <div className="opInhoud">
        <p className="opLabel">Opdracht {OPDRACHT_NUMMER} van 5</p>

        <h1 className="opTitel">Tel de eitjes!</h1>
        <p className="opPlaats">📍 Kippenkar</p>

        <p className="opUitleg">
          <span aria-hidden="true">🪺</span> Zoek het nest bij de kippenkar en
          kijk goed.
        </p>

        <div className="opKiki">
          <Image
            src="/kiki.png"
            alt="Kiki de kip"
            width={90}
            height={90}
            className="opKikiAfbeelding"
          />
          <p className="opBel">
            Dit is mijn nest! 🪺 Maar waar is mijn gouden ei? Hoeveel eitjes
            liggen er in het nest?
          </p>
        </div>

        <div
          className="opKeuzes opKeuzes3"
          role="group"
          aria-label="Kies hoeveel eitjes er liggen"
        >
          {keuzes.map((aantal) => (
            <button
              type="button"
              key={aantal}
              className="opKeuze"
              onClick={() => {
                setAntwoord(String(aantal));
                setGecontroleerd(false);
              }}
              disabled={bezig || gecontroleerd}
              aria-pressed={antwoord === String(aantal)}
              aria-label={`${aantal} eitjes`}
            >
              <span className="opGetal" aria-hidden="true">
                {aantal}
              </span>
              <span className="opEitjes" aria-hidden="true">
                {"🥚".repeat(aantal)}
              </span>
            </button>
          ))}
        </div>

        {fout && (
          <p className="opFout" role="alert">
            {fout}
          </p>
        )}

        {!gecontroleerd && (
          <button
            type="button"
            className="knop"
            onClick={controleerAntwoord}
            disabled={!antwoord || bezig}
          >
            {bezig ? "Even kijken…" : "Controleer mijn antwoord →"}
          </button>
        )}

        {gecontroleerd && (
          <OpdrachtFeedback
            juist={juist}
            symbool="🪺"
            symboolNaam="het nest"
            volgendeHref="/locatie/4"
            onOpnieuw={opnieuw}
          />
        )}

        <Link href="/locatie/3" className="terugLink">
          ← Terug naar de route
        </Link>
      </div>
    </main>
  );
}