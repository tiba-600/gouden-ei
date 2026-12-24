import Image from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import StartOpdrachtKnop from "./StartOpdrachtKnop";
import "./locatie.css";

// Oplossing voor Next.js 16
export const instant = false;

type Locatie = {
  nummer: number;
  titel: string;
  plaats: string;
  kaartnummer: number | null;
  symbool: string;
  plaatje: string; // groot plaatje, tot je een echte foto hebt
  foto: string | null; // bijv. "/plek-varkensstal.jpg" (in de map public)
  kiki: string;
  opdracht: string;
  knop: string;
  kleur: string;
  kleurLicht: string;
};

const locaties: Locatie[] = [
  {
    nummer: 1,
    titel: "Naar de varkensstal!",
    plaats: "Varkensstal",
    kaartnummer: null,
    symbool: "🐔",
    plaatje: "🐷",
    foto: "/plek-varkensstal.jpg",
    kiki: "Kom, we gaan samen naar onze eerste halte!",
    opdracht: "Kijk naar de foto en zoek de varkensstal.",
    knop: "Ik ben bij de varkensstal!",
    kleur: "#f7941d",
    kleurLicht: "#ffeccf",
  },
  {
    nummer: 2,
    titel: "Naar de koestal!",
    plaats: "Koestal",
    kaartnummer: null,
    symbool: "🐾",
    plaatje: "🐾",
    foto: "/plek-koestal.jpg",
    kiki: "Goed gedaan! Kom, we wandelen verder!",
    opdracht: "Kijk naar de foto en zoek de koestal.",
    knop: "Ik ben bij de koestal!",
    kleur: "#4a90c2",
    kleurLicht: "#dcecf7",
  },
  {
    nummer: 3,
    titel: "Naar de kippenkar!",
    plaats: "Kippenkar",
    kaartnummer: null,
    symbool: "🪺",
    plaatje: "🐔",
    foto: "/plek-kippenkar.jpg",
    kiki: "Wat zijn jullie goede speurders! Op naar de volgende halte!",
    opdracht: "Kijk naar de foto en zoek de kippenkar.",
    knop: "Ik ben bij de kippenkar!",
    kleur: "#e86f6f",
    kleurLicht: "#fbe0e0",
  },
  {
    nummer: 4,
    titel: "Naar de boomgaard!",
    plaats: "Boomgaard",
    kaartnummer: null,
    symbool: "🪶",
    plaatje: "🌳",
    foto: "/plek-boomgaard.jpg",
    kiki: "Goed gedaan! Kom, we wandelen verder!",
    opdracht: "Kijk naar de foto en zoek de boomgaard.",
    knop: "Ik ben bij de boomgaard!",
    kleur: "#8f6fc4",
    kleurLicht: "#eae2f6",
  },
  {
    nummer: 5,
    titel: "Naar de moestuin!",
    plaats: "Moestuin",
    kaartnummer: null,
    symbool: "🥚",
    plaatje: "🥕",
    foto: "/plek-moestuin.webp",
    kiki: "Bijna klaar! Nog één halte te gaan!",
    opdracht: "Kijk naar de foto en zoek de moestuin.",
    knop: "Ik ben bij de moestuin!",
    kleur: "#4fa05f",
    kleurLicht: "#dcf0e0",
  },
];
// De vijf locatiepagina's
export function generateStaticParams() {
  return locaties.map((item) => ({ nummer: String(item.nummer) }));
}

export default async function LocatiePage({
  params,
}: {
  params: Promise<{ nummer: string }>;
}) {
  const { nummer } = await params;

  const locatie = locaties.find((item) => String(item.nummer) === nummer);

  if (!locatie) {
    notFound();
  }

  const kleuren = {
    "--accent": locatie.kleur,
    "--accent-licht": locatie.kleurLicht,
  } as CSSProperties;

  return (
    <main className="loc" style={kleuren}>
      <div className="locInhoud">
        {/* Voortgang: wat is klaar, waar ben ik, wat komt nog */}
        <ol
          className="locVoortgang"
          aria-label={`Opdracht ${locatie.nummer} van ${locaties.length}`}
        >
          {locaties.map((item) => {
            const klaar = item.nummer < locatie.nummer;
            const huidig = item.nummer === locatie.nummer;
            return (
              <li
                key={item.nummer}
                className={
                  klaar
                    ? "locStap locStapKlaar"
                    : huidig
                      ? "locStap locStapHuidig"
                      : "locStap"
                }
              >
                {klaar ? item.symbool : item.nummer}
              </li>
            );
          })}
        </ol>

        <p className="locLabel">
          Opdracht {locatie.nummer} van {locaties.length}
        </p>

        <h1 className="locTitel">{locatie.titel}</h1>

        {/* Kiki praat */}
        <div className="locKiki">
          <Image
            src="/kiki.png"
            alt="Kiki de kip"
            width={90}
            height={90}
            className="locKikiAfbeelding"
            priority
          />
          <p className="locBel">{locatie.kiki}</p>
        </div>

        {/* Waar moet ik heen? */}
        <section className="locKaart">
          <p className="locGaNaar">Ga naar</p>
          <h2 className="locPlaats">{locatie.plaats}</h2>

          <div className="locFoto">
            {locatie.foto ? (
              <Image
                src={locatie.foto}
                alt={`Foto van de ${locatie.plaats}`}
                fill
                sizes="430px"
                className="locFotoAfbeelding"
              />
            ) : (
              <span className="locFotoPlaatje" aria-hidden="true">
                {locatie.plaatje}
              </span>
            )}
          </div>

          {locatie.kaartnummer !== null ? (
            <div className="locKaartnummer">
              <span className="locKaartnummerGetal">{locatie.kaartnummer}</span>
              <span className="locKaartnummerTekst">
                Zoek dit nummer op jullie papieren plattegrond.
              </span>
            </div>
          ) : (
            <p className="locKaartnummerTekst">
              Zoek de {locatie.plaats.toLowerCase()} op het terrein.
            </p>
          )}
        </section>

        {/* Wat moet ik doen? */}
        <section className="locOpdracht">
          <p className="locOpdrachtLabel">Jullie opdracht</p>
          <p className="locOpdrachtTekst">{locatie.opdracht}</p>
        </section>

        <StartOpdrachtKnop nummer={locatie.nummer} tekst={locatie.knop} />
      </div>
    </main>
  );
}
