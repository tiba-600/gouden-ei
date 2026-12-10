"use client";

import { useRouter, useSearchParams } from "next/navigation";

const LOCATIES = [
  "Varkensstal",
  "Dreven",
  "Kippenkar",
  "Boomgaard",
  "Moestuin",
  "Poortgebouw",
];

export default function DashboardFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const datum = searchParams.get("datum") ?? "";
  const leeftijd = searchParams.get("leeftijd") ?? "";
  const locatie = searchParams.get("locatie") ?? "";

  const filtersActief = Boolean(datum || leeftijd || locatie);

  function veranderFilter(naam: string, waarde: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (waarde) {
      params.set(naam, waarde);
    } else {
      params.delete(naam);
    }

    const query = params.toString();

    router.replace(query ? `/admin?${query}` : "/admin");
  }

  return (
    <div className="admFilters" role="group" aria-label="Filters">
      <div className="admVeld">
        <label htmlFor="admDatum">Datum</label>
        <input
          id="admDatum"
          type="date"
          value={datum}
          onChange={(event) => veranderFilter("datum", event.target.value)}
        />
      </div>

      <div className="admVeld">
        <label htmlFor="admLeeftijd">Leeftijd</label>
        <select
          id="admLeeftijd"
          value={leeftijd}
          onChange={(event) => veranderFilter("leeftijd", event.target.value)}
        >
          <option value="">Alle leeftijden</option>
          {[6, 7, 8, 9, 10].map((jaar) => (
            <option key={jaar} value={jaar}>
              {jaar} jaar
            </option>
          ))}
        </select>
      </div>

      <div className="admVeld">
        <label htmlFor="admLocatie">Locatie</label>
        <select
          id="admLocatie"
          value={locatie}
          onChange={(event) => veranderFilter("locatie", event.target.value)}
        >
          <option value="">Alle locaties</option>
          {LOCATIES.map((plaats) => (
            <option key={plaats} value={plaats}>
              {plaats}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="admKnop admKnopLicht"
        onClick={() => router.replace("/admin")}
        disabled={!filtersActief}
      >
        Filters wissen
      </button>
    </div>
  );
}