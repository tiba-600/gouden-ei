"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OpdrachtFeedback from "../components/OpdrachtFeedback";
import { FEEDBACK } from "../../lib/feedback";

const OPDRACHT_NUMMER = 4;

// Bestaande antwoordwaarde voor de API.
// Behouden zodat de huidige registratie blijft werken.
const JUISTE_ANTWOORD = "2";

const kleuren = {
  "--accent": "#8f6fc4",
  "--accent-licht": "#eae2f6",
} as CSSProperties;

export default function Opdracht4Page() {
  const router = useRouter();

  const [gecontroleerd, setGecontroleerd] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  async function puzzelKlaar() {
    if (bezig || gecontroleerd) return;

    const sessionId = Number(
      sessionStorage.getItem("gouden-ei-session-id"),
    );

    // Geen registratie gevonden
    if (
      !Number.isSafeInteger(sessionId) ||
      sessionId <= 0
    ) {
      router.push("/registratie");
      return;
    }

    setBezig(true);
    setFout("");

    try {
      // Stap 1: voltooide opdracht opslaan

      const response = await fetch("/api/interacties", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          opdracht_nummer: OPDRACHT_NUMMER,
          antwoord: JUISTE_ANTWOORD,
        }),
      });

      if (!response.ok) {
        throw new Error("Opdracht opslaan mislukt");
      }

      // Stap 2: eindtijd opslaan

      try {
        const tijdResponse = await fetch(
          "/api/opdracht-tijden",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              session_id: sessionId,
              opdracht_nummer: OPDRACHT_NUMMER,
              actie: "einde",
            }),
          },
        );

        if (!tijdResponse.ok) {
          const tijdFout = await tijdResponse
            .json()
            .catch(() => null);

          console.warn(
            "Eindtijd kon niet worden opgeslagen:",
            tijdFout,
          );
        }

      } catch (tijdFout) {
        console.warn(
          "Probleem bij tijdregistratie:",
          tijdFout,
        );
      }

      // Stap 3: feedback tonen

      setGecontroleerd(true);

    } catch (error) {
      console.error("Fout:", error);
      setFout(FEEDBACK.serverFout);

    } finally {
      setBezig(false);
    }
  }

  function opnieuw() {
    setGecontroleerd(false);
    setFout("");
  }

  return (
    <main className="op" style={kleuren}>

      <div className="opInhoud">

        {/* OPDRACHTNUMMER */}

        <p className="opLabel">
          Opdracht {OPDRACHT_NUMMER} van 5
        </p>

        {/* TITEL EN LOCATIE */}

        <h1 className="opTitel">
          Maak Kiki weer compleet!
        </h1>

        <p className="opPlaats">
          Boomgaard
        </p>

        {/* INSTRUCTIES */}

        <p className="opUitleg">
          Zoek de puzzelstukken en leg de kip
          samen weer in elkaar.
        </p>

        {/* KIKI MET TEKSTBALLON */}

        <div className="opKiki">

          <Image
            src="/kiki.png"
            alt="Kiki de kip"
            width={90}
            height={90}
            className="opKikiAfbeelding"
          />

          <p className="opBel">
            Stukje voor stukje komen jullie dichter bij mijn gouden ei!
          </p>

        </div>

        {/* FOTO VAN DE KIPPENPUZZEL */}

        <div className="opPuzzel">

          <Image
            src="/kippuzzel.png"
            alt="De houten kippenpuzzel"
            width={400}
            height={300}
            className="opPuzzelFoto"
          />

        </div>

        {/* FOUTMELDING */}

        {fout && (
          <p className="opFout" role="alert">
            {fout}
          </p>
        )}

        {/* PRIMAIRE KNOP */}

        {!gecontroleerd && (
          <button
            type="button"
            className="knop"
            onClick={puzzelKlaar}
            disabled={bezig}
          >
            {bezig
              ? "Even wachten…"
              : "Wij hebben de puzzel gemaakt!"}
          </button>
        )}

        {/* FEEDBACK */}

        {gecontroleerd && (
          <OpdrachtFeedback
            juist={true}
            symbool="🪶"
            symboolNaam="de veer"
            volgendeHref="/locatie/5"
            onOpnieuw={opnieuw}
          />
        )}

        {/* SECUNDAIRE KNOP */}

        {!gecontroleerd && (
          <Link
            href="/locatie/4"
            className="knopSecundair"
          >
            Terug naar de route
          </Link>
        )}

      </div>
    </main>
  );
}