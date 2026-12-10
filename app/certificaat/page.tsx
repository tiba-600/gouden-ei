"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FEEDBACK } from "../../lib/feedback";

type Kind = {
  naam: string;
  leeftijd: string;
};

const SYMBOLEN = ["🐔", "🐾", "🪺", "🪶", "🥚"];

function maakDatum() {
  return new Date().toLocaleDateString("nl-BE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Tekent het certificaat op een canvas en geeft een PNG-bestand terug
async function tekenCertificaat(
  naam: string,
  datum: string,
): Promise<Blob | null> {
  const lettertype = getComputedStyle(document.body).fontFamily;
  await document.fonts.load(`700 80px ${lettertype}`);
  await document.fonts.ready;

  const breedte = 1200;
  const hoogte = 1600;

  const canvas = document.createElement("canvas");
  canvas.width = breedte;
  canvas.height = hoogte;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const midden = breedte / 2;

  // Achtergrond en dubbele rand
  ctx.fillStyle = "#f7f1e6";
  ctx.fillRect(0, 0, breedte, hoogte);

  ctx.strokeStyle = "#a8bd85";
  ctx.lineWidth = 16;
  ctx.strokeRect(50, 50, breedte - 100, hoogte - 100);
  ctx.lineWidth = 5;
  ctx.strokeRect(80, 80, breedte - 160, hoogte - 160);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#294b3b";

  // Versiering bovenaan
  ctx.font = "90px sans-serif";
  ctx.fillText("🌿 ⭐ 🌿", midden, 235);

  ctx.font = `700 46px ${lettertype}`;
  ctx.fillText("HUYSMANHOEVE", midden, 320);

  ctx.font = `700 150px ${lettertype}`;
  ctx.fillText("Certificaat", midden, 475);

  ctx.font = `500 52px ${lettertype}`;
  ctx.fillText("van een echte gouden-ei-speurneus", midden, 555);

  ctx.font = "130px sans-serif";
  ctx.fillText("🐔 🥚 ✨", midden, 730);

  ctx.font = `500 48px ${lettertype}`;
  ctx.fillText("Dit certificaat wordt met trots uitgereikt aan", midden, 845);

  // Naam: groot, maar kleiner als hij niet past
  let grootte = 150;
  ctx.fillStyle = "#e08a10";
  ctx.font = `700 ${grootte}px ${lettertype}`;
  while (ctx.measureText(naam).width > breedte - 220 && grootte > 50) {
    grootte -= 6;
    ctx.font = `700 ${grootte}px ${lettertype}`;
  }
  ctx.fillText(naam, midden, 1010);

  ctx.fillStyle = "#294b3b";
  ctx.font = `500 46px ${lettertype}`;
  ctx.fillText("Jij hebt Kiki geholpen om haar", midden, 1115);
  ctx.fillText("gouden ei terug te vinden!", midden, 1175);

  // De vijf symbolen
  ctx.font = "90px sans-serif";
  SYMBOLEN.forEach((symbool, i) => {
    ctx.fillText(symbool, midden + (i - 2) * 150, 1300);
  });

  ctx.font = `700 44px ${lettertype}`;
  ctx.fillText("Het mysterie van het Gouden Ei", midden, 1385);

  ctx.font = `500 40px ${lettertype}`;
  ctx.fillText(datum, midden, 1440);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export default function CertificaatPage() {
  const [namen, setNamen] = useState<string[]>([]);
  const [datum, setDatum] = useState("");
  const [bezigIndex, setBezigIndex] = useState<number | null>(null);
  const [fout, setFout] = useState("");

  // Namen en datum bestaan alleen in de browser, dus we lezen ze na het laden
  useEffect(() => {
    // We wachten heel even, dan staan de gegevens pas in de browser klaar
    const timer = setTimeout(() => {
      setDatum(maakDatum());

      try {
        const opgeslagen = sessionStorage.getItem("gouden-ei-kinderen");
        if (opgeslagen) {
          const kinderen: Kind[] = JSON.parse(opgeslagen);
          const lijst = kinderen.map((k) => k.naam.trim()).filter(Boolean);
          setNamen(lijst.length > 0 ? lijst : ["Speurneus"]);
          return;
        }
      } catch {
        // Geen namen gevonden: we gebruiken een standaardnaam
      }

      setNamen(["Speurneus"]);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  async function download(naam: string, index: number) {
    if (bezigIndex !== null) return;

    setBezigIndex(index);
    setFout("");

    try {
      const blob = await tekenCertificaat(naam, datum);
      if (!blob) throw new Error("Certificaat maken mislukt");

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const bestandsnaam = naam.replace(/[^a-zA-Z0-9]+/g, "-");

      link.href = url;
      link.download = `certificaat-${bestandsnaam}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Downloadfout:", error);
      setFout(FEEDBACK.serverFout);
    } finally {
      setBezigIndex(null);
    }
  }

  function nieuwSpel() {
    sessionStorage.removeItem("gouden-ei-kinderen");
    sessionStorage.removeItem("gouden-ei-session-id");
  }

  return (
    <main className="cert">
      <div className="certInhoud">
        <p className="certLabel">Het avontuur is voltooid</p>

        <h1 className="certTitel">Jullie zijn echte speurneuzen!</h1>

        <div className="certKiki">
          <Image
            src="/kiki.png"
            alt="Kiki de kip"
            width={90}
            height={90}
            className="certKikiAfbeelding"
            priority
          />
          <p className="certBel">
            Dankjewel! Iedereen krijgt een certificaat. 💛
          </p>
        </div>

        {namen.map((naam, index) => (
          <article className="certKaart" key={`${naam}-${index}`}>
            <p className="certVersiering" aria-hidden="true">
              🌿 ⭐ 🌿
            </p>
            <p className="certPlaats">Huysmanhoeve</p>
            <h2 className="certKaartTitel">Certificaat</h2>
            <p className="certOndertitel">van een echte gouden-ei-speurneus</p>

            <p className="certPlaatjes" aria-hidden="true">
              🐔 🥚 ✨
            </p>

            <p className="certTekst">
              Dit certificaat wordt met trots uitgereikt aan
            </p>
            <p className="certNaam">{naam}</p>

            <p className="certTekst">
              Jij hebt Kiki geholpen om haar gouden ei terug te vinden!
            </p>

            <p className="certSymbolen" aria-hidden="true">
              {SYMBOLEN.join(" ")}
            </p>

            <p className="certDatum">
              Het mysterie van het Gouden Ei
              <br />
              {datum}
            </p>

            <button
              type="button"
              className="knop"
              onClick={() => download(naam, index)}
              disabled={bezigIndex !== null}
            >
              {bezigIndex === index
                ? "Even wachten…"
                : `⬇️ Download certificaat van ${naam}`}
            </button>
          </article>
        ))}

        {fout && (
          <p className="certFout" role="alert">
            {fout}
          </p>
        )}

        <Link href="/" className="terugLink" onClick={nieuwSpel}>
          ← Opnieuw beginnen
        </Link>
      </div>
    </main>
  );
}
