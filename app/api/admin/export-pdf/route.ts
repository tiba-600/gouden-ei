import { NextResponse } from "next/server";
import { connection } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { PDFFont } from "pdf-lib";
import { createClient } from "../../../../lib/supabase/server";
import { supabase as database } from "../../../../lib/supabase";

const opdrachten = [
  { nummer: 1, naam: "Luister goed", plaats: "Varkensstal" },
  { nummer: 2, naam: "Welke pootafdruk", plaats: "Dreven" },
  { nummer: 3, naam: "Tel de eitjes", plaats: "Kippenkar" },
  { nummer: 4, naam: "Zoek de veer", plaats: "Boomgaard" },
  { nummer: 5, naam: "Voel in de doos", plaats: "Moestuin" },
];

const opdrachtLocaties = opdrachten.map((opdracht) => opdracht.plaats);
const geldigeLocaties = [...opdrachtLocaties, "Poortgebouw"];

const BREEDTE = 595;
const HOOGTE = 842;
const MARGE = 45;
const INHOUD = BREEDTE - 2 * MARGE;

const groen = rgb(0.16, 0.29, 0.23);
const grijs = rgb(0.35, 0.4, 0.35);
const lichtGroen = rgb(0.89, 0.93, 0.83);
const rand = rgb(0.72, 0.79, 0.6);
const zebra = rgb(0.97, 0.96, 0.93);
const juistKleur = rgb(0.23, 0.65, 0.35);
const foutKleur = rgb(0.91, 0.47, 0.23);

function formatteerDuur(seconden: number) {
  const totaal = Math.round(seconden);
  const minuten = Math.floor(totaal / 60);
  const rest = totaal % 60;

  if (minuten === 0) {
    return `${rest} sec`;
  }

  return `${minuten} min ${rest} sec`;
}

function procent(deel: number, geheel: number) {
  return geheel === 0 ? 0 : Math.round((deel / geheel) * 100);
}

// Datum omzetten naar Belgische tijd (jjjj-mm-dd)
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

function datumTijd(waarde: string | null) {
  if (!waarde) return "-";

  return new Date(waarde)
    .toLocaleString("nl-BE", {
      timeZone: "Europe/Brussels",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(/[\u202f\u00a0]/g, " ");
}

type Kolom = { titel: string; breedte: number; rechts?: boolean };

export async function GET(request: Request) {
  await connection();

  // 1. Controleren of de medewerker is ingelogd
  const auth = await createClient();

  const { data: userData, error: authError } = await auth.auth.getUser();

  if (authError || !userData.user) {
    return NextResponse.json({ error: "Niet ingelogd" }, { status: 401 });
  }

  // 2. Beheerdersrechten controleren
  const { data: beheerder, error: beheerFout } = await database
    .from("admins")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (beheerFout) {
    return NextResponse.json(
      { error: "Beheerderscontrole mislukt" },
      { status: 500 },
    );
  }

  if (!beheerder) {
    return NextResponse.json({ error: "Geen toegang" }, { status: 403 });
  }

  // 3. Filters uit de link lezen (dezelfde als in het dashboard)
  const { searchParams } = new URL(request.url);

  const datum = searchParams.get("datum") ?? "";
  const leeftijd = searchParams.get("leeftijd") ?? "";
  const locatie = searchParams.get("locatie") ?? "";

  const datumGeldig =
    /^\d{4}-\d{2}-\d{2}$/.test(datum) &&
    !Number.isNaN(new Date(`${datum}T12:00:00Z`).getTime());

  const gekozenLeeftijd = ["6", "7", "8", "9", "10"].includes(leeftijd)
    ? Number(leeftijd)
    : null;

  const gekozenLocatie = geldigeLocaties.includes(locatie) ? locatie : "";

  const filtersActief = datumGeldig || gekozenLeeftijd !== null;

  // 4. Gegevens ophalen
  const { data: sessies, error: sessieFout } = await database
    .from("sessions")
    .select(
      "id, created_at, aantal_kinderen, leeftijden, status, huidige_opdracht, completed_at",
    )
    .order("created_at", { ascending: false });

  const { data: interacties, error: interactieFout } = await database
    .from("interacties")
    .select("session_id, opdracht_nummer, is_correct, locatie");

  const { data: opdrachtTijden, error: tijdenFout } = await database
    .from("opdracht_tijden")
    .select("session_id, opdracht_nummer, gestart_op, afgerond_op");

  if (sessieFout || interactieFout || tijdenFout) {
    console.error("Sessies:", sessieFout?.message);
    console.error("Interacties:", interactieFout?.message);
    console.error("Tijden:", tijdenFout?.message);

    return NextResponse.json(
      { error: "Gegevens ophalen mislukt" },
      { status: 500 },
    );
  }

  // 5. Filteren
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

  const sessieIds = new Set(alleSessies.map((sessie) => sessie.id));

  const alleInteracties = (interacties ?? []).filter((interactie) => {
    const juisteSessie = !filtersActief || sessieIds.has(interactie.session_id);
    const juisteLocatie =
      !gekozenLocatie || interactie.locatie === gekozenLocatie;

    return juisteSessie && juisteLocatie;
  });

  const alleTijden = (opdrachtTijden ?? []).filter((tijd) => {
    const juisteSessie = !filtersActief || sessieIds.has(tijd.session_id);
    const index = Number(tijd.opdracht_nummer) - 1;
    const juisteLocatie =
      !gekozenLocatie || opdrachtLocaties[index] === gekozenLocatie;

    return juisteSessie && juisteLocatie;
  });

  // 6. Cijfers berekenen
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

  const perOpdracht = opdrachten.map((opdracht) => {
    const pogingen = alleInteracties.filter(
      (interactie) => interactie.opdracht_nummer === opdracht.nummer,
    );

    const juist = pogingen.filter((poging) => poging.is_correct === true).length;
    const fout = pogingen.filter((poging) => poging.is_correct === false).length;

    const duren = alleTijden
      .filter(
        (tijd) =>
          Number(tijd.opdracht_nummer) === opdracht.nummer &&
          tijd.gestart_op &&
          tijd.afgerond_op,
      )
      .map((tijd) => {
        const start = new Date(tijd.gestart_op as string).getTime();
        const einde = new Date(tijd.afgerond_op as string).getTime();

        return (einde - start) / 1000;
      })
      .filter((seconden) => Number.isFinite(seconden) && seconden >= 0);

    const gemiddelde =
      duren.length > 0
        ? duren.reduce((som, seconden) => som + seconden, 0) / duren.length
        : null;

    return {
      ...opdracht,
      pogingen: pogingen.length,
      juist,
      fout,
      procentJuist: pogingen.length > 0 ? procent(juist, pogingen.length) : null,
      gemiddelde,
      aantalAfgerond: duren.length,
    };
  });

  // Waar zijn de zoektochten nu? (huidige_opdracht = laatst juiste opdracht)
  const voortgang = [
    ...opdrachten.map((opdracht, index) => ({
      label: `Opdracht ${opdracht.nummer} - ${opdracht.plaats}`,
      aantal: alleSessies.filter(
        (sessie) =>
          sessie.status !== "voltooid" &&
          (sessie.huidige_opdracht ?? 0) === index,
      ).length,
    })),
    {
      label: "Alle 5 klaar - zoeken de schatkist",
      aantal: alleSessies.filter(
        (sessie) =>
          sessie.status !== "voltooid" && (sessie.huidige_opdracht ?? 0) >= 5,
      ).length,
    },
    { label: "Zoektocht voltooid", aantal: voltooid },
  ];

  // 7. PDF opbouwen
  const pdf = await PDFDocument.create();
  const normaal = await pdf.embedFont(StandardFonts.Helvetica);
  const vet = await pdf.embedFont(StandardFonts.HelveticaBold);

  let pagina = pdf.addPage([BREEDTE, HOOGTE]);
  let y = HOOGTE - MARGE;

  function nieuwePagina() {
    pagina = pdf.addPage([BREEDTE, HOOGTE]);
    y = HOOGTE - MARGE;
  }

  function pas(waarde: string, max: number, grootte: number, font: PDFFont) {
    if (font.widthOfTextAtSize(waarde, grootte) <= max) return waarde;

    let kort = waarde;

    while (
      kort.length > 1 &&
      font.widthOfTextAtSize(`${kort}...`, grootte) > max
    ) {
      kort = kort.slice(0, -1);
    }

    return `${kort}...`;
  }

  function tekst(
    waarde: string,
    grootte = 11,
    dik = false,
    kleur = dik ? groen : grijs,
  ) {
    pagina.drawText(waarde, {
      x: MARGE,
      y,
      size: grootte,
      font: dik ? vet : normaal,
      color: kleur,
    });

    y -= grootte + 8;
  }

  function kop(titel: string) {
    if (y < 140) nieuwePagina();

    y -= 8;
    tekst(titel, 14, true);
    y -= 4;
  }

  function kaarten(items: { getal: string; label: string }[]) {
    const tussenruimte = 10;
    const breedte = (INHOUD - tussenruimte * (items.length - 1)) / items.length;
    const hoogte = 58;

    items.forEach((item, index) => {
      const x = MARGE + index * (breedte + tussenruimte);

      pagina.drawRectangle({
        x,
        y: y - hoogte,
        width: breedte,
        height: hoogte,
        color: rgb(1, 0.99, 0.97),
        borderColor: rand,
        borderWidth: 1.5,
      });

      const getalBreedte = vet.widthOfTextAtSize(item.getal, 22);
      pagina.drawText(item.getal, {
        x: x + (breedte - getalBreedte) / 2,
        y: y - 30,
        size: 22,
        font: vet,
        color: groen,
      });

      const labelBreedte = normaal.widthOfTextAtSize(item.label, 9);
      pagina.drawText(item.label, {
        x: x + (breedte - labelBreedte) / 2,
        y: y - 48,
        size: 9,
        font: normaal,
        color: grijs,
      });
    });

    y -= hoogte + 20;
  }

  function tabel(kolommen: Kolom[], rijen: string[][]) {
    const RIJ = 20;
    const GROOTTE = 9;

    function cel(
      waarde: string,
      x: number,
      breedte: number,
      rechts: boolean | undefined,
      dik: boolean,
      rijBoven: number,
    ) {
      const font = dik ? vet : normaal;
      const getoond = pas(waarde, breedte - 10, GROOTTE, font);
      const tekstBreedte = font.widthOfTextAtSize(getoond, GROOTTE);

      pagina.drawText(getoond, {
        x: rechts ? x + breedte - 5 - tekstBreedte : x + 5,
        y: rijBoven - 14,
        size: GROOTTE,
        font,
        color: dik ? groen : grijs,
      });
    }

    function tekenKop() {
      pagina.drawRectangle({
        x: MARGE,
        y: y - RIJ,
        width: INHOUD,
        height: RIJ,
        color: lichtGroen,
      });

      let x = MARGE;

      for (const kolom of kolommen) {
        cel(kolom.titel, x, kolom.breedte, kolom.rechts, true, y);
        x += kolom.breedte;
      }

      y -= RIJ;
    }

    if (y - RIJ * 3 < 60) nieuwePagina();

    tekenKop();

    rijen.forEach((rij, index) => {
      if (y - RIJ < 60) {
        nieuwePagina();
        tekenKop();
      }

      if (index % 2 === 1) {
        pagina.drawRectangle({
          x: MARGE,
          y: y - RIJ,
          width: INHOUD,
          height: RIJ,
          color: zebra,
        });
      }

      let x = MARGE;

      kolommen.forEach((kolom, kolomIndex) => {
        cel(rij[kolomIndex] ?? "", x, kolom.breedte, kolom.rechts, false, y);
        x += kolom.breedte;
      });

      y -= RIJ;
    });

    y -= 20;
  }

  // 8. Titel en filters
  const filterTekst: string[] = [];

  if (datumGeldig) filterTekst.push(`Datum ${datum.split("-").reverse().join("-")}`);
  if (gekozenLeeftijd !== null) filterTekst.push(`Leeftijd ${gekozenLeeftijd} jaar`);
  if (gekozenLocatie) filterTekst.push(`Locatie ${gekozenLocatie}`);

  tekst("HUYSMANHOEVE", 11, true);
  tekst("Rapport - Het Gouden Ei", 24, true);
  tekst(
    filterTekst.length > 0
      ? `Filters: ${filterTekst.join(" | ")}`
      : "Filters: alle registraties",
    11,
  );
  tekst(`Rapport gemaakt op ${datumTijd(new Date().toISOString())}`, 10);
  y -= 6;

  // 9. Kaarten
  kaarten([
    { getal: String(totaalSessies), label: "Zoektochten" },
    { getal: String(totaalKinderen), label: "Kinderen" },
    { getal: String(voltooid), label: "Voltooid" },
    { getal: String(bezig), label: "Nog bezig" },
  ]);

  // 10. Antwoorden
  kop("Antwoorden van de kinderen");

  if (totaalAntwoorden === 0) {
    tekst("Nog geen antwoorden.", 11);
  } else {
    const juistBreedte = (INHOUD * juisteAntwoorden) / totaalAntwoorden;

    pagina.drawRectangle({
      x: MARGE,
      y: y - 10,
      width: INHOUD,
      height: 12,
      color: lichtGroen,
    });

    if (juisteAntwoorden > 0) {
      pagina.drawRectangle({
        x: MARGE,
        y: y - 10,
        width: juistBreedte,
        height: 12,
        color: juistKleur,
      });
    }

    if (fouteAntwoorden > 0) {
      pagina.drawRectangle({
        x: MARGE + juistBreedte,
        y: y - 10,
        width: INHOUD - juistBreedte,
        height: 12,
        color: foutKleur,
      });
    }

    y -= 30;

    tekst(
      `Juist: ${juisteAntwoorden} (${procent(juisteAntwoorden, totaalAntwoorden)}%)   |   Fout: ${fouteAntwoorden} (${procent(fouteAntwoorden, totaalAntwoorden)}%)`,
      11,
    );
  }

  y -= 6;

  // 11. Per opdracht
  kop("Cijfers per opdracht");

  tabel(
    [
      { titel: "Opdracht", breedte: 130 },
      { titel: "Plaats", breedte: 75 },
      { titel: "Pogingen", breedte: 55, rechts: true },
      { titel: "Juist", breedte: 40, rechts: true },
      { titel: "Fout", breedte: 40, rechts: true },
      { titel: "% juist", breedte: 50, rechts: true },
      { titel: "Gem. tijd", breedte: 65, rechts: true },
      { titel: "Afgerond", breedte: 50, rechts: true },
    ],
    perOpdracht.map((opdracht) => [
      `${opdracht.nummer}. ${opdracht.naam}`,
      opdracht.plaats,
      String(opdracht.pogingen),
      String(opdracht.juist),
      String(opdracht.fout),
      opdracht.procentJuist === null ? "-" : `${opdracht.procentJuist}%`,
      opdracht.gemiddelde === null ? "-" : formatteerDuur(opdracht.gemiddelde),
      String(opdracht.aantalAfgerond),
    ]),
  );

  tekst(
    "Een laag percentage juist betekent dat een opdracht misschien te moeilijk of onduidelijk is.",
    9,
  );

  // 12. Voortgang
  kop("Waar zijn de zoektochten nu?");

  tabel(
    [
      { titel: "Stap", breedte: 405 },
      { titel: "Aantal", breedte: 100, rechts: true },
    ],
    voortgang.map((stap) => [stap.label, String(stap.aantal)]),
  );

  // 13. Alle sessies in een tabel
  kop("Bezoekersregistraties");

  tabel(
    [
      { titel: "Sessie", breedte: 45 },
      { titel: "Start", breedte: 115 },
      { titel: "Kinderen", breedte: 60, rechts: true },
      { titel: "Leeftijden", breedte: 80 },
      { titel: "Status", breedte: 70 },
      { titel: "Klaar t/m", breedte: 65, rechts: true },
      { titel: "Duur", breedte: 70, rechts: true },
    ],
    alleSessies.map((sessie) => {
      const duur =
        sessie.completed_at && sessie.created_at
          ? (new Date(sessie.completed_at).getTime() -
              new Date(sessie.created_at).getTime()) /
            1000
          : null;

      return [
        String(sessie.id),
        datumTijd(sessie.created_at),
        String(sessie.aantal_kinderen ?? 0),
        Array.isArray(sessie.leeftijden) ? sessie.leeftijden.join(", ") : "-",
        sessie.status === "voltooid" ? "voltooid" : "bezig",
        String(sessie.huidige_opdracht ?? 0),
        duur === null || duur < 0 ? "-" : formatteerDuur(duur),
      ];
    }),
  );

  tekst(
    "Klaar t/m = laatste opdracht die juist beantwoord is. Duur = tijd tussen registratie en afronden.",
    9,
  );

  // 14. Paginanummers
  const paginas = pdf.getPages();

  paginas.forEach((bladzijde, index) => {
    bladzijde.drawText(
      `Huysmanhoeve - Het Gouden Ei | Pagina ${index + 1} van ${paginas.length}`,
      { x: MARGE, y: 28, size: 8, font: normaal, color: grijs },
    );
  });

  // 15. PDF downloaden
  const pdfBytes = await pdf.save();
  const vandaag = datumInBelgie(new Date().toISOString());

  return new Response(new Uint8Array(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="gouden-ei-rapport-${vandaag}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}