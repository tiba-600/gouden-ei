import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="home">
      <div className="homeInhoud">
        <p className="homeLabel">Speurtocht · 5 opdrachten</p>

        <h1 className="homeTitel">Het mysterie van het Gouden Ei</h1>

        <div className="homeKiki">
          <Image
            src="/kiki.png"
            alt="Kiki de kip met haar gouden ei"
            width={280}
            height={280}
            priority
            className="homeKikiAfbeelding"
          />
        </div>

        <p className="homeTekst">
          Kiki de kip is haar gouden ei kwijt. Help jij haar zoeken?
        </p>

        <Link href="/registratie" className="knop">
          Start het avontuur →
        </Link>

        <p className="homeOuders">
          Voor kinderen van 6 tot 10 jaar, samen met een volwassene.
        </p>
      </div>
    </main>
  );
}
