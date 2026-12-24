import Image from "next/image";
import Link from "next/link";
import "./style.css";

const haltes = [
  {
    nummer: 1,
    naam: "Varkensstal",
    opdracht: "Luister naar de dieren",
  },
  {
    nummer: 2,
    naam: "Koestal",
    opdracht: "Volg de pootafdrukken",
  },
  {
    nummer: 3,
    naam: "Kippenkar",
    opdracht: "Red de eitjes!",
  },
  {
    nummer: 4,
    naam: "Boomgaard",
    opdracht: "Maak Kiki weer compleet!",
  },
  {
    nummer: 5,
    naam: "Moestuin",
    opdracht: "Voel en ontdek!",
  },
];

export default function VertrekpuntPage() {
  return (
    <main className="vertrek">
      <div className="vertrekInhoud">

        {/* Titel */}

        <h1 className="vertrekTitel">
          Hier begint jullie avontuur!
        </h1>

        {/* Vertrekpunt */}

        <section className="vertrekKaart">

          <p className="vertrekLabel">
            Vertrekpunt
          </p>

          <h2 className="vertrekPlaats">
            Poortgebouw
          </h2>

          {/* <span className="vertrekNummer">
            Nummer 14 op de plattegrond
          </span> */}

          <Image
            src="/poortgebouw.jpg"
            alt="Het poortgebouw van de Huysmanhoeve"
            width={600}
            height={400}
            className="vertrekFoto"
            priority
          />

          <p className="vertrekUitleg">
            Zorg dat jullie bij het poortgebouw staan
            en een plattegrond van het terrein mee hebben.
          </p>

        </section>

        {/* Kiki */}

        <div className="vertrekKiki">

          <Image
            src="/kiki.png"
            alt="Kiki de kip"
            width={90}
            height={90}
            className="vertrekKikiAfbeelding"
          />

          <p className="vertrekBel">
            Klaar? Onze eerste halte is de varkensstal.
            Daar begint de zoektocht naar mijn gouden ei!
          </p>

        </div>

        {/* Routeoverzicht */}

        <section className="vertrekRoute">

          <h2 className="vertrekRouteTitel">
            Jullie route
          </h2>

          <p className="vertrekRouteUitleg">
            Volg de haltes in deze volgorde.
          </p>

          <ol className="vertrekHaltes">

            {/* Startpunt */}

            <li className="vertrekHalte">

              <div
                className="vertrekHalteIcoon vertrekStart"
                aria-hidden="true"
              >
                🚩
              </div>

              <div className="vertrekHalteInhoud">

                <h3>Poortgebouw</h3>
{/* 
                <p>Vertrekpunt · Nummer 14</p> */}

              </div>

            </li>

            {/* De vijf opdrachten */}

            {haltes.map((halte) => (

              <li
                key={halte.nummer}
                className="vertrekHalte"
              >

                <div className="vertrekHalteIcoon">
                  {halte.nummer}
                </div>

                <div className="vertrekHalteInhoud">

                  <h3>{halte.naam}</h3>

                  <p>{halte.opdracht}</p>

                </div>

              </li>

            ))}

            {/* Finale */}

            <li className="vertrekHalte">

              <div
                className="vertrekHalteIcoon vertrekFinale"
                aria-hidden="true"
              >
                🏆
              </div>

              <div className="vertrekHalteInhoud">

                <h3>Poortgebouw</h3>

                <p>De finale: zoek de schatkist</p>

              </div>

            </li>

          </ol>

        </section>

        {/* Primaire knop */}

        <Link
          href="/locatie/1"
          className="knop"
        >
          Start de zoektocht
        </Link>

        {/* Secundaire knop */}

        <Link
          href="/verhaal"
          className="knopSecundair"
        >
          Terug naar het verhaal
        </Link>

      </div>
    </main>
  );
}