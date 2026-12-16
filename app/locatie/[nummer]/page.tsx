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
    titel: "Luister naar de dieren",
    plaats: "Varkensstal",
    kaartnummer: null,
    symbool: "🐔",
    plaatje: "🐷",
    foto: "/plek-varkensstal.jpg",
    kiki: "Kom, we gaan naar de varkensstal. Daar hoor ik iets!",
    opdracht:
      "Zoek de houten doos met 4 gekleurde knoppen. Druk op de knoppen en luister goed!",
    knop: "Ik ben bij de doos!",
    kleur: "#f7941d",
    kleurLicht: "#ffeccf",
  },
  {
    nummer: 2,
    titel: "Volg de pootafdrukken",
    plaats: "Koestal",
    kaartnummer: null,
    symbool: "🐾",
    plaatje: "🐾",
    foto: "/plek-koestal.jpg",
    kiki: "Goed gedaan! Nu naar de koestal. Daar liep iemand over het pad!",
    opdracht:
      "Zoek de 3 bordjes met pootafdrukken. Kijk goed naar de afdrukken!",
    knop: "Ik ben bij de bordjes!",
    kleur: "#4a90c2",
    kleurLicht: "#dcecf7",
  },
  {
    nummer: 3,
    titel: "Zoek het nest!",
    plaats: "Kippenkar",
    kaartnummer: null,
    symbool: "🪺",
    plaatje: "🐔",
    foto: "/plek-kippenkar.jpg",
    kiki: "Kunnen jullie mijn nest vinden en de eitjes tellen?",
    opdracht:
      "Zoek het nest bij de kippenkar. Tel de eitjes in het nest en duid het juiste antwoord aan.",
    knop: "Ik ben bij de kippenkar!",
    kleur: "#e86f6f",
    kleurLicht: "#fbe0e0",
  },
  {
    nummer: 4,
    titel: "Zoek de veer",
    plaats: "Boomgaard",
    kaartnummer: null,
    symbool: "🪶",
    plaatje: "🌳",
    foto: "/plek-boomgaard.jpg",
    kiki: "Wat een mooi nest! Nu naar de boomgaard. Daar ligt een veer.",
    opdracht: "Zoek het bord met 3 veren. Welke veer is wit, zoals Kiki?",
    knop: "Ik ben bij de bomen!",
    kleur: "#8f6fc4",
    kleurLicht: "#eae2f6",
  },
    {
    nummer: 5,
    titel: "De voeldoos",
    plaats: "Moestuin",
    kaartnummer: null,
    symbool: "🥚",
    plaatje: "🥕",
    foto: "/plek-moestuin.webp",
    kiki: "Bijna klaar! In de moestuin is nog één geheim.",
    opdracht:
      "Zoek de voeldoos. Steek je hand erin zonder te kijken en voel wat erin zit.",
    knop: "Ik ben bij de voeldoos!",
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
