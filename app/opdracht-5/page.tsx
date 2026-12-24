"use client";

import { useState, useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OpdrachtFeedback from "../components/OpdrachtFeedback";
import { FEEDBACK } from "../../lib/feedback";


const OPDRACHT_NUMMER = 5;

const GEHEIME_CIJFERS = [2, 4, 6];
const CIJFERS = [1, 2, 3, 4, 5, 6];

const JUISTE_ANTWOORD = "ei";

const kleuren = {
  "--accent": "#4fa05f",
  "--accent-licht": "#dcf0e0",
} as CSSProperties;

export default function Opdracht5Page() {
  const router = useRouter();

  const [gevonden, setGevonden] = useState<number[]>([]);
  const [melding, setMelding] = useState<
    "juist" | "fout" | null
  >(null);

  const [gecontroleerd, setGecontroleerd] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  const meldingRef = useRef<HTMLDialogElement>(null);

  const allesGevonden =
    gevonden.length === GEHEIME_CIJFERS.length;

  const resterend =
    GEHEIME_CIJFERS.length - gevonden.length;

  const voortgang =
    (gevonden.length / GEHEIME_CIJFERS.length) * 100;

  /* ==============================
     CENTRALE FEEDBACK OPENEN
  ============================== */

  useEffect(() => {
    if (
      melding &&
      meldingRef.current &&
      !meldingRef.current.open
    ) {
      meldingRef.current.showModal();
    }
  }, [melding]);

  /* ==============================
     CIJFER DIRECT CONTROLEREN
  ============================== */

  function controleerCijfer(cijfer: number) {
    if (
      bezig ||
      melding ||
      gecontroleerd ||
      allesGevonden ||
      gevonden.includes(cijfer)
    ) {
      return;
    }

    // Verkeerd cijfer

    if (!GEHEIME_CIJFERS.includes(cijfer)) {
      setMelding("fout");
      return;
    }

    // Juist cijfer toevoegen

    const nieuweGevonden = [...gevonden, cijfer];

    setGevonden(nieuweGevonden);

    // Alle eitjes gevonden

    if (
      nieuweGevonden.length === GEHEIME_CIJFERS.length
    ) {
      void opdrachtAfronden();
      return;
    }

    // Positieve feedback bij een juist eitje

    setMelding("juist");
  }

  /* ==============================
     OPDRACHT OPSLAAN IN SUPABASE
  ============================== */

  async function opdrachtAfronden() {
    if (bezig || gecontroleerd) return;

    const sessionId = Number(
      sessionStorage.getItem("gouden-ei-session-id")
    );

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      router.push("/registratie");
      return;
    }

    setBezig(true);
    setFout("");

    try {
      // Stap 1: antwoord opslaan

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
          }
        );

        if (!tijdResponse.ok) {
          const tijdFout = await tijdResponse
            .json()
            .catch(() => null);

          console.warn(
            "Eindtijd kon niet worden opgeslagen:",
            tijdFout
          );
        }
      } catch (tijdFout) {
        console.warn(
          "Probleem bij tijdregistratie:",
          tijdFout
        );
      }

      // Stap 3: succes tonen

      setGecontroleerd(true);

    } catch (error) {
      console.error("Fout:", error);
      setFout(FEEDBACK.serverFout);

    } finally {
      setBezig(false);
    }
  }

  /* ==============================
     FEEDBACK SLUITEN
  ============================== */

  function sluitMelding() {
    meldingRef.current?.close();
    setMelding(null);
  }

  /* ==============================
     OPDRACHT HERSTARTEN
  ============================== */

  function opnieuw() {
    meldingRef.current?.close();

    setGevonden([]);
    setMelding(null);
    setGecontroleerd(false);
    setFout("");
  }

  return (
    <main className="op" style={kleuren}>
      <div className="opInhoud">

        {/* Opdrachtinformatie */}

        <p className="opLabel">
          Opdracht {OPDRACHT_NUMMER} van 5
        </p>

        <h1 className="opTitel">
          Voel en ontdek!
        </h1>

        <p className="opPlaats">
          Moestuin
        </p>

        {/* Instructies */}

        <section className="opUitleg opVoelUitleg">

          <h2>Wat moeten jullie doen?</h2>

          <ol>
            <li>
              Zoek een eitje in de doos zonder te kijken.
            </li>

            <li>
              Voel het cijfer en druk op het juiste cijfer
              op het scherm.
            </li>

            <li>
              Leg een juist eitje apart. Leg de andere
              voorwerpen en verkeerde eitjes terug in de doos.
            </li>
          </ol>

        </section>

        {/* Kiki */}

        <div className="opKiki">

          <Image
            src="/kiki.png"
            alt="Kiki de kip"
            width={90}
            height={90}
            className="opKikiAfbeelding"
          />

          <p className="opBel">
            Jullie zijn bijna bij mijn gouden ei!
          </p>

        </div>

        {/* De drie geheime eitjes */}

        <section className="opVoelKaart">

          <h2 className="opVoelTitel">
            Zoek deze drie eitjes
          </h2>

          <div className="opVoelEitjes">

            {GEHEIME_CIJFERS.map((cijfer) => {
              const isGevonden = gevonden.includes(cijfer);

              return (
                <div
                  key={cijfer}
                  className="opVoelEiGroep"
                >

                  <div
                    className={`opVoelEi ${
                      isGevonden
                        ? "opVoelEiGevonden"
                        : ""
                    }`}
                    aria-label={
                      isGevonden
                        ? `Eitje ${cijfer} gevonden`
                        : `Zoek eitje ${cijfer}`
                    }
                  >
                    <span>{cijfer}</span>

                    {isGevonden && (
                      <span
                        className="opVoelVink"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                    )}

                  </div>

                </div>
              );
            })}

          </div>

          {/* Voortgangsbalk */}

          <div
            className="opVoelVoortgang"
            role="progressbar"
            aria-label="Gevonden eitjes"
            aria-valuemin={0}
            aria-valuemax={GEHEIME_CIJFERS.length}
            aria-valuenow={gevonden.length}
          >

            <div
              className="opVoelVoortgangBalk"
              style={{ width: `${voortgang}%` }}
            />

          </div>

          <p
            className="opVoelVoortgangTekst"
            aria-live="polite"
          >
            {gevonden.length} van 3 eitjes gevonden
          </p>

        </section>

        {/* Cijfers kiezen */}

        {!allesGevonden && !gecontroleerd && (

          <section className="opVoelKeuzes">

            <h2 className="opVoelVraag">
              Welk cijfer heb je gevoeld?
            </h2>

            <p className="opVoelKeuzeUitleg">
              Druk op het cijfer van jouw eitje.
            </p>

            <div
              className="opVoelCijfers"
              role="group"
              aria-label="Kies het gevonden cijfer"
            >

              {CIJFERS.map((cijfer) => {
                const isGevonden = gevonden.includes(cijfer);

                return (
                  <button
                    key={cijfer}
                    type="button"
                    className={`opVoelCijfer ${
                      isGevonden
                        ? "opVoelCijferGevonden"
                        : ""
                    }`}
                    aria-label={
                      isGevonden
                        ? `Cijfer ${cijfer} al gevonden`
                        : `Cijfer ${cijfer}`
                    }
                    disabled={
                      isGevonden ||
                      bezig ||
                      melding !== null
                    }
                    onClick={() =>
                      controleerCijfer(cijfer)
                    }
                  >
                    {cijfer}

                    {isGevonden && (
                      <span
                        className="opVoelCijferVink"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                    )}

                  </button>
                );
              })}

            </div>

          </section>

        )}

        {/* Bezig met opslaan */}

        {bezig && (
          <p className="opVoelBezig" role="status">
            Even wachten…
          </p>
        )}

        {/* Serverfout */}

        {fout && (
          <>
            <p className="opFout" role="alert">
              {fout}
            </p>

            {allesGevonden && !gecontroleerd && (
              <button
                type="button"
                className="knop"
                onClick={opdrachtAfronden}
                disabled={bezig}
              >
                Opnieuw opslaan
              </button>
            )}
          </>
        )}

        {/* Successcherm */}

        {gecontroleerd && (
          <OpdrachtFeedback
            juist={true}
            symbool="🥚"
            symboolNaam="het ei"
            volgendeHref="/finale"
            volgendeTekst="Zoek de schatkist"
            onOpnieuw={opnieuw}
          />
        )}

        {/* Terug naar route */}

        {!gecontroleerd && (
          <Link
            href="/locatie/5"
            className="knopSecundair"
          >
            Terug naar de route
          </Link>
        )}

        {/* ==============================
            CENTRALE FEEDBACK
        ============================== */}

        {melding && (

          <dialog
            ref={meldingRef}
            className={`opVoelMelding ${
              melding === "juist"
                ? "opVoelMeldingJuist"
                : "opVoelMeldingFout"
            }`}
            aria-labelledby="voelMeldingTitel"
            aria-describedby="voelMeldingTekst"
            onCancel={(event) => {
              event.preventDefault();
              sluitMelding();
            }}
          >

            <div className="opVoelMeldingInhoud">

              {/* Positieve feedback */}

              {melding === "juist" ? (

                <>
                  <div
                    className="opVoelSuccesIcoon"
                    aria-hidden="true"
                  >
                    ✓
                  </div>

                  <h2 id="voelMeldingTitel">
                    Goed gevoeld!
                  </h2>

                  <p id="voelMeldingTekst">
                    Leg het eitje apart.
                    {resterend === 1
                      ? " Nog één eitje te gaan!"
                      : " Nog twee eitjes te gaan!"}
                  </p>

                  <button
                    type="button"
                    className="knop"
                    onClick={sluitMelding}
                  >
                    {resterend === 1
                      ? "Zoek het laatste eitje"
                      : "Zoek het volgende eitje"}
                  </button>
                </>

              ) : (

                /* Negatieve feedback */

                <>
                  <Image
                    src="/kiki.png"
                    alt="Kiki de kip"
                    width={90}
                    height={90}
                    className="opVoelMeldingKiki"
                  />

                  <h2 id="voelMeldingTitel">
                    Bijna!
                  </h2>

                  <p id="voelMeldingTekst">
                    Dit is niet het juiste eitje.
                    Leg het terug in de doos en probeer opnieuw!
                  </p>

                  <button
                    type="button"
                    className="knop"
                    onClick={sluitMelding}
                  >
                    Opnieuw proberen
                  </button>
                </>

              )}

            </div>

          </dialog>

        )}

      </div>
    </main>
  );
}