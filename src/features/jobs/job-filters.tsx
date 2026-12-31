import { useId, useState, type ReactNode } from "react";
import { ChevronDown, MapPin, Search, X } from "lucide-react";
import { filterJobs, isMonthlyPln } from "./filters";
import { contractLabels, functionLabels, remoteLabels, seniorityLabels } from "./presentation";
import { allSkills } from "./skills";
import type { JobFilters, JobWithCompany } from "./types";

type ListKey = "function" | "skills" | "remote" | "seniority" | "contract" | "location";
type Option = { value: string; label: string; count: number };

const VISIBLE = 5;
const money = (value: number) => value.toLocaleString("pl-PL");
const selectedOf = (filters: JobFilters, key: ListKey) => filters[key]?.split(",") ?? [];
const matches = (text: string, needle: string) =>
  text.toLocaleLowerCase("pl").includes(needle.trim().toLocaleLowerCase("pl"));

function Section({
  title,
  count,
  summary,
  defaultOpen,
  forceOpen,
  children,
}: {
  title: string;
  count: number;
  summary: string;
  defaultOpen?: boolean;
  forceOpen: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  const id = useId();
  const expanded = open || forceOpen;
  return (
    <div className="fp-g">
      <h3>
        <button
          type="button"
          className="fp-at"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setOpen(!expanded)}
        >
          {title}
          {count > 0 && <span className="fp-n">{count}</span>}
          {!expanded && <span className="fp-as">{summary}</span>}
          <ChevronDown className="chev" aria-hidden="true" />
        </button>
      </h3>
      <div id={id} className="fp-b" role="group" aria-label={title} hidden={!expanded}>
        {children}
      </div>
    </div>
  );
}

function Checks({
  options,
  selected,
  toggle,
}: {
  options: Option[];
  selected: string[];
  toggle: (value: string) => void;
}) {
  return (
    <div className="fp-checks">
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="checkbox"
            aria-label={option.label}
            checked={selected.includes(option.value)}
            onChange={() => toggle(option.value)}
          />
          <span>{option.label}</span>
          <small aria-hidden="true">{option.count}</small>
        </label>
      ))}
    </div>
  );
}

/** Search field with a multi-select list, and the picked values as removable tags below. */
function Combo({
  icon,
  label,
  removeLabel,
  options,
  selected,
  tags = selected,
  toggle,
}: {
  icon: ReactNode;
  label: string;
  removeLabel: string;
  options: Option[];
  selected: string[];
  /** Picked values with no other visible control. */
  tags?: string[];
  toggle: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const found = options.filter((option) => matches(option.label, text));
  return (
    <div
      className="fp-cb"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <div className="fp-field">
        {icon}
        <input
          aria-label={label}
          placeholder={label}
          value={text}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setText(event.target.value);
            setOpen(true);
          }}
        />
        <ChevronDown aria-hidden="true" />
      </div>
      {open && (
        <div className="fp-lb" tabIndex={-1}>
          {found.length ? (
            <Checks options={found} selected={selected} toggle={toggle} />
          ) : (
            <p className="fp-none">Brak wyników dla „{text.trim()}”</p>
          )}
        </div>
      )}
      {tags.length > 0 && (
        <div className="fp-sel">
          {tags.map((value) => (
            <button
              type="button"
              key={value}
              aria-label={`${removeLabel} ${value}`}
              onClick={() => toggle(value)}
            >
              {options.find((option) => option.value === value)?.label ?? value}{" "}
              <X aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Chips({
  options,
  selected,
  toggle,
}: {
  options: Option[];
  selected: string[];
  toggle: (value: string) => void;
}) {
  return (
    <div className="fp-chips">
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          className="fp-chip"
          aria-label={option.label}
          aria-pressed={selected.includes(option.value)}
          onClick={() => toggle(option.value)}
        >
          {option.label} <small aria-hidden="true">{option.count}</small>
        </button>
      ))}
    </div>
  );
}
function Salary({
  jobs,
  min,
  max,
  onChange,
}: {
  jobs: JobWithCompany[];
  min?: number;
  max?: number;
  onChange: (key: string, value: string) => void;
}) {
  const priced = jobs.filter(isMonthlyPln);
  const top = Math.ceil(Math.max(1000, ...priced.map((x) => x.salaryMax ?? x.salaryMin!)) / 1000);
  const ceiling = top * 1000;
  const [draft, setDraft] = useState({ min: min ?? 0, max: max ?? ceiling });
  const [applied, setApplied] = useState(`${min}:${max}`);
  if (applied !== `${min}:${max}`) {
    setApplied(`${min}:${max}`);
    setDraft({ min: min ?? 0, max: max ?? ceiling });
  }
  const bars = Array.from({ length: 20 }, (_, index) => {
    const from = (ceiling / 20) * index;
    const to = from + ceiling / 20;
    return {
      from,
      to,
      count: priced.filter((x) => x.salaryMin! < to && (x.salaryMax ?? x.salaryMin!) >= from)
        .length,
    };
  });
  const tallest = Math.max(1, ...bars.map((bar) => bar.count));
  // Applied on release, so dragging does not fill the browser history.
  function commit() {
    const low = Math.min(draft.min, draft.max);
    const high = Math.max(draft.min, draft.max);
    const nextMin = low > 0 ? String(low) : "";
    const nextMax = high < ceiling && high > 0 ? String(high) : "";
    if (nextMin !== String(min ?? "")) onChange("salaryMin", nextMin);
    else if (nextMax !== String(max ?? "")) onChange("salaryMax", nextMax);
  }
  return (
    <>
      <div className="fp-hist" aria-hidden="true">
        {bars.map((bar) => (
          <span
            key={bar.from}
            className={bar.to > draft.min && bar.from < draft.max ? "on" : undefined}
            style={{ height: `${Math.max(6, (bar.count / tallest) * 100)}%` }}
          />
        ))}
      </div>
      <div className="fp-dual">
        {(["min", "max"] as const).map((edge) => (
          <input
            key={edge}
            type="range"
            min={0}
            max={ceiling}
            step={1000}
            aria-label={edge === "min" ? "Wynagrodzenie od, suwak" : "Wynagrodzenie do, suwak"}
            value={draft[edge]}
            onChange={(event) => setDraft({ ...draft, [edge]: Number(event.target.value) })}
            onPointerUp={commit}
            onKeyUp={commit}
          />
        ))}
      </div>
      <div className="fp-nums">
        {(["min", "max"] as const).map((edge) => (
          <label key={edge}>
            {edge === "min" ? "od" : "do"}
            <input
              inputMode="numeric"
              value={draft[edge] || ""}
              onChange={(event) =>
                setDraft({ ...draft, [edge]: Number(event.target.value.replace(/\D/g, "")) })
              }
              onBlur={commit}
              onKeyDown={(event) => {
                if (event.key === "Enter") commit();
              }}
            />
          </label>
        ))}
      </div>
      <p className="fp-none">Dotyczy ofert z widełkami w zł za miesiąc.</p>
    </>
  );
}

export function JobFiltersForm({
  jobs,
  filters,
  onChange,
  onReset,
}: {
  jobs: JobWithCompany[];
  filters: JobFilters;
  onChange: (key: string, value: string) => void;
  onReset: () => void;
}) {
  const [needle, setNeedle] = useState("");
  const [showAll, setShowAll] = useState<ListKey[]>([]);
  const searching = needle.trim() !== "";

  function options(key: ListKey, labels: Record<string, string>): Option[] {
    return Object.entries(labels).map(([value, label]) => ({
      value,
      label,
      count: filterJobs(jobs, { ...filters, [key]: value }).length,
    }));
  }
  function toggle(key: ListKey, value: string) {
    const selected = selectedOf(filters, key);
    const next = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];
    onChange(key, next.join(","));
  }

  const cities = [
    ...new Set([...jobs.flatMap((x) => x.locations), ...selectedOf(filters, "location")]),
  ];
  const groups = [
    ["location", "Lokalizacja", Object.fromEntries(cities.map((city) => [city, city])), true],
    ["remote", "Tryb pracy", remoteLabels, true],
    ["contract", "Umowa", contractLabels, false],
    ["function", "Rola / stanowisko", functionLabels, true],
    ["seniority", "Poziom", seniorityLabels, true],
    ["skills", "Umiejętności i stack", Object.fromEntries(allSkills.map((x) => [x, x])), true],
  ] as const;

  const salaryCount = Number(Boolean(filters.salaryMin)) + Number(Boolean(filters.salaryMax));
  const chosen =
    salaryCount + groups.reduce((sum, [key]) => sum + selectedOf(filters, key).length, 0);
  const salarySummary = filters.salaryMin
    ? `od ${money(filters.salaryMin)} zł`
    : filters.salaryMax
      ? `do ${money(filters.salaryMax)} zł`
      : "Dowolne";

  const salary = (!searching || matches("Wynagrodzenie", needle)) && (
    <Section
      key="salary"
      title="Wynagrodzenie"
      count={salaryCount}
      summary={salarySummary}
      forceOpen={searching}
    >
      <Salary jobs={jobs} min={filters.salaryMin} max={filters.salaryMax} onChange={onChange} />
    </Section>
  );

  const sections = groups.map(([key, title, labels, defaultOpen]) => {
    const selected = selectedOf(filters, key);
    let list = options(key, labels);
    if (searching && !matches(title, needle))
      list = list.filter((option) => matches(option.label, needle));
    if (!list.length) return null;
    // Long lists keep the most common options in view; the rest sit behind a search field.
    const long = (key === "function" || key === "skills") && !searching && list.length > VISIBLE;
    const more = showAll.includes(key);
    let all = list;
    if (long) {
      const total = (value: string) => filterJobs(jobs, { page: 1, [key]: value }).length;
      all = [...list].sort((a, b) => total(b.value) - total(a.value));
      list = all.slice(0, VISIBLE);
    }
    const shown = list.map((option) => option.value);
    // A picked skill outside the chips keeps the search field open, with a tag below it.
    const extra = long ? selected.filter((value) => !shown.includes(value)) : [];
    const pick = (value: string) => toggle(key, value);
    // A picked role stays visible as a row.
    if (long && key === "function")
      list = all.filter((option) => shown.includes(option.value) || extra.includes(option.value));
    const pinned = key === "skills" && extra.length > 0;
    return (
      <Section
        key={key}
        title={title}
        count={selected.length}
        summary={
          selected.map((value) => labels[value as keyof typeof labels]).join(", ") || "Dowolne"
        }
        defaultOpen={defaultOpen}
        forceOpen={searching}
      >
        {key === "location" ? (
          <Combo
            icon={<MapPin aria-hidden="true" />}
            label="Wpisz miasto"
            removeLabel="Usuń miasto"
            options={list}
            selected={selected}
            toggle={pick}
          />
        ) : key === "skills" ? (
          <Chips options={list} selected={selected} toggle={pick} />
        ) : (
          <Checks options={list} selected={selected} toggle={pick} />
        )}
        {long && !pinned && (
          <button
            type="button"
            className="fp-more"
            aria-expanded={more}
            onClick={() =>
              setShowAll(more ? showAll.filter((item) => item !== key) : [...showAll, key])
            }
          >
            {more ? (
              "Pokaż mniej"
            ) : (
              <>
                Pokaż więcej <span>+{all.length - VISIBLE}</span>
              </>
            )}
          </button>
        )}
        {long && (more || pinned) && (
          <div className="fp-skx">
            <Combo
              icon={<Search aria-hidden="true" />}
              label={key === "skills" ? "Szukaj umiejętności" : "Szukaj roli"}
              removeLabel={key === "skills" ? "Usuń umiejętność" : "Usuń rolę"}
              options={all}
              selected={selected}
              tags={key === "skills" ? extra : []}
              toggle={pick}
            />
          </div>
        )}
      </Section>
    );
  });
  sections.splice(5, 0, salary || null);

  return (
    <div className="fp-panel">
      <div className="fp-h">
        <h2>Filtry</h2>
        {chosen > 0 && (
          <button type="button" className="fp-clr" onClick={onReset}>
            Wyczyść <b aria-hidden="true">{chosen}</b>
          </button>
        )}
      </div>
      <div className="fp-field fp-q">
        <Search aria-hidden="true" />
        <input
          aria-label="Szukaj filtra"
          placeholder="Szukaj filtra"
          value={needle}
          onChange={(event) => setNeedle(event.target.value)}
        />
      </div>
      {sections.some(Boolean) ? sections : <p className="fp-none">Brak pasujących filtrów.</p>}
    </div>
  );
}
