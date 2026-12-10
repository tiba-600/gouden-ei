import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function POST(request: Request) {
  try {
    const gegevens = await request.json();
    const sessionId = gegevens.session_id;

    if (!Number.isSafeInteger(sessionId) || sessionId <= 0) {
      return NextResponse.json({ error: "Ongeldige sessie" }, { status: 400 });
    }

    const { data: sessie, error: leesFout } = await supabase
      .from("sessions")
      .select("id, huidige_opdracht, status")
      .eq("id", sessionId)
      .maybeSingle();

    if (leesFout) {
      console.error("Sessie lezen mislukt:", leesFout.message);

      return NextResponse.json({ error: "Databasefout" }, { status: 500 });
    }

    if (!sessie) {
      return NextResponse.json(
        { error: "Sessie niet gevonden" },
        { status: 404 },
      );
    }

    if (sessie.huidige_opdracht !== 5) {
      return NextResponse.json(
        { error: "Rond eerst alle opdrachten af" },
        { status: 400 },
      );
    }

    if (sessie.status === "voltooid") {
      return NextResponse.json({
        success: true,
        message: "Zoektocht was al voltooid",
      });
    }

    const { error } = await supabase
      .from("sessions")
      .update({
        status: "voltooid",
        completed_at: new Date().toISOString(),
      })
      .eq("id", sessionId);

    if (error) {
      console.error("Finalefout:", error.message);

      return NextResponse.json(
        { error: "Finale opslaan mislukt" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Zoektocht voltooid!",
    });
  } catch {
    return NextResponse.json({ error: "Ongeldig verzoek" }, { status: 400 });
  }
}
