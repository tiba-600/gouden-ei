"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OpdrachtFeedback from "../components/OpdrachtFeedback";
import { FEEDBACK } from "../../lib/feedback";

const OPDRACHT_NUMMER = 5;
const JUISTE_ANTWOORD = "ei"; // moet gelijk zijn aan de route

const keuzes = [
  { id: "bal", naam: "Bal", emoji: "⚽" },
  { id: "ei", naam: "Ei", emoji: "🥚" },
  { id: "blokje", naam: "Blokje", emoji: "🧱" },
];

const kleuren = {
  "--accent": "#4fa05f",
  "--accent-licht": "#dcf0e0",
} as CSSProperties;

export default function Opdracht5Page() {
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

        <h1 className="opTitel">Voel in de doos!</h1>
        <p className="opPlaats">📍 Moestuin</p>

        <p className="opUitleg">
          <span aria-hidden="true">✋</span> Steek je hand in de voeldoos. Kijk
          niet, maar voel!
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
            Mijn gouden ei is een ei! 🥚 Welk ding in de doos heeft de vorm van
            een ei?
          </p>
        </div>

        <div
          className="opKeuzes opKeuzes3"
          role="group"
          aria-label="Kies het voorwerp met de vorm van een ei"
        >
          {keuzes.map((keuze) => (
            <button
              type="button"
              key={keuze.id}
              className="opKeuze"
              onClick={() => {
                setAntwoord(keuze.id);
                setGecontroleerd(false);
              }}
              disabled={bezig || gecontroleerd}
              aria-pressed={antwoord === keuze.id}
            >
              <span className="opKeuzeEmoji" aria-hidden="true">
                {keuze.emoji}
              </span>
              <span className="opKeuzeNaam">{keuze.naam}</span>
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
            symbool="🥚"
            symboolNaam="het ei"
            volgendeHref="/finale"
            volgendeTekst="Zoek de schatkist"
            onOpnieuw={opnieuw}
          />
        )}

        <Link href="/locatie/5" className="terugLink">
          ← Terug naar de route
        </Link>
      </div>
    </main>
  );
}