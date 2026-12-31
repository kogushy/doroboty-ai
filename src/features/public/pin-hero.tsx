import { useEffect, useRef } from "react";
import { pinWall, type PinKind, type PinWallApi } from "./pin-wall";

const kinds: PinKind[] = ["build", "apply", "lead"];
const marks: Record<PinKind, string> = {
  build: "M6 6h8v8H6zM34 6h8v8h-8zM34 34h8v8h-8zM6 34h8v8H6zM17 16h7v16h-7z",
  apply: "M14 14H23V34H14A10 10 0 0 1 14 14ZM34 18.5A5.5 5.5 0 1 1 34 29.5A5.5 5.5 0 1 1 34 18.5Z",
  lead: "M24 8L6 40L15.5 40L24 23Z M24 8L42 40L32.5 40L24 23Z",
};

/** The single strong effect of a page. Place inside an element marked with `data-pins`. */
export function PinHero({ category }: { category?: PinKind }) {
  const slot = useRef<HTMLDivElement>(null);
  const wall = useRef<PinWallApi | null>(null);

  useEffect(() => {
    const hero = slot.current?.closest<HTMLElement>("[data-pins]");
    if (!hero) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    wall.current = pinWall(canvas, hero, slot.current, {});
    return () => {
      wall.current?.destroy();
      wall.current = null;
    };
  }, []);

  useEffect(() => {
    if (category) {
      wall.current?.go(category);
      return;
    }
    let index = 0;
    wall.current?.go(kinds[index], true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      index = (index + 1) % kinds.length;
      wall.current?.go(kinds[index], true);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [category]);

  return (
    <div ref={slot} className="pin-slot" aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <defs>
          <linearGradient id="pin-silver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".32" stopColor="#7f838a" />
            <stop offset=".6" stopColor="#eef0f2" />
            <stop offset="1" stopColor="#55595f" />
          </linearGradient>
        </defs>
        <path d={marks[category ?? "build"]} fill="url(#pin-silver)" />
      </svg>
    </div>
  );
}
