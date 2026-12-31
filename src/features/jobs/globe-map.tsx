import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  GLOBE_RADIUS,
  MAP_HEIGHT,
  MAP_WIDTH,
  globeBorderPath,
  globePath,
  graticulePath,
  projectGlobe,
} from "./map-geo";

const clampTilt = (lat: number) => Math.max(-60, Math.min(60, lat));

/**
 * A globe the visitor turns: arrows step it, dragging spins it.
 * `marker` renders one marker at the given position.
 */
export function GlobeMap<T extends { key: string; longitude: number; latitude: number }>({
  markers,
  marker,
}: {
  markers: T[];
  marker: (item: T, position: { left: string; top: string }) => ReactNode;
}) {
  const [centre, setCentre] = useState<[number, number]>([10, 30]);
  const drag = useRef<{ x: number; y: number; lon: number; lat: number } | null>(null);
  function turn(degrees: number) {
    setCentre(([lon, lat]) => [(lon + degrees) % 360, lat]);
  }
  function start(event: PointerEvent<HTMLDivElement>) {
    // Markers and arrows keep their own clicks.
    if ((event.target as Element).closest("button")) return;
    drag.current = { x: event.clientX, y: event.clientY, lon: centre[0], lat: centre[1] };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const from = drag.current;
    if (!from) return;
    // Half the globe's width of dragging is a quarter turn.
    const scale = 90 / (event.currentTarget.clientWidth * (GLOBE_RADIUS / MAP_WIDTH));
    setCentre([
      (from.lon - (event.clientX - from.x) * scale) % 360,
      clampTilt(from.lat + (event.clientY - from.y) * scale),
    ]);
  }
  const stop = () => {
    drag.current = null;
  };

  return (
    <div
      className="dr-globe"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
        <circle className="dr-ocean" cx={MAP_WIDTH / 2} cy={MAP_HEIGHT / 2} r={GLOBE_RADIUS} />
        <path className="dr-grid" d={graticulePath(centre)} />
        <path className="dr-land" d={globePath(centre)} />
        <clipPath id="dr-globe-land">
          <path d={globePath(centre)} />
        </clipPath>
        <path className="dr-borders" d={globeBorderPath(centre)} clipPath="url(#dr-globe-land)" />
      </svg>
      {markers.map((item) => {
        const point = projectGlobe(centre, item.longitude, item.latitude);
        return point.front
          ? marker(item, {
              left: `${(point.x / MAP_WIDTH) * 100}%`,
              top: `${(point.y / MAP_HEIGHT) * 100}%`,
            })
          : null;
      })}
      <button type="button" className="dr-turn" aria-label="Obróć w lewo" onClick={() => turn(-30)}>
        <ChevronLeft aria-hidden="true" />
      </button>
      <button type="button" className="dr-turn" aria-label="Obróć w prawo" onClick={() => turn(30)}>
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}
