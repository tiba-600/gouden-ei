import { NextResponse } from "next/server";
import { connection } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function POST(request: Request) {
  await connection();

  try {
    const body = await request.json();

    const { session_id, opdracht_nummer, actie } = body;

    if (
      !Number.isSafeInteger(session_id) ||
      session_id <= 0 ||
      !Number.isInteger(opdracht_nummer) ||
      opdracht_nummer < 1 ||
      opdracht_nummer > 5
    ) {
      return NextResponse.json(
        { error: "Ongeldige gegevens" },
        { status: 400 }
      );
    }

    if (actie === "start") {
      const { error } = await supabase
        .from("opdracht_tijden")
        .upsert(
          {
            session_id,
            opdracht_nummer,
          },
          {
            onConflict: "session_id,opdracht_nummer",
            ignoreDuplicates: true,
          }
        );

      if (error) {
        console.error("Starttijd opslaan:", error.message);

        return NextResponse.json(
          { error: "Starttijd opslaan mislukt" },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true });
    }

    if (actie === "einde") {
      const { data, error } = await supabase
        .from("opdracht_tijden")
        .update({
          afgerond_op: new Date().toISOString(),
        })
        .eq("session_id", session_id)
        .eq("opdracht_nummer", opdracht_nummer)
        .is("afgerond_op", null)
        .select("id");

      if (error) {
        console.error("Eindtijd opslaan:", error.message);

        return NextResponse.json(
          { error: "Eindtijd opslaan mislukt" },
          { status: 500 }
        );
      }

      if (!data || data.length === 0) {
        return NextResponse.json(
          { error: "Geen actieve opdracht gevonden" },
          { status: 409 }
        );
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: "Onbekende actie" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Tijdregistratie mislukt:", error);

    return NextResponse.json(
      { error: "Er ging iets mis" },
      { status: 500 }
    );
  }
}
