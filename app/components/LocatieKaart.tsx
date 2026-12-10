type LocatieKaartProps = {
  naam: string;
  nummer?: number;
  uitleg: string;
};

export default function LocatieKaart({
  naam,
  nummer,
  uitleg,
}: LocatieKaartProps) {
  return (
    <section className="animalLocation">
      <h2>📍 Waar gaan we naartoe?</h2>

      <p>
        <strong>
          {naam}
          {nummer !== undefined
            ? ` – locatie ${nummer}`
            : ""}
        </strong>
      </p>

      <p>{uitleg}</p>
    </section>
  );
}
