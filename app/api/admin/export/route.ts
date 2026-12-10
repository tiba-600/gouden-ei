import { NextResponse } from "next/server";
import { connection } from "next/server";
import { createClient } from "../../../../lib/supabase/server";
import { supabase as database } from "../../../../lib/supabase";

export async function GET() {
  // Zorg dat de export bij iedere aanvraag wordt uitgevoerd
  await connection();

  // 1. Controleren of de gebruiker is ingelogd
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
    console.error("Beheerderscontrole mislukt:", beheerFout.message);

    return NextResponse.json(
      { error: "Beheerderscontrole mislukt" },
      { status: 500 },
    );
  }

  if (!beheerder) {
    return NextResponse.json({ error: "Geen toegang" }, { status: 403 });
  }

  // 3. Bezoekersgegevens ophalen
  const { data: sessies, error: sessieFout } = await database
    .from("sessions")
    .select(
      "id, created_at, aantal_kinderen, leeftijden, status, huidige_opdracht, completed_at",
    )
    .order("created_at", { ascending: false });

  if (sessieFout) {
    console.error("CSV-export mislukt:", sessieFout.message);

    return NextResponse.json(
      { error: "Gegevens ophalen mislukt" },
      { status: 500 },
    );
  }

  // 4. CSV-gegevens veilig opmaken
  function csvWaarde(waarde: unknown) {
    let tekst = String(waarde ?? "");

    // Bescherming tegen formules in Excel
    if (/^\s*[=+\-@\t\r]/.test(tekst)) {
      tekst = "'" + tekst;
    }

    return `"${tekst.replace(/"/g, '""')}"`;
  }

  const kolommen = [
    "Sessie ID",
    "Startdatum",
    "Aantal kinderen",
    "Leeftijden",
    "Status",
    "Laatste opdracht",
    "Einddatum",
  ];

  const regels = (sessies ?? []).map((sessie) => [
    sessie.id,
    sessie.created_at,
    sessie.aantal_kinderen,
    JSON.stringify(sessie.leeftijden ?? []),
    sessie.status,
    sessie.huidige_opdracht,
    sessie.completed_at ?? "",
  ]);

  const csv = [
    kolommen.map(csvWaarde).join(";"),
    ...regels.map((regel) => regel.map(csvWaarde).join(";")),
  ].join("\r\n");

  // 5. CSV downloaden
  return new Response("\uFEFF" + csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="gouden-ei-sessies.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
