"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OpdrachtFeedback from "../components/OpdrachtFeedback";
import { FEEDBACK } from "../../lib/feedback";

const OPDRACHT_NUMMER = 2;
const JUISTE_ANTWOORD = "B"; // het bordje met de kippenpoot

const keuzes = ["A", "B", "C"];

const kleuren = {
  "--accent": "#4a90c2",
  "--accent-licht": "#dcecf7",
} as CSSProperties;

export default function Opdracht2Page() {
  const router = useRouter();
  const [antwoord, setAntwoord] = useState("");
  const [gecontroleerd, setGecontroleerd] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  const juist = antwoord === JUISTE_ANTWOORD;

  async function controleerAntwoord() {
    if (!antwoord || bezig) return;

    const sessionId = Number(sessionStorage.getItem("gouden-ei-session-id"));

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      router.push("/registratie");
      return;
    }

    setBezig(true);
    setFout("");

    try {
      const response = await fetch("/api/interacties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          opdracht_nummer: OPDRACHT_NUMMER,
          antwoord: antwoord.toLowerCase(),
        }),
      });

      if (!response.ok) {
        throw new Error("Antwoord opslaan mislukt");
      }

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

        <h1 className="opTitel">Welke pootafdruk?</h1>
        <p className="opPlaats">📍 Dreven</p>

        <p className="opUitleg">
          <span aria-hidden="true">🐾</span> Zoek de 3 bordjes met
          pootafdrukken. Kijk goed naar de tenen!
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
            Ik ben een kip 🐔 Een kip heeft 3 tenen vooraan. Welk bordje is
            van mij?
          </p>
        </div>

        <div
          className="opKeuzes opKeuzes3"
          role="group"
          aria-label="Kies het juiste bordje"
        >
          {keuzes.map((letter) => (
            <button
              type="button"
              key={letter}
              className="opKeuze"
              onClick={() => {
                setAntwoord(letter);
                setGecontroleerd(false);
              }}
              disabled={bezig || gecontroleerd}
              aria-pressed={antwoord === letter}
            >
              <span className="opLetter" aria-hidden="true">
                {letter}
              </span>
              <span className="opKeuzeNaam">Bordje {letter}</span>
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
            symbool="🐾"
            symboolNaam="de pootafdruk"
            volgendeHref="/locatie/3"
            onOpnieuw={opnieuw}
          />
        )}

        <Link href="/locatie/2" className="terugLink">
          ← Terug naar de route
        </Link>
      </div>
    </main>
  );
}