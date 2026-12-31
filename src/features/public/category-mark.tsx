import type { JobCategory } from "@/features/jobs/types";

/** Two-tone category mark, the same shapes as `mark()` in the dorobotyai listing. */
const marks: Record<JobCategory, { solid: string; line: string }> = {
  build: {
    solid: "M6 6h8v8H6zM34 6h8v8h-8zM6 34h8v8H6zM34 34h8v8h-8zM17 16h7v16h-7z",
    line: "M10 10h28v28H10z",
  },
  apply: {
    solid: "M14 14H23V34H14A10 10 0 0 1 14 14ZM34 18.5a5.5 5.5 0 1 1 0 11a5.5 5.5 0 1 1 0-11Z",
    line: "M14 14H34a10 10 0 0 1 0 20H14a10 10 0 0 1 0-20Z",
  },
  lead: { solid: "M24 8L6 40L15.5 40L24 23Z", line: "M24 8L42 40L32.5 40L24 23" },
};

export function CategoryMark({ category }: { category: JobCategory }) {
  return (
    <svg className="dr-mark" viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
      <path className="solid" d={marks[category].solid} />
      <path className="line" d={marks[category].line} />
    </svg>
  );
}
