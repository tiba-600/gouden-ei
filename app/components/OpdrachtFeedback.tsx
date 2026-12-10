import Link from "next/link";
import { FEEDBACK } from "../../lib/feedback";

type Props = {
  juist: boolean;
  symbool: string;
  symboolNaam: string;
  volgendeHref: string;
  volgendeTekst?: string;
  onOpnieuw: () => void;
};

export default function OpdrachtFeedback({
  juist,
  symbool,
  symboolNaam,
  volgendeHref,
  volgendeTekst,
  onOpnieuw,
}: Props) {
  if (juist) {
    return (
      <section className="opFeedback opFeedbackJuist" role="status">
        <h2 className="opFeedbackTitel">{FEEDBACK.juist.titel}</h2>
        <p className="opFeedbackTekst">{FEEDBACK.juist.tekst}</p>

        <div className="opSymbool">
          <span className="opSymboolPlaatje" aria-hidden="true">
            {symbool}
          </span>
          <span className="opSymboolNaam">Nieuw symbool: {symboolNaam}</span>
        </div>

        <Link href={volgendeHref} className="knop">
          {volgendeTekst ?? FEEDBACK.juist.knop} →
        </Link>
      </section>
    );
  }

  return (
    <section className="opFeedback opFeedbackFout" role="status">
      <h2 className="opFeedbackTitel">{FEEDBACK.fout.titel}</h2>
      <p className="opFeedbackTekst">{FEEDBACK.fout.tekst}</p>

      <button type="button" className="knop" onClick={onOpnieuw}>
        {FEEDBACK.fout.knop}
      </button>
    </section>
  );
}