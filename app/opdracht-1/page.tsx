"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OpdrachtFeedback from "../components/OpdrachtFeedback";
import { FEEDBACK } from "../../lib/feedback";

const OPDRACHT_NUMMER = 1;
const JUISTE_ANTWOORD = "Groen"; // de kip

const keuzes = [
  { naam: "Rood", kleur: "#e0414f" },
  { naam: "Blauw", kleur: "#3b78d8" },
  { naam: "Geel", kleur: "#f2c230" },
  { naam: "Groen", kleur: "#3aa75a" },
];

const kleuren = {
  "--accent": "#f7941d",
  "--accent-licht": "#ffeccf",
} as CSSProperties;

export default function Opdracht1Page() {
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
          antwoord: antwoord.toLowerCase(),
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

        <h1 className="opTitel">Luister goed!</h1>
        <p className="opPlaats">📍 Varkensstal</p>

        <p className="opUitleg">
          <span aria-hidden="true">🔊</span> Druk op de 4 knoppen op de houten
          doos en luister.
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
            Ik ben een kip 🐔 Welke knop klinkt als een kip?
          </p>
        </div>

        <div className="opKeuzes" role="group" aria-label="Kies de juiste knop">
          {keuzes.map((keuze) => (
            <button
              type="button"
              key={keuze.naam}
              className="opKeuze"
              onClick={() => {
                setAntwoord(keuze.naam);
                setGecontroleerd(false);
              }}
              disabled={bezig || gecontroleerd}
              aria-pressed={antwoord === keuze.naam}
            >
              <span
                className="opKleur"
                style={{ backgroundColor: keuze.kleur }}
                aria-hidden="true"
              />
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
            symbool="🐔"
            symboolNaam="de kip"
            volgendeHref="/locatie/2"
            onOpnieuw={opnieuw}
          />
        )}

        <Link href="/locatie/1" className="terugLink">
          ← Terug naar de route
        </Link>
      </div>
    </main>
  );
}