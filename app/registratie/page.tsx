// "use client";

// import { useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter } from "next/navigation";

// type Kind = {
//   naam: string;
//   leeftijd: string;
// };

// const LEEFTIJDEN = [6, 7, 8, 9, 10];
// const MAX_KINDEREN = 10;

// export default function RegistratiePage() {
//   const router = useRouter();
//   const [kinderen, setKinderen] = useState<Kind[]>([
//     { naam: "", leeftijd: "" },
//   ]);
//   const [bezig, setBezig] = useState(false);
//   const [fout, setFout] = useState("");

//   function voegKindToe() {
//     if (kinderen.length < MAX_KINDEREN) {
//       setKinderen((vorige) => [...vorige, { naam: "", leeftijd: "" }]);
//     }
//   }

//   function verwijderKind() {
//     if (kinderen.length > 1) {
//       setKinderen((vorige) => vorige.slice(0, -1));
//     }
//   }

//   function wijzigKind(index: number, veld: keyof Kind, waarde: string) {
//     setKinderen((vorige) =>
//       vorige.map((kind, i) =>
//         i === index ? { ...kind, [veld]: waarde } : kind,
//       ),
//     );
//   }

//   const formulierGeldig = kinderen.every(
//     (kind) => kind.naam.trim().length > 0 && kind.leeftijd !== "",
//   );

//   async function gaVerder() {
//     if (!formulierGeldig || bezig) return;

//     setBezig(true);
//     setFout("");

//     try {
//       const response = await fetch("/api/registratie", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           leeftijden: kinderen.map((kind) => Number(kind.leeftijd)),
//         }),
//       });

//       if (!response.ok) {
//         throw new Error("Registratie mislukt");
//       }

//       const data = await response.json();

//       sessionStorage.setItem("gouden-ei-kinderen", JSON.stringify(kinderen));
//       sessionStorage.setItem("gouden-ei-session-id", String(data.session_id));

//       router.push("/verhaal");
//     } catch (error) {
//       console.error("Registratiefout:", error);
//       setFout("Oeps, er ging iets mis. Probeer het nog eens!");
//       setBezig(false);
//     }
//   }

//   return (
//     <main className="reg">
//       <div className="regBoomtakken" aria-hidden="true" />

//       <div className="regInhoud">
//         <header className="regKop">
//           <p className="regStap">Stap 1 van 2</p>

//           <Image
//             src="/Kuikentje.png"
//             alt="Een vrolijk kuikentje in een ei"
//             width={170}
//             height={170}
//             className="regKuiken"
//             priority
//           />

//           <h1 className="regTitel">Wie gaat er mee op avontuur?</h1>

//           <p className="regUitleg">
//             Vul de naam en leeftijd in van de kinderen die Kiki helpen.
//           </p>
//         </header>

//         <section className="regKaart">
//           <h2 className="regKaartTitel">Aantal kinderen</h2>

//           <div className="regTeller">
//             <button
//               type="button"
//               className="regTellerKnop"
//               onClick={verwijderKind}
//               disabled={kinderen.length === 1}
//               aria-label="Eén kind minder"
//             >
//               −
//             </button>

//             <span className="regTellerGetal" aria-live="polite">
//               {kinderen.length}
//             </span>

//             <button
//               type="button"
//               className="regTellerKnop"
//               onClick={voegKindToe}
//               disabled={kinderen.length === MAX_KINDEREN}
//               aria-label="Eén kind meer"
//             >
//               +
//             </button>
//           </div>
//         </section>

//         {kinderen.map((kind, index) => (
//           <section className="regKaart" key={index}>
//             <div className="regKindKop">
//               <h2 className="regKindNaamplaat">Avonturier {index + 1}</h2>
//               <span className="regKindIcoon" aria-hidden="true">
//                 🌾
//               </span>
//             </div>

//             <label className="regLabel" htmlFor={`naam-${index}`}>
//               Voornaam
//             </label>
//             <input
//               id={`naam-${index}`}
//               className="regInvoer"
//               type="text"
//               placeholder="Typ je voornaam"
//               maxLength={30}
//               autoComplete="off"
//               value={kind.naam}
//               onChange={(e) => wijzigKind(index, "naam", e.target.value)}
//             />

//             <fieldset className="regLeeftijden">
//               <legend className="regLabel">Hoe oud ben je?</legend>

//               <div className="regLeeftijdKnoppen">
//                 {LEEFTIJDEN.map((leeftijd) => (
//                   <button
//                     key={leeftijd}
//                     type="button"
//                     className="regLeeftijdKnop"
//                     aria-pressed={kind.leeftijd === String(leeftijd)}
//                     onClick={() =>
//                       wijzigKind(index, "leeftijd", String(leeftijd))
//                     }
//                   >
//                     {leeftijd}
//                   </button>
//                 ))}
//               </div>
//             </fieldset>
//           </section>
//         ))}

//         {fout && (
//           <p className="regFout" role="alert">
//             {fout}
//           </p>
//         )}

//         <button
//           type="button"
//           className="knop"
//           onClick={gaVerder}
//           disabled={!formulierGeldig || bezig}
//         >
//           {bezig ? "Even wachten…" : "Verder naar het verhaal →"}
//         </button>

//         <Link href="/" className="terugLink">
//           ← Terug
//         </Link>
//       </div>

//       <div className="regLandschap" aria-hidden="true" />
//     </main>
//   );
// }

"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Kind = {
  naam: string;
  leeftijd: string;
};

const MAX_KINDEREN = 10;

export default function RegistratiePage() {
  const router = useRouter();

  const [kinderen, setKinderen] = useState<Kind[]>([
    { naam: "", leeftijd: "" },
  ]);

  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState("");

  function voegKindToe() {
    if (kinderen.length < MAX_KINDEREN) {
      setKinderen((vorige) => [...vorige, { naam: "", leeftijd: "" }]);
    }
  }

  function verwijderKind() {
    if (kinderen.length > 1) {
      setKinderen((vorige) => vorige.slice(0, -1));
    }
  }

  function wijzigKind(index: number, veld: keyof Kind, waarde: string) {
    setKinderen((vorige) =>
      vorige.map((kind, i) =>
        i === index ? { ...kind, [veld]: waarde } : kind,
      ),
    );
  }

  // Controleer of alle velden zijn ingevuld
  const formulierGeldig = kinderen.every(
    (kind) =>
      kind.naam.trim().length > 0 &&
      kind.leeftijd.trim() !== "" &&
      Number.isSafeInteger(Number(kind.leeftijd)) &&
      Number(kind.leeftijd) >= 0,
  );

  async function gaVerder() {
    if (!formulierGeldig || bezig) return;

    setBezig(true);
    setFout("");

    try {
      const response = await fetch("/api/registratie", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          leeftijden: kinderen.map((kind) => Number(kind.leeftijd)),
        }),
      });

      if (!response.ok) {
        throw new Error("Registratie mislukt");
      }

      const data = await response.json();

      sessionStorage.setItem("gouden-ei-kinderen", JSON.stringify(kinderen));

      sessionStorage.setItem("gouden-ei-session-id", String(data.session_id));

      router.push("/verhaal");
    } catch (error) {
      console.error("Registratiefout:", error);

      setFout("Oeps, er ging iets mis. Probeer het nog eens!");

      setBezig(false);
    }
  }

  return (
    <main className="reg">
      <div className="regBoomtakken" aria-hidden="true" />

      <div className="regInhoud">
        {/* BOVENSTE GEDEELTE */}

        <header className="regKop">
          <p className="regStap">Stap 1 van 2</p>

          <Image
            src="/Kuikentje.png"
            alt="Een vrolijk kuikentje in een ei"
            width={170}
            height={170}
            className="regKuiken"
            priority
          />

          <h1 className="regTitel">Wie gaat er mee op avontuur?</h1>

          <p className="regUitleg">
            Vul de naam en leeftijd in van de kinderen die Kiki helpen.
          </p>
        </header>

        {/* AANTAL KINDEREN */}

        <section className="regKaart">
          <h2 className="regKaartTitel">Aantal kinderen</h2>

          <div className="regTeller">
            <button
              type="button"
              className="regTellerKnop"
              onClick={verwijderKind}
              disabled={kinderen.length === 1}
              aria-label="Eén kind minder"
            >
              −
            </button>

            <span className="regTellerGetal" aria-live="polite">
              {kinderen.length}
            </span>

            <button
              type="button"
              className="regTellerKnop"
              onClick={voegKindToe}
              disabled={kinderen.length === MAX_KINDEREN}
              aria-label="Eén kind meer"
            >
              +
            </button>
          </div>
        </section>

        {/* GEGEVENS PER KIND */}

        {kinderen.map((kind, index) => (
          <section className="regKaart" key={index}>
            <div className="regKindKop">
              <h2 className="regKindNaamplaat">Avonturier {index + 1}</h2>

              <span className="regKindIcoon" aria-hidden="true">
                🌾
              </span>
            </div>

            {/* VOORNAAM */}

            <label className="regLabel" htmlFor={`naam-${index}`}>
              Voornaam
            </label>

            <input
              id={`naam-${index}`}
              className="regInvoer"
              type="text"
              placeholder="Typ je voornaam"
              maxLength={30}
              autoComplete="off"
              value={kind.naam}
              onChange={(e) => wijzigKind(index, "naam", e.target.value)}
            />

            {/* LEEFTIJD ZELF INVULLEN */}

            <div className="regLeeftijdVeld">
              <label className="regLabel" htmlFor={`leeftijd-${index}`}>
                Hoe oud ben je?
              </label>

              <input
                id={`leeftijd-${index}`}
                className="regInvoer"
                type="number"
                inputMode="numeric"
                placeholder="Typ je leeftijd"
                min={0}
                step={1}
                autoComplete="off"
                value={kind.leeftijd}
                onChange={(e) => wijzigKind(index, "leeftijd", e.target.value)}
              />
            </div>
          </section>
        ))}

        {/* FOUTMELDING */}

        {fout && (
          <p className="regFout" role="alert">
            {fout}
          </p>
        )}

        {/* VERDER NAAR HET VERHAAL */}

        <button
          type="button"
          className="knop"
          onClick={gaVerder}
          disabled={!formulierGeldig || bezig}
        >
          {bezig ? "Even wachten…" : "Verder naar het verhaal"}
        </button>

        <Link href="/" className="knopSecundair">
          Terug
        </Link>
      </div>

      <div className="regLandschap" aria-hidden="true" />
    </main>
  );
}
