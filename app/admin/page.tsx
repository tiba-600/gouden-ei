import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "../../lib/supabase/server";
import { supabase as database } from "../../lib/supabase";
import LogoutButton from "./logout-button";
import DashboardFilters from "./dashboard-filters";

type ZoekParameters = {
  datum?: string;
  leeftijd?: string;
  locatie?: string;
};

const opdrachten = [
  { nummer: 1, naam: "Luister goed", plaats: "Varkensstal" },
  { nummer: 2, naam: "Welke pootafdruk", plaats: "Dreven" },
  { nummer: 3, naam: "Tel de eitjes", plaats: "Kippenkar" },
  { nummer: 4, naam: "Zoek de veer", plaats: "Boomgaard" },
  { nummer: 5, naam: "Voel in de doos", plaats: "Moestuin" },
];

const opdrachtLocaties = opdrachten.map((opdracht) => opdracht.plaats);

function formatteerDuur(seconden: number) {
  const totaal = Math.round(seconden);
  const minuten = Math.floor(totaal / 60);
  const restSeconden = totaal % 60;

  if (minuten === 0) {
    return `${restSeconden} sec`;
  }

  return `${minuten} min ${restSeconden} sec`;
}

function procent(deel: number, geheel: number) {
  return geheel === 0 ? 0 : Math.round((deel / geheel) * 100);
}

function scoreKlasse(waarde: number | null) {
  if (waarde === null) return "admScore";
  if (waarde >= 70) return "admScore admScoreGoed";
  if (waarde >= 40) return "admScore admScoreMidden";
  return "admScore admScoreLaag";
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<ZoekParameters>;
}) {
  return (
    <Suspense fallback={<p className="admLaden">Dashboard laden...</p>}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminContent({
  searchParams,
}: {
  searchParams: Promise<ZoekParameters>;
}) {
  await connection();

  const { datum = "", leeftijd = "", locatie = "" } = await searchParams;

  const gekozenLeeftijd = ["6", "7", "8", "9", "10"].includes(leeftijd)
    ? Number(leeftijd)
    : null;

  // 1. Controleren of de medewerker is ingelogd
  const auth = await createClient();

  const { data: userData, error: authError } = await auth.auth.getUser();

  if (authError || !userData.user) {
    redirect("/admin/login");
  }

  // 2. Beheerdersrechten controleren
  const { data: beheerder, error: beheerFout } = await database
    .from("admins")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (beheerFout) {
    throw new Error("Beheerderscontrole mislukt.");
  }

  if (!beheerder) {
    return (
      <main className="adm">
        <div className="admInhoud">
          <h1 className="admTitel">Geen toegang 🔒</h1>
          <p className="admIntro">Je bent geen beheerder.</p>
        </div>
      </main>
    );
  }

  // 3. Bezoekerssessies ophalen
  const { data: sessies, error: sessieFout } = await database
    .from("sessions")
    .select(
      "id, status, aantal_kinderen, huidige_opdracht, leeftijden, created_at, completed_at",
    );

  // 4. Antwoorden ophalen
  const { data: interacties, error: interactieFout } = await database
    .from("interacties")
    .select("id, session_id, opdracht_nummer, antwoord, is_correct, locatie");

  // 5. Start- en eindtijden ophalen
  const { data: opdrachtTijden, error: tijdenFout } = await database
    .from("opdracht_tijden")
    .select("session_id, opdracht_nummer, gestart_op, afgerond_op");

  if (sessieFout || interactieFout || tijdenFout) {
    console.error("Sessions fout:", sessieFout?.message);
    console.error("Interacties fout:", interactieFout?.message);
    console.error("Tijden fout:", tijdenFout?.message);

    throw new Error("Bezoekersgegevens ophalen mislukt.");
  }

  // 6. Datum controleren
  const datumGeldig =
    /^\d{4}-\d{2}-\d{2}$/.test(datum) &&
    !Number.isNaN(new Date(`${datum}T12:00:00Z`).getTime());

  // Datum omzetten naar Belgische tijd
  function datumInBelgie(waarde: string) {
    const delen = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Brussels",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(waarde));

    const jaar = delen.find((deel) => deel.type === "year")?.value;
    const maand = delen.find((deel) => deel.type === "month")?.value;
    const dag = delen.find((deel) => deel.type === "day")?.value;

    return `${jaar}-${maand}-${dag}`;
  }

  // 7. Filteren op datum en leeftijd
  const alleSessies = (sessies ?? []).filter((sessie) => {
    const juisteDatum =
      !datumGeldig || datumInBelgie(sessie.created_at) === datum;

    const juisteLeeftijd =
      gekozenLeeftijd === null ||
      (Array.isArray(sessie.leeftijden) &&
        sessie.leeftijden.some(
          (waarde: unknown) => Number(waarde) === gekozenLeeftijd,
        ));

    return juisteDatum && juisteLeeftijd;
  });

  // 8. Sessies en interacties filteren
  const sessieIds = new Set(alleSessies.map((sessie) => sessie.id));

  const filtersActief = datumGeldig || gekozenLeeftijd !== null;

  const geldigeLocaties = [...opdrachtLocaties, "Poortgebouw"];

  const gekozenLocatie = geldigeLocaties.includes(locatie) ? locatie : "";

  const alleInteracties = (interacties ?? []).filter((interactie) => {
    const juisteSessie = !filtersActief || sessieIds.has(interactie.session_id);

    const juisteLocatie =
      !gekozenLocatie || interactie.locatie === gekozenLocatie;

    return juisteSessie && juisteLocatie;
  });

  // 9. Tijdregistraties filteren
  const alleTijden = (opdrachtTijden ?? []).filter((tijd) => {
    const juisteSessie = !filtersActief || sessieIds.has(tijd.session_id);

    const index = Number(tijd.opdracht_nummer) - 1;

    const juisteLocatie =
      !gekozenLocatie || opdrachtLocaties[index] === gekozenLocatie;

    return juisteSessie && juisteLocatie;
  });

  // 10. Gemiddelde tijd per opdracht berekenen
  const gemiddeldeTijden = opdrachten.map((opdracht) => {
    const voltooideTijden = alleTijden
      .filter(
        (tijd) =>
          Number(tijd.opdracht_nummer) === opdracht.nummer &&
          tijd.gestart_op &&
          tijd.afgerond_op,
      )
      .map((tijd) => {
        const start = new Date(tijd.gestart_op).getTime();
        const einde = new Date(tijd.afgerond_op!).getTime();

        return (einde - start) / 1000;
      })
      .filter((seconden) => Number.isFinite(seconden) && seconden >= 0);

    if (voltooideTijden.length === 0) {
      return { gemiddelde: null as number | null, aantal: 0 };
    }

    const totaalSeconden = voltooideTijden.reduce(
      (totaal, seconden) => totaal + seconden,
      0,
    );

    return {
      gemiddelde: totaalSeconden / voltooideTijden.length,
      aantal: voltooideTijden.length,
    };
  });

  // 11. Statistieken berekenen
  const totaalSessies = alleSessies.length;

  const totaalKinderen = alleSessies.reduce((totaal, sessie) => {
    if (gekozenLeeftijd === null) {
      return totaal + (sessie.aantal_kinderen ?? 0);
    }

    const leeftijden = Array.isArray(sessie.leeftijden)
      ? sessie.leeftijden
      : [];

    return (
      totaal +
      leeftijden.filter((waarde: unknown) => Number(waarde) === gekozenLeeftijd)
        .length
    );
  }, 0);

  const voltooid = alleSessies.filter(
    (sessie) => sessie.status === "voltooid",
  ).length;

  const bezig = totaalSessies - voltooid;

  const juisteAntwoorden = alleInteracties.filter(
    (interactie) => interactie.is_correct === true,
  ).length;

  const fouteAntwoorden = alleInteracties.filter(
    (interactie) => interactie.is_correct === false,
  ).length;

  const totaalAntwoorden = juisteAntwoorden + fouteAntwoorden;

  // 12. Gegevens voor het scherm klaarzetten
  const kaarten = [
    { icoon: "👨‍👩‍👧‍👦", getal: totaalSessies, tekst: "Zoektochten gestart" },
    { icoon: "🧒", getal: totaalKinderen, tekst: "Deelnemende kinderen" },
    {
      icoon: "🏆",
      getal: voltooid,
      tekst: "Zoektochten voltooid",
      detail:
        totaalSessies > 0
          ? `${procent(voltooid, totaalSessies)}% van alle zoektochten`
          : "",
    },
    { icoon: "⏳", getal: bezig, tekst: "Nog bezig" },
  ];

  // Waar zijn de families nu? (huidige_opdracht = laatst juist beantwoorde opdracht)
  const voortgang = [
    ...opdrachten.map((opdracht, index) => ({
      label: `Opdracht ${opdracht.nummer} · ${opdracht.plaats}`,
      aantal: alleSessies.filter(
        (sessie) =>
          sessie.status !== "voltooid" &&
          (sessie.huidige_opdracht ?? 0) === index,
      ).length,
      klaar: false,
    })),
    {
      label: "Alle 5 klaar · zoeken de schatkist",
      aantal: alleSessies.filter(
        (sessie) =>
          sessie.status !== "voltooid" && (sessie.huidige_opdracht ?? 0) >= 5,
      ).length,
      klaar: false,
    },
    { label: "🏆 Zoektocht voltooid", aantal: voltooid, klaar: true },
  ];

  // Cijfers per opdracht in één tabel
  const perOpdracht = opdrachten.map((opdracht, index) => {
    const pogingen = alleInteracties.filter(
      (interactie) => interactie.opdracht_nummer === opdracht.nummer,
    );

    const juist = pogingen.filter(
      (poging) => poging.is_correct === true,
    ).length;
    const fout = pogingen.filter(
      (poging) => poging.is_correct === false,
    ).length;

    return {
      ...opdracht,
      pogingen: pogingen.length,
      juist,
      fout,
      procentJuist:
        pogingen.length > 0 ? procent(juist, pogingen.length) : null,
      gemiddelde: gemiddeldeTijden[index].gemiddelde,
      aantalAfgerond: gemiddeldeTijden[index].aantal,
    };
  });

  // Link naar de PDF, met dezelfde filters als op het scherm
  const pdfParams = new URLSearchParams();

  if (datumGeldig) pdfParams.set("datum", datum);
  if (gekozenLeeftijd !== null)
    pdfParams.set("leeftijd", String(gekozenLeeftijd));
  if (gekozenLocatie) pdfParams.set("locatie", gekozenLocatie);

  const pdfQuery = pdfParams.toString();
  const pdfLink = pdfQuery
    ? `/api/admin/export-pdf?${pdfQuery}`
    : "/api/admin/export-pdf";

  const actieveFilters: string[] = [];

  if (datumGeldig) {
    actieveFilters.push(`Datum ${datum.split("-").reverse().join("-")}`);
  }

  if (gekozenLeeftijd !== null) {
    actieveFilters.push(`Leeftijd ${gekozenLeeftijd} jaar`);
  }

  if (gekozenLocatie) {
    actieveFilters.push(`Locatie ${gekozenLocatie}`);
  }

  // 13. Dashboard tonen
  return (
    <main className="adm">
      <div className="admInhoud">
        <header className="admKop">
          <div>
            <p className="admLabel">Huysmanhoeve</p>
            <h1 className="admTitel">Dashboard Gouden Ei 🥚</h1>
            <p className="admIntro">
              Overzicht van de bezoekers en hun zoektocht.
            </p>
          </div>

          <div className="admActies">
            <a href={pdfLink} className="admKnop admKnopOranje">
              📄 Download PDF
            </a>
            <LogoutButton />
          </div>
        </header>

        <DashboardFilters />

        <p className="admFilterTekst">
          {actieveFilters.length > 0
            ? `Je ziet: ${actieveFilters.join(" · ")}`
            : "Je ziet: alle registraties"}
        </p>

        {totaalSessies === 0 && (
          <p className="admLeeg">
            Geen zoektochten gevonden voor deze filters.
          </p>
        )}

        {/* De vier belangrijkste cijfers */}
        <section className="admKaarten" aria-label="Belangrijkste cijfers">
          {kaarten.map((kaart) => (
            <div className="admKaart" key={kaart.tekst}>
              <span className="admKaartIcoon" aria-hidden="true">
                {kaart.icoon}
              </span>
              <p className="admKaartGetal">{kaart.getal}</p>
              <p className="admKaartTekst">{kaart.tekst}</p>
              {kaart.detail && <p className="admKaartDetail">{kaart.detail}</p>}
            </div>
          ))}
        </section>

        <div className="admRij">
          {/* Waar zijn de families nu? */}
          <section className="admBlok">
            <h2 className="admBlokTitel">📍 Waar zijn de families nu?</h2>
            <p className="admBlokUitleg">
              Het aantal zoektochten per opdracht waar ze nu mee bezig zijn.
            </p>

            <ul className="admBalken">
              {voortgang.map((stap) => (
                <li className="admBalk" key={stap.label}>
                  <span className="admBalkLabel">{stap.label}</span>
                  <span className="admBalkAantal">{stap.aantal}</span>
                  <span className="admBalkSpoor">
                    <span
                      className={
                        stap.klaar ? "admBalkVul admBalkVulKlaar" : "admBalkVul"
                      }
                      style={{
                        width: `${procent(stap.aantal, totaalSessies)}%`,
                      }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Antwoorden */}
          <section className="admBlok">
            <h2 className="admBlokTitel">✅ Antwoorden van de kinderen</h2>
            <p className="admBlokUitleg">
              Alle pogingen bij elkaar, van alle opdrachten.
            </p>

            <p className="admGrootGetal">
              {totaalAntwoorden > 0
                ? `${procent(juisteAntwoorden, totaalAntwoorden)}% juist`
                : "Nog geen antwoorden"}
            </p>

            <div
              className="admSplitsing"
              role="img"
              aria-label={`${juisteAntwoorden} juist en ${fouteAntwoorden} fout`}
            >
              <span
                className="admSplitsingJuist"
                style={{
                  width: `${procent(juisteAntwoorden, totaalAntwoorden)}%`,
                }}
              />
              <span
                className="admSplitsingFout"
                style={{
                  width: `${procent(fouteAntwoorden, totaalAntwoorden)}%`,
                }}
              />
            </div>

            <p className="admSplitsingTekst">
              <span>✅ Juist: {juisteAntwoorden}</span>
              <span>❌ Fout: {fouteAntwoorden}</span>
            </p>
          </section>
        </div>

        {/* Alle cijfers per opdracht */}
        <section className="admBlok">
          <h2 className="admBlokTitel">📋 Per opdracht</h2>
          <p className="admBlokUitleg">
            Een laag percentage juist betekent dat de opdracht misschien te
            moeilijk of onduidelijk is. De tijd is de gemiddelde tijd tot het
            juiste antwoord.
          </p>

          <div className="admTabelWrap">
            <table className="admTabel">
              <caption className="admSrOnly">Cijfers per opdracht</caption>
              <thead>
                <tr>
                  <th scope="col">Opdracht</th>
                  <th scope="col">Plaats</th>
                  <th scope="col">Pogingen</th>
                  <th scope="col">Juist</th>
                  <th scope="col">Fout</th>
                  <th scope="col">% juist</th>
                  <th scope="col">Gem. tijd</th>
                </tr>
              </thead>
              <tbody>
                {perOpdracht.map((opdracht) => (
                  <tr key={opdracht.nummer}>
                    <th scope="row">
                      {opdracht.nummer}. {opdracht.naam}
                    </th>
                    <td>{opdracht.plaats}</td>
                    <td>{opdracht.pogingen}</td>
                    <td>{opdracht.juist}</td>
                    <td>{opdracht.fout}</td>
                    <td>
                      <span className={scoreKlasse(opdracht.procentJuist)}>
                        {opdracht.procentJuist === null
                          ? "–"
                          : `${opdracht.procentJuist}%`}
                      </span>
                    </td>
                    <td>
                      {opdracht.gemiddelde === null ? (
                        "–"
                      ) : (
                        <>
                          {formatteerDuur(opdracht.gemiddelde)}
                          <small className="admKlein">
                            {opdracht.aantalAfgerond}× afgerond
                          </small>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
