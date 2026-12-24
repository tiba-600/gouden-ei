"use client";

import { useState, useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OpdrachtFeedback from "../components/OpdrachtFeedback";
import { FEEDBACK } from "../../lib/feedback";

const OPDRACHT_NUMMER = 3;
const JUISTE_ANTWOORD = "3";
const TIJD_LIMIET = 50;

const kleuren = {
  "--accent": "#e86f6f",
  "--accent-licht": "#fbe0e0",
} as CSSProperties;

type Fase = "start" | "bezig" | "tijd-voorbij" | "bevestigd" | "klaar";

export default function Opdracht3Page() {
  const router = useRouter();

  const [fase, setFase] = useState<Fase>("start");
  const [tijd, setTijd] = useState(TIJD_LIMIET);
  const [deadline, setDeadline] = useState(0);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");
  const meldingRef = useRef<HTMLDialogElement>(null);

  /* =================================
     TIMER
  ================================= */

  useEffect(() => {
    if (fase !== "bezig") return;

    function updateTimer() {
      const resterend = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

      setTijd(resterend);

      if (resterend === 0) {
        setFase((vorige) => (vorige === "bezig" ? "tijd-voorbij" : vorige));
      }
    }

    updateTimer();

    const timer = window.setInterval(updateTimer, 100);

    return () => window.clearInterval(timer);
  }, [fase, deadline]);

  // Pop-up openen wanneer de tijd voorbij is

  useEffect(() => {
    if (
      fase === "tijd-voorbij" &&
      meldingRef.current &&
      !meldingRef.current.open
    ) {
      meldingRef.current.showModal();
    }
  }, [fase]);
  /* =================================
     UITDAGING STARTEN
  ================================= */

  function startUitdaging() {
    setFout("");
    setTijd(TIJD_LIMIET);

    setDeadline(Date.now() + TIJD_LIMIET * 1000);

    setFase("bezig");
  }

  /* =================================
     RESULTAAT OPSLAAN
  ================================= */

  async function slaResultaatOp() {
    if (bezig) return;

    const sessionId = Number(sessionStorage.getItem("gouden-ei-session-id"));

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      router.push("/registratie");
      return;
    }

    setBezig(true);
    setFout("");

    try {
      // Antwoord opslaan in Supabase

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
        throw new Error("Antwoord opslaan mislukt");
      }

      // Eindtijd opslaan

      try {
        const tijdResponse = await fetch("/api/opdracht-tijden", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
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

      // Juiste feedback tonen

      setFase("klaar");
    } catch (error) {
      console.error("Fout:", error);
      setFout(FEEDBACK.serverFout);
    } finally {
      setBezig(false);
    }
  }

  /* =================================
     UITDAGING AFRONDEN
  ================================= */

  async function eitjesVeilig() {
    if (fase !== "bezig" || bezig) return;

    if (Date.now() >= deadline) {
      setTijd(0);
      setFase("tijd-voorbij");
      return;
    }

    // Stop de timer

    setTijd(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));

    setFase("bevestigd");

    await slaResultaatOp();
  }

  /* =================================
     OPNIEUW PROBEREN
  ================================= */

  function opnieuw() {
    setTijd(TIJD_LIMIET);
    setDeadline(0);
    setFase("start");
    setFout("");
  }

  return (
    <main className="op" style={kleuren}>
      <div className="opInhoud">
        <p className="opLabel">Opdracht {OPDRACHT_NUMMER} van 5</p>

        <h1 className="opTitel">Red de eitjes!</h1>

        <p className="opPlaats">Kippenkar</p>

        {/* KIKI */}

        {fase === "start" && (
          <>
            <div className="opKiki">
              <Image
                src="/kiki.png"
                alt="Kiki de kip"
                width={90}
                height={90}
                className="opKikiAfbeelding"
              />

              <p className="opBel">
                Mijn eitjes moeten naar een veilige plek. Helpen jullie mij?
              </p>
            </div>

            {/* SPELREGELS */}

            <section className="opEitjesRegels">
              <h2 className="opEitjesRegelsTitel">Zo doen jullie het</h2>

              <ol className="opEitjesStappen">
                <li>Leg één eitje op de lepel.</li>

                <li>Wandel over de lijn naar het kommetje.</li>

                <li>Leg het eitje in de kom.</li>

                <li>Herhaal dit voor alle drie de eitjes.</li>
              </ol>

              <p className="opEitjesTip">
                Valt een eitje of stap je buiten de lijn? Begin met dat eitje
                opnieuw.
              </p>
            </section>
          </>
        )}

        {/* TIMER */}

        {fase !== "klaar" && (
          <section className="opTimerKaart">
            <div
              className={`opTimerCirkel ${
                tijd <= 10 ? "opTimerBijnaKlaar" : ""
              }`}
              style={
                {
                  "--timer-voortgang": `${(tijd / TIJD_LIMIET) * 100}%`,
                } as CSSProperties
              }
            >
              <div className="opTimerBinnen">
                <span
                  className="opTimerGetal"
                  role="timer"
                  aria-label={`${tijd} seconden`}
                >
                  {tijd}
                </span>

                <span className="opTimerEenheid">seconden</span>
              </div>
            </div>

            <div className="opTimerEitjes" aria-hidden="true">
              🥚 🥚 🥚
            </div>

            <p className="opTimerTekst">
              {fase === "tijd-voorbij"
                ? "De tijd is voorbij!"
                : fase === "bevestigd"
                  ? "Alle eitjes zijn veilig!"
                  : "Red alle drie de eitjes!"}
            </p>

            {fase === "bezig" && (
              <p className="opTimerTip">Wandel rustig en blijf op de lijn.</p>
            )}
          </section>
        )}

        {/* STARTKNOP */}

        {fase === "start" && (
          <button type="button" className="knop" onClick={startUitdaging}>
            Start de uitdaging
          </button>
        )}

        {/* KNOP TIJDENS DE UITDAGING */}

        {fase === "bezig" && (
          <button
            type="button"
            className="knop"
            onClick={eitjesVeilig}
            disabled={bezig}
          >
            Alle eitjes zijn veilig!
          </button>
        )}

        {/* TIJD VOORBIJ */}
        {fase === "tijd-voorbij" && (
          <dialog
            ref={meldingRef}
            className="opTimerMelding"
            aria-labelledby="timerMeldingTitel"
            onCancel={(event) => {
              event.preventDefault();
              opnieuw();
            }}
          >
            <div className="opTimerMeldingInhoud">
              <div className="opTimerMeldingIcoon">⏳</div>

              <h2 id="timerMeldingTitel" className="opFeedbackTitel">
                De tijd is voorbij!
              </h2>

              <p className="opFeedbackTekst">
                Leg de eitjes terug in het nest. Jullie kunnen het nog eens
                proberen!
              </p>

              <button
                type="button"
                className="knop"
                onClick={opnieuw}
                autoFocus
              >
                Opnieuw proberen
              </button>
            </div>
          </dialog>
        )}
        {/* FOUTMELDING */}

        {fout && (
          <p className="opFout" role="alert">
            {fout}
          </p>
        )}

        {/* OPSLAAN OF OPNIEUW OPSLAAN */}

        {fase === "bevestigd" && (
          <button
            type="button"
            className="knop"
            onClick={slaResultaatOp}
            disabled={bezig}
          >
            {bezig ? "Even wachten…" : "Opnieuw opslaan"}
          </button>
        )}

        {/* JUISTE FEEDBACK */}

        {fase === "klaar" && (
          <OpdrachtFeedback
            juist={true}
            symbool="🪺"
            symboolNaam="het nest"
            volgendeHref="/locatie/4"
            onOpnieuw={opnieuw}
          />
        )}

        {/* TERUG NAAR DE ROUTE */}

        {fase !== "klaar" && fase !== "bevestigd" && (
          <Link href="/locatie/3" className="knopSecundair">
            Terug naar de route
          </Link>
        )}
      </div>
    </main>
  );
}
