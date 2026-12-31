import type { Job } from "./types";
import { contractLabels } from "./presentation";

const shortContract: Record<Job["contract"], string> = {
  employment: "UoP",
  b2b: "B2B",
  mandate: "Zlecenie",
};

/** Card row as in the listing: amount and a short contract name; the basis is in the tooltip. */
export function CardPay({ job }: { job: Job }) {
  const amount = [job.salaryMin, job.salaryMax]
    .filter((x): x is number => x !== undefined)
    .map((x) => new Intl.NumberFormat("pl-PL").format(x))
    .join("–");
  const year = job.salaryPeriod === "year";
  const basis = `${contractLabels[job.contract]} · ${
    job.salaryKind === "net" ? "netto" + (job.contract === "b2b" ? " + VAT" : "") : "brutto"
  } / ${year ? "rok" : "mies."}`;
  return (
    <>
      {amount ? (
        <b className="pp-salary-tag">
          {amount} {job.salaryCurrency === "EUR" ? "EUR" : "zł"}
          {year && " / rok"}
        </b>
      ) : (
        <b className="pp-salary-missing">Nie podano wynagrodzenia</b>
      )}
      <span title={amount ? basis : contractLabels[job.contract]}>
        {shortContract[job.contract]}
      </span>
    </>
  );
}
