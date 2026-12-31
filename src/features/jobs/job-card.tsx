import { Link } from "react-router";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePrototype } from "@/features/prototype/store";
import type { JobWithCompany } from "./types";
import { categoryLabels, functionLabels, remoteLabels, seniorityLabels } from "./presentation";
import { CompanyLogo } from "./company-logo";
import { SalaryFact } from "./salary-fact";
export function JobCard({ job, saved }: { job: JobWithCompany; saved?: boolean }) {
  const { run } = usePrototype();
  return (
    <article className="pp-job-card">
      <div className="dr-card">
        <CompanyLogo company={job.company} />
        <div className="dr-head">
          <h3 className="pp-job-title">
            <Link to={`/oferty/${job.slug}`} title={job.title}>
              {job.title}
            </Link>
          </h3>
          <p className="dr-co">
            <Link className="pp-job-company" to={`/firmy/${job.company.slug}`}>
              {job.company.name}
            </Link>{" "}
            · {job.locations.join(" / ")}
          </p>
        </div>
        <span className="dr-cat">{categoryLabels[job.category]}</span>
        <div className="dr-facts">
          <SalaryFact job={job} />
          <span>
            {remoteLabels[job.remoteStatus]} · {seniorityLabels[job.seniority]}
          </span>
        </div>
        <div className="dr-foot">
          <div className="pp-job-tags">
            <span>{functionLabels[job.function]}</span>
          </div>
          <span className="pp-job-age">
            {new Intl.DateTimeFormat("pl-PL").format(new Date(job.publishedAt))}
          </span>
          {saved !== undefined && (
            <Button
              className="pp-save-button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Zapisz ofertę: ${job.title}`}
              aria-pressed={saved}
              onClick={() => run({ type: "toggle_saved", jobId: job.id })}
            >
              <Bookmark className="pp-icon" />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
