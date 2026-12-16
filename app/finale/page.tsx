"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FEEDBACK } from "../../lib/feedback";

const symbolen = [
  { nummer: 1, emoji: "🐔", naam: "Kip" },
  { nummer: 2, emoji: "🐾", naam: "Pootafdruk" },
  { nummer: 3, emoji: "🪺", naam: "Nest" },
  { nummer: 4, emoji: "🪶", naam: "Veer" },
  { nummer: 5, emoji: "🥚", naam: "Ei" },
];

const kleuren = {
  "--accent": "#f2b705",
  "--accent-licht": "#fff3c4",
} as CSSProperties;

export default function FinalePage() {
  const router = useRouter();
  const [klaar, setKlaar] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  async function afronden() {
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
      const response = await fetch("/api/finale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      });

      if (!response.ok) {
        throw new Error("Afronden mislukt");
      }

      setKlaar(true);
    } catch (error) {
      console.error("Finalefout:", error);
      setFout(FEEDBACK.serverFout);
    } finally {
      setBezig(false);
    }
  }

  // Scherm 2: de kinderen hebben het gouden ei gevonden
  if (klaar) {
    return (
      <main className="fin" style={kleuren}>
        <div className="finInhoud">
          <p className="finLabel">De grote finale</p>

          <h1 className="finTitel">Hoera! 🎉</h1>

          <div className="finEi" aria-hidden="true">
            🥚✨
          </div>

          <div className="finKiki">
            <Image
              src="/kiki.png"
              alt="Kiki de kip met haar gouden ei"
              width={90}
              height={90}
              className="finKikiAfbeelding"
            />
            <p className="finBel">
              Mijn gouden ei! Jullie hebben het gevonden. Dankjewel! 💛
            </p>
          </div>

          <Link href="/certificaat" className="knop">
            Bekijk jullie certificaat →
          </Link>
        </div>
      </main>
    );
  }

  // Scherm 1: open de schatkist
  return (
    <main className="fin" style={kleuren}>
      <div className="finInhoud">
        <p className="finLabel">De grote finale</p>

        <h1 className="finTitel">Jullie hebben het gehaald!</h1>

        <div className="finKiki">
          <Image
            src="/kiki.png"
            alt="Kiki de kip"
            width={90}
            height={90}
            className="finKikiAfbeelding"
            priority
          />
          <p className="finBel">
            Alle 5 symbolen! Nu kunnen we de schatkist openen. 🗝️
          </p>
        </div>

        {/* De vijf symbolen, in de juiste volgorde */}
        <section className="finKaart">
          <h2 className="finKaartTitel">Jullie 5 symbolen</h2>

          <ol className="finSymbolen">
            {symbolen.map((symbool) => (
              <li key={symbool.nummer} className="finSymbool">
                <span className="finSymboolNummer">{symbool.nummer}</span>
                <span className="finSymboolPlaatje" aria-hidden="true">
                  {symbool.emoji}
                </span>
                <span className="finSymboolNaam">{symbool.naam}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Wat moet ik bij de schatkist doen? */}
        <section className="finKaart">
          <h2 className="finKaartTitel">🔐 Open de schatkist!</h2>

          <ol className="finStappen">
            <li>Ga naar het Poortgebouw en zoek de schatkist.</li>
            <li>
              Druk op de toetsen met de plaatjes, in de volgorde van de
              symbolen: 1, 2, 3, 4, 5, #.
            </li>
            <li>
              <span className="finLamp finLampGroen" aria-hidden="true" /> Gaat
              het groene lampje aan? De kist gaat open!
            </li>
            <li>
              <span className="finLamp finLampRood" aria-hidden="true" /> Gaat
              het rode lampje aan? Probeer het nog eens.
            </li>
          </ol>
        </section>

        {fout && (
          <p className="finFout" role="alert">
            {fout}
          </p>
        )}

        <button
          type="button"
          className="knop"
          onClick={afronden}
          disabled={bezig}
        >
          {bezig ? "Even wachten…" : "We hebben het gouden ei gevonden! →"}
        </button>

        <Link href="/locatie/5" className="terugLink">
          ← Terug naar opdracht 5
        </Link>
      </div>
    </main>
  );
}