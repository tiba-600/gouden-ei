import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

const locaties: Record<number, string> = {
  1: "Varkensstal",
  2: "Dreven",
  3: "Kippenkar",
  4: "Boomgaard",
  5: "Moestuin",
};

// Moet overeenkomen met JUISTE_ANTWOORD in elke opdrachtpagina (kleine letters)
const juisteAntwoorden: Record<number, string> = {
  1: "groen", // de groene knop (kip)
  2: "b", // het bordje met de kippenpoot
  3: "3", // het aantal eitjes in het nest
  4: "2", // de witte veer 
  5: "ei", // het ei in de voeldoos
};

export async function POST(request: Request) {
  try {
    const gegevens = await request.json();

    const sessionId = gegevens.session_id;
    const opdracht = gegevens.opdracht_nummer;
    const antwoord = gegevens.antwoord;

    if (
      !Number.isSafeInteger(sessionId) ||
      sessionId <= 0 ||
      !Number.isInteger(opdracht) ||
      opdracht < 1 ||
      opdracht > 5 ||
      typeof antwoord !== "string" ||
      antwoord.length > 50 ||
      !/^[a-zA-Z0-9]+$/.test(antwoord)
    ) {
      return NextResponse.json(
        { error: "Ongeldige gegevens" },
        { status: 400 },
      );
    }

    const { data: sessie, error: sessieFout } = await supabase
      .from("sessions")
      .select("id")
      .eq("id", sessionId)
      .maybeSingle();

    if (sessieFout) {
      return NextResponse.json({ error: "Databasefout" }, { status: 500 });
    }

    if (!sessie) {
      return NextResponse.json(
        { error: "Sessie niet gevonden" },
        { status: 404 },
      );
    }

    const correct = antwoord.toLowerCase() === juisteAntwoorden[opdracht];

    const { error } = await supabase.from("interacties").insert({
      session_id: sessionId,
      opdracht_nummer: opdracht,
      antwoord: antwoord.toLowerCase(),
      is_correct: correct,
      type_interactie: "digitaal",
      locatie: locaties[opdracht],
      status: correct ? "geslaagd" : "fout_antwoord",
    });

    if (error) {
      console.error("Interactiefout:", error.message);

      return NextResponse.json(
        { error: "Antwoord opslaan mislukt" },
        { status: 500 },
      );
    }

    if (correct) {
      const { data: huidigeSessie, error: leesFout } = await supabase
        .from("sessions")
        .select("huidige_opdracht")
        .eq("id", sessionId)
        .single();

      if (leesFout) {
        console.error("Voortgang lezen mislukt:", leesFout.message);

        return NextResponse.json(
          { error: "Voortgang bijwerken mislukt" },
          { status: 500 },
        );
      }

      const vorigeVoortgang = huidigeSessie.huidige_opdracht ?? 0;

      if (opdracht > vorigeVoortgang) {
        const { error: voortgangFout } = await supabase
          .from("sessions")
          .update({
            huidige_opdracht: opdracht,
          })
          .eq("id", sessionId)
          .lt("huidige_opdracht", opdracht);

        if (voortgangFout) {
          console.error("Voortgang opslaan mislukt:", voortgangFout.message);

          return NextResponse.json(
            { error: "Voortgang bijwerken mislukt" },
            { status: 500 },
          );
        }
      }
    }

    return NextResponse.json({
      success: true,
      correct,
    });
  } catch {
    return NextResponse.json({ error: "Ongeldig verzoek" }, { status: 400 });
  }
}