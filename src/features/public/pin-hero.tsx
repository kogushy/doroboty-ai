import { useEffect, useRef } from "react";
import { categoryMarks } from "./marks";
import { pinWall, type PinKind, type PinWallApi } from "./pin-wall";

const kinds: PinKind[] = ["build", "apply", "lead"];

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
        <path d={categoryMarks[category ?? "build"]} fill="url(#pin-silver)" />
      </svg>
    </div>
  );
}
