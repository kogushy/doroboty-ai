import { categoryMarks } from "./marks";
import type { JobCategory } from "@/features/jobs/types";

/** Small flat version of the pin-wall mark. */
export function CategoryMark({ category }: { category: JobCategory }) {
  return (
    <svg viewBox="0 0 48 48" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d={categoryMarks[category]} />
    </svg>
  );
}
