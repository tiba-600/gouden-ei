"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Kind = {
  naam: string;
  leeftijd: string;
};

function maakNamenTekst(namen: string[]) {
  if (namen.length === 0) return "avonturier";
  if (namen.length === 1) return namen[0];
  return `${namen.slice(0, -1).join(", ")} en ${namen[namen.length - 1]}`;
}

export default function VerhaalPage() {
  const [stap, setStap] = useState(0);
  const [namen, setNamen] = useState<string[]>([]);

  // De namen staan in de browser, dus we lezen ze pas na het laden
  useEffect(() => {
    // De namen staan in de browser, dus we lezen ze pas na het laden
    const timer = setTimeout(() => {
      try {
        const opgeslagen = sessionStorage.getItem("gouden-ei-kinderen");
        if (opgeslagen) {
          const kinderen: Kind[] = JSON.parse(opgeslagen);
          setNamen(kinderen.map((kind) => kind.naam.trim()).filter(Boolean));
        }
      } catch {
        // Geen namen gevonden: we gebruiken "avonturier"
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);
  const namenTekst = maakNamenTekst(namen);

  const schermen = [
    {
      label: "Wie?",
      tekst: (
        <>
          <p>Hoi {namenTekst}! 👋</p>
          <p>Ik ben Kiki de kip. Ik pas op een gouden ei.</p>
        </>
      ),
    },
    {
      label: "Waarom?",
      tekst: (
        <>
          <p>Maar er kwam een grote storm! ⛈️</p>
          <p>
            De boer heeft mijn ei veilig verstopt in een schatkist. Maar het
            briefje met de plek is kwijt!
          </p>
        </>
      ),
    },
    {
      label: "Hoe?",
      tekst: (
        <>
          <p>Help je mij? 🔍</p>
          <p>
            Los 5 opdrachten op. Na elke opdracht krijg je een symbool. Met alle
            5 symbolen open je de schatkist!
          </p>
        </>
      ),
    },
  ];

  const scherm = schermen[stap];
  const isLaatste = stap === schermen.length - 1;

  return (
    <main className="vh">
      <div className="vhInhoud">
        <div
          className="vhStippen"
          role="img"
          aria-label={`Scherm ${stap + 1} van ${schermen.length}`}
        >
          {schermen.map((_, i) => (
            <span
              key={i}
              className={i === stap ? "vhStip vhStipActief" : "vhStip"}
            />
          ))}
        </div>

        <p className="vhLabel">{scherm.label}</p>

        <Image
          src="/kiki.png"
          alt="Kiki de kip met haar gouden ei"
          width={220}
          height={220}
          className="vhKiki"
          priority
        />

        <section className="vhBel" key={stap} aria-live="polite">
          {scherm.tekst}

          {isLaatste && (
            <div
              className="vhSymbolen"
              aria-label="Je gaat 5 symbolen verzamelen"
            >
              {[1, 2, 3, 4, 5].map((nummer) => (
                <span key={nummer} className="vhSymbool">
                  ?
                </span>
              ))}
            </div>
          )}
        </section>

        <div className="vhKnoppen">
          {isLaatste ? (
            // <Link href="/route" className="knop">
            <Link href="/locatie/1" className="knop">
              Ja, wij helpen Kiki! →
            </Link>
          ) : (
            <button
              type="button"
              className="knop"
              onClick={() => setStap(stap + 1)}
            >
              Verder →
            </button>
          )}

          {stap === 0 ? (
            <Link href="/registratie" className="terugLink">
              ← Terug
            </Link>
          ) : (
            <button
              type="button"
              className="terugLink vhVorige"
              onClick={() => setStap(stap - 1)}
            >
              ← Vorige
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
