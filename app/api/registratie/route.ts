import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function POST(request: Request) {
  try {
    const gegevens = await request.json();
    const leeftijden = gegevens.leeftijden;

    if (
      !Array.isArray(leeftijden) ||
      leeftijden.length < 1 ||
      leeftijden.length > 10 ||
      !leeftijden.every(
        (leeftijd) =>
          Number.isInteger(leeftijd) && leeftijd >= 6 && leeftijd <= 10,
      )
    ) {
      return NextResponse.json(
        { error: "Ongeldige leeftijden" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("sessions")
      .insert({
        aantal_kinderen: leeftijden.length,
        leeftijden: leeftijden,
        status: "gestart",
        huidige_opdracht: 0,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Registratiefout:", error.message);

      return NextResponse.json(
        { error: "Registratie opslaan mislukt" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        session_id: data.id,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Ongeldig verzoek" }, { status: 400 });
  }
}
