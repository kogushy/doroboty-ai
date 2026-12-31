import { Link, useLocation, useParams, useSearchParams } from "react-router";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowUpRight, Users, MapPin, BriefcaseBusiness, Bookmark } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Search, ArrowRight, Monitor, X } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { ResponsivePanel } from "@/components/responsive-panel";
import { SalaryFact } from "@/features/jobs/salary-fact";
import { functionLabels } from "@/features/jobs/presentation";
import { CompanyLogo } from "@/features/jobs/company-logo";
import { LocationSelect } from "@/features/jobs/location-select";
import { PinHero } from "@/features/public/pin-hero";
import { PromoBanner } from "@/features/public/promo-banner";
import { JobCard } from "@/features/jobs/job-card";
import { GlobeMap } from "@/features/jobs/globe-map";
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  borderPath,
  mapAreaLabels,
  outlinePath,
  project,
  type MapArea,
} from "@/features/jobs/map-geo";
import { CategoryMark } from "@/features/public/category-mark";
import { CardPay } from "@/features/jobs/card-pay";
import { JobFiltersForm } from "@/features/jobs/job-filters";
import { JobPagination } from "@/features/jobs/job-pagination";
import { JobDescription } from "@/features/jobs/job-description";
import { filterJobs, parseJobFilters } from "@/features/jobs/filters";
import { paginateJobs, jobListingHref, type ListingView } from "@/features/jobs/pagination";
import {
  categoryLabels,
  remoteLabels,
  seniorityLabels,
  contractLabels,
} from "@/features/jobs/presentation";
import type { JobWithCompany } from "@/features/jobs/types";
import { usePrototype } from "./store";
import { currentPerson, publishedJobs } from "./model";
import { NotFound } from "./shell";
import { cn } from "@/lib/utils";

function offersWord(count: number) {
  if (count === 1) return "oferta";
  const tens = count % 100;
  return count % 10 >= 2 && count % 10 <= 4 && (tens < 12 || tens > 14) ? "oferty" : "ofert";
}

function chipLabel(key: string, value: string) {
  if (key === "salaryMin") return `od ${Number(value).toLocaleString("pl-PL")} zł`;
  if (key === "salaryMax") return `do ${Number(value).toLocaleString("pl-PL")} zł`;
  const labels: Record<string, Record<string, string>> = {
    category: categoryLabels,
    function: functionLabels,
    remote: remoteLabels,
    seniority: seniorityLabels,
    contract: contractLabels,
  };
  return labels[key]?.[value] ?? value;
}

/** Which marker an offer belongs to: a city in Poland, a country in Europe, one spot for the world. */
function mapGroup(area: MapArea, job: JobWithCompany) {
  const { longitude, latitude } = job.coordinates!;
  if (area === "poland") {
    const key = job.locations[0].trim().toLocaleLowerCase("pl");
    return { key, label: job.locations.join(" / "), longitude, latitude };
  }
  if (area === "europe" && job.locations[0] === "Europa")
    return { key: "europe", label: "Europa", longitude: 9, latitude: 49 };
  const label = area === "europe" ? "Polska" : "Europa";
  return { key: label, label, longitude: 19.4, latitude: 52.1 };
}

function LocalMap({ jobs }: { jobs: JobWithCompany[] }) {
  const [area, setArea] = useState<MapArea>("poland");
  const [selected, setSelected] = useState<string | null>(null);
  const located = jobs.filter((x) => x.coordinates);
  const groups = new Map<string, ReturnType<typeof mapGroup> & { jobs: JobWithCompany[] }>();
  for (const x of located) {
    const group = mapGroup(area, x);
    const known = groups.get(group.key);
    if (known) known.jobs.push(x);
    else groups.set(group.key, { ...group, jobs: [x] });
  }
  const current = selected ? groups.get(selected) : undefined;
  const job = current?.jobs[0];
  const pin = (
    group: ReturnType<typeof mapGroup> & { jobs: JobWithCompany[] },
    position: CSSProperties,
  ) => (
    <Button
      key={group.key}
      className="prototype-map-pin"
      size="icon-sm"
      variant={selected === group.key ? "default" : "outline"}
      style={position}
      aria-label={`${group.label}: ${group.jobs.length} ofert`}
      aria-pressed={selected === group.key}
      onClick={() => setSelected(group.key)}
    >
      {group.jobs.length > 1 ? group.jobs.length : <MapPin />}
    </Button>
  );
  return (
    <div className="prototype-map-layout">
      <div className="dr-mapcol">
        <div
          className="pp-results-controls dr-scope"
          role="group"
          aria-label="Zakres mapy"
          style={{ "--seg-i": Object.keys(mapAreaLabels).indexOf(area) } as CSSProperties}
        >
          {(Object.keys(mapAreaLabels) as MapArea[]).map((key) => (
            <button
              key={key}
              type="button"
              className="pp-view-link"
              aria-current={area === key ? "true" : undefined}
              onClick={() => {
                setArea(key);
                setSelected(null);
              }}
            >
              {mapAreaLabels[key]}
            </button>
          ))}
        </div>
        <div
          className="prototype-map"
          role="region"
          aria-label={`Mapa ofert: ${mapAreaLabels[area]}`}
        >
          {area === "world" ? (
            <GlobeMap markers={[...groups.values()]} marker={pin} />
          ) : (
            <>
              <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
                <path d={outlinePath(area)} />
                <clipPath id="dr-map-land">
                  <path d={outlinePath(area)} />
                </clipPath>
                <path className="dr-borders" d={borderPath(area)} clipPath="url(#dr-map-land)" />
              </svg>
              {[...groups.values()].map((group) => {
                const point = project(area, group.longitude, group.latitude);
                return pin(group, {
                  left: `${(point.x / MAP_WIDTH) * 100}%`,
                  top: `${(point.y / MAP_HEIGHT) * 100}%`,
                });
              })}
            </>
          )}
        </div>
      </div>
      <div className="prototype-panel">
        {job ? (
          <>
            <h2>{job.title}</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Oferty w tej lokalizacji: {current!.jobs.length}
            </p>
            <p className="my-3">
              {job.company.name} · {job.locations.join(" / ")}
            </p>
            <Link to={`/oferty/${job.slug}`} className={buttonVariants({ variant: "outline" })}>
              Zobacz rolę
            </Link>
          </>
        ) : (
          <p>Wybierz znacznik, aby zobaczyć ofertę.</p>
        )}
        <ul className="dr-maplist">
          {jobs.map((x) => (
            <li key={x.id}>
              <Link to={`/oferty/${x.slug}`} data-here={current?.jobs.includes(x) ? "" : undefined}>
                <CategoryMark category={x.category} />
                <strong>{x.title}</strong>
                <span>
                  {x.company.name} · {x.locations.join(" / ")}
                </span>
                <span className="dr-mappay">
                  <CardPay job={x} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
export function JobsPage() {
  const { state } = usePrototype();
  const person = currentPerson(state);
  const [params, setParams] = useSearchParams();
  const filters = parseJobFilters(Object.fromEntries(params));
  const chipButtons = useRef(new Map<string, HTMLButtonElement>());
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const pendingChipFocus = useRef<string | null>(null);
  useEffect(() => {
    const target = pendingChipFocus.current;
    if (!target) return;
    (chipButtons.current.get(target) ?? resultsHeading.current)?.focus();
    pendingChipFocus.current = null;
  }, [params]);
  const all = publishedJobs(state);
  const jobs = filterJobs(all, filters);
  const pagination = paginateJobs(jobs, filters.page);
  const viewParam = params.get("view");
  const view: ListingView = viewParam === "map" || viewParam === "rows" ? viewParam : "tiles";
  const savedIds =
    person?.role === "candidate"
      ? new Set(state.saved.filter((x) => x.candidateId === person.id).map((x) => x.jobId))
      : undefined;
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }
  const chips = Object.entries(filters)
    .filter(([name, value]) => name !== "page" && value)
    .flatMap(([key, value]) =>
      String(value)
        .split(key === "query" ? "\n" : ",")
        .map((item) => ({ key, value: item, id: `${key}:${item}` })),
    );
  function removeFilter(chip: (typeof chips)[number]) {
    const index = chips.findIndex((x) => x.id === chip.id);
    pendingChipFocus.current = chips[index + 1]?.id ?? chips[index - 1]?.id ?? "results";
    const rest = chips.filter((x) => x.key === chip.key && x.id !== chip.id);
    change(chip.key, rest.map((x) => x.value).join(","));
  }
  function reset() {
    setParams(view === "tiles" ? {} : { view });
  }
  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const key of ["query", "location"]) {
      const value = String(data.get(key) ?? "").trim();
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
  }
  const locations = [...new Set(all.flatMap((x) => x.locations))];
  return (
    <>
      <section className="pp-intro-section" data-pins>
        <div className="pp-container">
          <div className="pp-intro-grid">
            <div className="pp-intro-copy">
              <h1>
                Dobra robota.
                <br />
                <span>Z AI w środku.</span>
              </h1>
              <p>
                Dla ludzi, którzy tworzą, wdrażają i rozwijają AI.
                <br />
                Znajdź rolę, w której zrobisz coś dobrego.
              </p>
            </div>
            <PinHero
              category={
                filters.category === "build" ||
                filters.category === "apply" ||
                filters.category === "lead"
                  ? filters.category
                  : undefined
              }
            />
          </div>
          <form
            key={`${filters.query ?? ""}:${filters.location ?? ""}`}
            className="pp-search-form"
            onSubmit={search}
          >
            <label className="pp-search-field">
              <span>
                <Search className="pp-icon" />
              </span>
              <span className="sr-only">Szukaj ofert</span>
              <input
                name="query"
                aria-label="Szukaj ofert"
                maxLength={100}
                defaultValue={filters.query ?? ""}
                placeholder="Stanowisko, firma lub słowo kluczowe"
              />
            </label>
            <LocationSelect
              defaultValue={filters.location ?? ""}
              options={[
                "",
                ...locations,
                ...(filters.location && !locations.includes(filters.location)
                  ? [filters.location]
                  : []),
              ].map((value) => ({
                value,
                label: value ? value.split(",").join(", ") : "Cała Polska",
                count: filterJobs(all, { ...filters, location: value || undefined }).length,
              }))}
            />
            <span className="dimple">
              <Button type="submit" className="pp-search-submit btn">
                Szukaj
              </Button>
            </span>
          </form>
          <div className="pp-category-tabs" aria-label="Kategorie ofert">
            {(
              [
                ["", "Wszystkie", ""],
                ["build", "Build", "Twórz AI"],
                ["apply", "Apply", "Wdrażaj AI"],
                ["lead", "Lead", "Wyznaczaj kierunek"],
              ] as const
            ).map(([key, label, description]) => (
              <button
                key={key}
                className={cn("pp-category-tab", (filters.category ?? "") === key && "pp-selected")}
                aria-pressed={(filters.category ?? "") === key}
                onClick={() => change("category", key)}
              >
                <span>
                  <b>{label}</b>
                  <small>{description}</small>
                </span>
                <span className="pp-category-count">
                  {filterJobs(all, { ...filters, category: key || undefined }).length}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="pp-container pp-board-layout">
        <div className="pp-filter-position">
          <ResponsivePanel
            title="Filtry"
            description="Wyniki zmieniają się od razu."
            onReset={reset}
            resultCount={jobs.length}
          >
            <JobFiltersForm jobs={all} filters={filters} onChange={change} onReset={reset} />
          </ResponsivePanel>
        </div>
        <div className="pp-results-column">
          <div className="pp-results-heading">
            <div className="pp-results-title">
              <h2 ref={resultsHeading} tabIndex={-1}>
                Oferty pracy
              </h2>
              <span role="status">
                {jobs.length} {offersWord(jobs.length)}
              </span>
            </div>
            <div className="pp-results-controls">
              {(
                [
                  ["rows", "Lista"],
                  ["tiles", "Kafelki"],
                  ["map", "Mapa"],
                ] as const
              ).map(([key, label]) => (
                <Link
                  key={key}
                  className="pp-view-link"
                  aria-current={view === key ? "page" : undefined}
                  to={jobListingHref(filters, 1, key)}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
          {chips.length > 0 && (
            <div className="pp-active-filters">
              {chips.map((chip) => (
                <button
                  className="pp-filter-chip"
                  key={chip.id}
                  aria-label={`Usuń filtr: ${chip.value}`}
                  ref={(element) => {
                    if (element) chipButtons.current.set(chip.id, element);
                    else chipButtons.current.delete(chip.id);
                  }}
                  onClick={() => removeFilter(chip)}
                >
                  {chipLabel(chip.key, chip.value)} <X className="pp-icon" />
                </button>
              ))}
              <button className="pp-text-button" onClick={reset}>
                Wyczyść
              </button>
            </div>
          )}
          {jobs.length ? (
            view === "map" ? (
              <LocalMap jobs={jobs} />
            ) : (
              <>
                <div className={cn("pp-job-list", view === "rows" && "dr-rows")}>
                  {pagination.items.map((job, index) => (
                    <Fragment key={job.id}>
                      <JobCard job={job} saved={savedIds?.has(job.id)} />
                      {index === Math.min(2, pagination.items.length - 1) &&
                        (!person || person.role === "employer") && <PromoBanner />}
                    </Fragment>
                  ))}
                </div>
                <JobPagination pagination={pagination} filters={filters} view={view} />
              </>
            )
          ) : (
            <div className="dr-empty">
              <svg viewBox="0 0 208 96" aria-hidden="true">
                {[4, 72, 140].map((x) => (
                  <g key={x}>
                    <rect className="card" x={x} y="8" width="64" height="80" rx="8" />
                    <rect className="bar" x={x + 10} y="22" width="36" height="6" rx="3" />
                    <rect className="bar" x={x + 10} y="40" width="44" height="10" rx="3" />
                    <rect className="bar" x={x + 10} y="68" width="24" height="6" rx="3" />
                  </g>
                ))}
              </svg>
              <h3>
                {filters.category
                  ? `Brak ofert w ${categoryLabels[filters.category]}`
                  : "Brak ofert dla tych filtrów"}
              </h3>
              <p>Wyczyść część kryteriów i spróbuj ponownie.</p>
              <div>
                <Button onClick={reset}>Wyczyść filtry</Button>
                {filters.category && (
                  <Button variant="outline" onClick={() => change("category", "")}>
                    Pokaż wszystkie kategorie
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function JobPage() {
  const { slug } = useParams();
  const location = useLocation();
  useEffect(() => {
    const target =
      location.hash === "#role" ? "role" : location.hash === "#employer" ? "employer" : null;
    if (!target) return;
    // Run after the shell's route focus handling, including direct deep links.
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(target);
      section?.focus({ preventScroll: true });
      section?.scrollIntoView({ behavior: "instant", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash, location.key, slug]);
  const { state, run } = usePrototype();
  const person = currentPerson(state);
  const job = publishedJobs(state).find((x) => x.slug === slug);
  if (!job) return <NotFound />;
  const saved = state.saved.some((x) => x.candidateId === person?.id && x.jobId === job.id);
  const submitted = state.applications.find(
    (x) => x.candidateId === person?.id && x.jobId === job.id,
  );
  const related = publishedJobs(state)
    .filter((x) => x.id !== job.id)
    .sort((a, b) => Number(b.category === job.category) - Number(a.category === job.category))
    .slice(0, 3);
  return (
    <article className="pp-offer-page pp-container pp-offer-main">
      <nav className="pp-offer-breadcrumb" aria-label="Powrót do ofert">
        <BackLink to="/oferty">Wróć do ofert</BackLink>
        <span>{job.company.name}</span>
      </nav>
      <div className="pp-offer-grid">
        <header className="pp-offer-hero">
          <div className="pp-offer-identity">
            <CompanyLogo company={job.company} />
            <div>
              <Link className="pp-offer-company-link" to={`/firmy/${job.company.slug}`}>
                {job.company.name}
                <ArrowUpRight className="pp-icon" />
              </Link>
              <p className="pp-offer-date">
                Opublikowano {new Intl.DateTimeFormat("pl-PL").format(new Date(job.publishedAt))}
              </p>
            </div>
            <span className="pp-offer-category">{categoryLabels[job.category]}</span>
          </div>
          <h1>{job.title}</h1>
          <div className="pp-offer-key-facts">
            <span>
              <MapPin className="pp-icon" />
              {job.locations.join(" / ")}
            </span>
            <span>
              <Monitor className="pp-icon" />
              {remoteLabels[job.remoteStatus]}
            </span>
            <span>
              <BriefcaseBusiness className="pp-icon" />
              {seniorityLabels[job.seniority]}
            </span>
          </div>
          <div className="pp-offer-skill-row">
            <span>{functionLabels[job.function]}</span>
          </div>
          <div className="pp-offer-hero-bottom">
            <span>{job.summary}</span>
          </div>
        </header>
        <aside className="pp-offer-sidebar">
          <div className="pp-offer-action-card">
            <div className="pp-offer-pay">
              <p className="pp-offer-eyebrow">Wynagrodzenie</p>
              <SalaryFact job={job} />
            </div>
            <h2 className="sr-only">Konkrety</h2>
            <dl className="pp-offer-terms">
              {[
                ["Forma współpracy", contractLabels[job.contract]],
                ["Tryb pracy", remoteLabels[job.remoteStatus]],
                ["Lokalizacja", job.locations.join(" / ")],
                ["Doświadczenie", seniorityLabels[job.seniority]],
              ].map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="pp-offer-actions">
              {person?.role === "candidate" ? (
                <>
                  <Link
                    className={buttonVariants()}
                    to={submitted ? `/app/aplikacje/${submitted.id}` : `/aplikuj/${job.slug}`}
                  >
                    {submitted ? "Zobacz swoją aplikację" : "Aplikuj"}
                    <ArrowRight />
                  </Link>
                  <Button
                    variant="outline"
                    aria-label="Zapisz ofertę"
                    aria-pressed={saved}
                    onClick={() => run({ type: "toggle_saved", jobId: job.id })}
                  >
                    <Bookmark className={cn(saved && "fill-current")} />
                    Zapisz ofertę
                  </Button>
                </>
              ) : !person ? (
                <Link
                  className={buttonVariants()}
                  to={`/auth/sign-in?audience=candidate&next=${encodeURIComponent(`/aplikuj/${job.slug}`)}`}
                >
                  Wybierz osobę i aplikuj
                </Link>
              ) : (
                <p>Aplikacje są dostępne z profilu kandydata.</p>
              )}
              <p>Prototyp: aplikacja zostaje w tym przeglądarkowym scenariuszu.</p>
            </div>
          </div>
        </aside>
        <div className="pp-offer-description">
          <nav className="pp-offer-section-nav" aria-label="Sekcje oferty">
            <Link to={{ pathname: `/oferty/${job.slug}`, hash: "#role" }}>O roli</Link>
            <Link to={{ pathname: `/oferty/${job.slug}`, hash: "#employer" }}>O firmie</Link>
          </nav>
          <div className="pp-offer-reading">
            <section id="role" tabIndex={-1} className="pp-offer-section">
              <h2>O roli</h2>
              <JobDescription description={job.description} />
            </section>
          </div>
        </div>
        <section className="pp-offer-employer" id="employer" tabIndex={-1}>
          <div className="pp-employer-top">
            <CompanyLogo company={job.company} />
            <div>
              <p className="pp-offer-eyebrow">Poznaj firmę</p>
              <h2>{job.company.name}</h2>
            </div>
          </div>
          <div className="pp-employer-copy">
            <div>
              <p>{job.company.description}</p>
              <Link
                className={buttonVariants({ variant: "outline", size: "sm" })}
                to={`/firmy/${job.company.slug}`}
              >
                Oferty tej firmy <ArrowRight />
              </Link>
            </div>
          </div>
        </section>
      </div>
      {related.length > 0 && (
        <section className="pp-offer-related">
          <div className="pp-offer-related-heading">
            <h2>Może też Cię zainteresować</h2>
            <Link to="/oferty">
              Wszystkie oferty <ArrowRight className="pp-icon" />
            </Link>
          </div>
          <div className="pp-job-list">
            {related.map((x) => (
              <JobCard key={x.id} job={x} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export function CompanyPage() {
  const { slug } = useParams();
  const { state } = usePrototype();
  const company = state.companies.find((x) => x.slug === slug);
  if (!company) return <NotFound />;
  const jobs = publishedJobs(state).filter((x) => x.companyId === company.id);
  return (
    <article className="mx-auto max-w-[1360px] px-5 py-14 lg:px-8 lg:py-20">
      <div className="grid gap-8 pb-12 shadow-[var(--gui-divider-bottom-shadow)] lg:grid-cols-[1fr_320px]">
        <div>
          <CompanyLogo company={company} size="large" />
          <h1 className="mt-3 text-4xl font-semibold tracking-[var(--gui-tracking-s)] sm:text-5xl">
            {company.name}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed">{company.summary}</p>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {company.description}
          </p>
        </div>
        <dl className="h-fit rounded-xl bg-muted/35 p-6 text-sm">
          <div className="flex gap-2">
            <MapPin className="size-5" />
            <div>
              <dt className="font-medium">Lokalizacja</dt>
              <dd className="mt-1 text-muted-foreground">{company.location}</dd>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Users className="size-5" />
            <div>
              <dt className="font-medium">Wielkość</dt>
              <dd className="mt-1 text-muted-foreground">{company.sizeLabel}</dd>
            </div>
          </div>
          {/^https?:\/\//i.test(company.websiteUrl) && (
            <a
              className="mt-6 inline-flex items-center gap-2 font-medium text-[var(--gui-link)] hover:underline"
              href={company.websiteUrl}
              target="_blank"
              rel="noreferrer"
            >
              Strona firmy <ArrowUpRight className="size-4" />
            </a>
          )}
        </dl>
      </div>
      <section className="py-12">
        <h2 className="text-2xl font-semibold">Otwarte role</h2>
        {jobs.length > 0 ? (
          <div className="mt-7 pp-job-list">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <p className="mt-5 text-lg">Ta firma nie ma teraz aktywnych ofert.</p>
        )}
      </section>
    </article>
  );
}
