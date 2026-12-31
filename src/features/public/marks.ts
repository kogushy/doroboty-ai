import type { PinKind } from "./pin-wall";

export const categoryMarks: Record<PinKind, string> = {
  build: "M6 6h8v8H6zM34 6h8v8h-8zM34 34h8v8h-8zM6 34h8v8H6zM17 16h7v16h-7z",
  apply: "M14 14H23V34H14A10 10 0 0 1 14 14ZM34 18.5A5.5 5.5 0 1 1 34 29.5A5.5 5.5 0 1 1 34 18.5Z",
  lead: "M24 8L6 40L15.5 40L24 23Z M24 8L42 40L32.5 40L24 23Z",
};
