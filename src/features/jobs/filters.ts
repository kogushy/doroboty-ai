import { z } from "zod";
import { allSkills, jobSkills } from "./skills";
import {
  contractTypes,
  jobCategories,
  jobFunctions,
  remoteStatuses,
  seniorityLevels,
  type JobFilters,
  type JobWithCompany,
} from "@/features/jobs/types";

export type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value.at(0) : value;
const optional = (value: string | string[] | undefined) => first(value) || undefined;

/** Checkbox groups allow several values, joined with commas in the URL. */
const list = <T extends string>(values: readonly [T, ...T[]]) =>
  z
    .string()
    .refine((value) =>
      value.split(",").every((item) => (values as readonly string[]).includes(item)),
    )
    .optional();
const amount = z.coerce.number().int().min(1).max(1_000_000).optional().catch(undefined);

/** Salary filtering covers monthly PLN ranges only; other bases are not comparable. */
export const isMonthlyPln = (job: JobWithCompany) =>
  job.salaryCurrency !== "EUR" && job.salaryPeriod !== "year" && job.salaryMin !== undefined;

const has = (selected: string, value: string) => selected.split(",").includes(value);

const filterSchema = z.object({
  category: z.enum(jobCategories).optional(),
  function: list(jobFunctions),
  skills: list(allSkills),
  remote: list(remoteStatuses),
  seniority: list(seniorityLevels),
  contract: list(contractTypes),
  location: z.string().trim().max(200).optional(),
  salaryMin: amount,
  salaryMax: amount,
  query: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).max(Number.MAX_SAFE_INTEGER).catch(1),
});

export function parseJobFilters(params: SearchParams): JobFilters {
  const result = filterSchema.safeParse({
    category: optional(params.category),
    function: optional(params.function),
    skills: optional(params.skills),
    remote: optional(params.remote),
    seniority: optional(params.seniority),
    contract: optional(params.contract),
    location: optional(params.location),
    salaryMin: optional(params.salaryMin),
    salaryMax: optional(params.salaryMax),
    query: optional(params.query),
    page: first(params.page) ?? 1,
  });

  if (!result.success) return { page: 1 };
  return result.data;
}

export function filterJobs(items: JobWithCompany[], filters: JobFilters) {
  const query = filters.query?.toLocaleLowerCase("pl");
  const locations = filters.location?.toLocaleLowerCase("pl").split(",");

  return items.filter((job) => {
    if (job.publicationStatus !== "published") return false;
    if (filters.category && job.category !== filters.category) return false;
    if (filters.function && !has(filters.function, job.function)) return false;
    if (filters.skills && !jobSkills[job.slug]?.some((skill) => has(filters.skills!, skill))) {
      return false;
    }
    if (filters.remote && !has(filters.remote, job.remoteStatus)) return false;
    if (filters.seniority && !has(filters.seniority, job.seniority)) return false;
    if (filters.contract && !has(filters.contract, job.contract)) return false;
    if (
      locations &&
      !job.locations.some((item) =>
        locations.some((location) => item.toLocaleLowerCase("pl").includes(location)),
      )
    ) {
      return false;
    }
    if (filters.salaryMin || filters.salaryMax) {
      if (!isMonthlyPln(job)) return false;
      if (filters.salaryMin && (job.salaryMax ?? job.salaryMin!) < filters.salaryMin) return false;
      if (filters.salaryMax && job.salaryMin! > filters.salaryMax) return false;
    }
    if (query) {
      const haystack = `${job.title} ${job.summary} ${job.company.name}`.toLocaleLowerCase("pl");
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function hasIndexableFilters(filters: JobFilters) {
  return Boolean(
    filters.category ||
    filters.function ||
    filters.skills ||
    filters.remote ||
    filters.seniority ||
    filters.contract ||
    filters.location ||
    filters.salaryMin ||
    filters.salaryMax ||
    filters.query ||
    filters.page > 1,
  );
}
