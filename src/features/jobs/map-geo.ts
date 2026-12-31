import { europeBorders, voivodeshipBorders, worldBorders } from "./map-borders";

/**
 * Hand-simplified outlines for the prototype map, as [longitude, latitude] pairs.
 * Good enough to orient the markers; not cartographic data.
 */
type Point = readonly [number, number];

export type MapArea = "poland" | "europe" | "world";

export const mapAreaLabels: Record<MapArea, string> = {
  poland: "Polska",
  europe: "Europa",
  world: "Świat",
};

export const MAP_WIDTH = 600;
export const MAP_HEIGHT = 520;

const poland: Point[][] = [
  [
    [14.2, 53.9], [16.2, 54.3], [18.3, 54.8], [18.9, 54.35], [19.6, 54.45], [22.8, 54.35],
    [23.5, 53.9], [23.9, 52.7], [23.2, 52.3], [23.65, 52.1], [23.6, 51.5], [24.1, 50.85],
    [23.5, 50.4], [22.7, 49.55], [22.85, 49.0], [21.6, 49.45], [20.9, 49.3], [19.8, 49.2],
    [19.45, 49.6], [18.85, 49.5], [18.0, 50.0], [17.0, 50.4], [16.2, 50.65], [15.0, 50.9],
    [14.8, 51.6], [14.6, 52.1], [14.55, 52.6], [14.15, 52.85], [14.4, 53.25],
  ],
]; // prettier-ignore

const europe: Point[][] = [
  // continent, from Iberia north to Russia, south along the frame and back along the Med
  [
    [-9.3, 43.0], [-1.8, 43.4], [-1.2, 46.2], [-4.6, 48.4], [-1.6, 48.7], [1.6, 50.9],
    [4.7, 53.1], [8.6, 53.9], [8.1, 56.5], [10.6, 57.7], [10.9, 54.4], [14.2, 53.9],
    [18.9, 54.4], [21.0, 55.3], [21.1, 56.8], [24.3, 57.2], [23.4, 59.2], [29.5, 59.9],
    [22.3, 60.4], [21.4, 63.2], [25.4, 65.1], [22.2, 65.8], [17.6, 62.5], [18.8, 59.8],
    [16.4, 56.6], [12.8, 55.4], [10.7, 59.2], [7.0, 58.0], [5.0, 61.0], [14.0, 67.5],
    [25.0, 71.1], [31.0, 70.2], [41.0, 67.0], [33.0, 65.0], [45.0, 68.0], [50.0, 68.0],
    [50.0, 46.0], [38.0, 47.0], [33.5, 45.3], [30.7, 46.5], [28.0, 43.5], [28.9, 41.2],
    [26.0, 40.8], [22.9, 40.6], [24.0, 37.8], [22.4, 36.5], [19.4, 40.3], [19.4, 41.9],
    [13.6, 45.6], [12.3, 45.4], [13.9, 42.7], [18.4, 40.0], [16.6, 38.9], [15.6, 38.0],
    [15.7, 40.0], [10.3, 43.6], [7.4, 43.7], [3.2, 43.2], [0.9, 41.0], [-0.7, 37.6],
    [-5.6, 36.0], [-9.0, 37.0], [-9.5, 38.8], [-8.7, 41.9],
  ],
  [
    [-5.7, 50.1], [1.4, 51.2], [1.7, 52.7], [-1.6, 55.6], [-2.0, 57.7], [-5.0, 58.6],
    [-6.2, 56.7], [-3.0, 54.9], [-4.6, 53.3], [-5.3, 51.9],
  ],
  [[-10.0, 51.6], [-6.3, 52.2], [-6.0, 54.6], [-8.3, 55.2], [-10.0, 54.2]],
  [[-22.0, 64.0], [-18.0, 63.4], [-13.8, 65.0], [-16.0, 66.4], [-23.0, 66.2]],
  // North Africa and Anatolia, to close the Mediterranean
  [
    [-25.0, 33.0], [-9.8, 33.0], [-5.9, 35.8], [3.0, 36.8], [11.0, 37.1], [10.5, 33.7],
    [20.0, 31.0], [25.0, 31.8], [33.0, 31.2], [35.0, 31.0], [35.0, 25.0], [-25.0, 25.0],
  ],
  [
    [26.2, 40.1], [29.2, 41.2], [41.5, 41.5], [50.0, 40.0], [50.0, 25.0], [36.0, 30.0],
    [36.0, 36.6], [30.5, 36.3], [27.3, 36.7],
  ],
]; // prettier-ignore

const world: Point[][] = [
  [
    [-168, 65.5], [-156, 71], [-125, 70], [-95, 69], [-81, 68], [-93, 58], [-80, 52],
    [-78, 62], [-64, 60], [-56, 52], [-66, 45], [-74, 40], [-81, 31], [-80, 25], [-84, 30],
    [-97, 27], [-97, 21], [-87, 21], [-83, 9], [-95, 16], [-106, 23], [-117, 32], [-124, 40],
    [-124, 49], [-135, 57], [-152, 59], [-165, 55],
  ],
  [[-55, 60], [-43, 60], [-20, 70], [-22, 79], [-60, 80], [-70, 76], [-52, 68]],
  [
    [-81, 8], [-62, 11], [-50, 0], [-35, -6], [-39, -15], [-48, -26], [-58, -38],
    [-65, -43], [-69, -55], [-75, -48], [-71, -30], [-70, -18], [-81, -5],
  ],
  [
    [-17, 15], [-10, 31], [-6, 36], [10, 37], [20, 31], [32, 31], [43, 12], [51, 12],
    [40, -3], [40, -15], [33, -26], [20, -35], [12, -18], [9, 4], [-8, 4],
  ],
  [
    [-9, 37], [-9, 43], [-2, 44], [-5, 48], [8, 54], [8, 57], [5, 61], [25, 71], [60, 69],
    [72, 73], [105, 78], [140, 72], [180, 68], [178, 63], [162, 60], [156, 51], [140, 54],
    [141, 45], [129, 35], [122, 31], [109, 21], [109, 12], [101, 3], [98, 9], [91, 22],
    [80, 8], [73, 20], [67, 25], [57, 26], [60, 22], [52, 16], [43, 13], [35, 28],
    [36, 36], [28, 37], [26, 41], [22, 37], [13, 46], [18, 40], [8, 44], [3, 43],
    [-1, 37], [-6, 36],
  ],
  [[-5, 50], [1.5, 51], [-2, 58], [-6, 57]],
  [[130, 31], [141, 36], [142, 43], [136, 37]],
  [[95, 5], [106, -6], [120, -9], [118, 2], [109, 2], [104, -2]],
  [[131, -2], [141, -3], [150, -10], [141, -9]],
  [[44, -12], [50, -16], [47, -25], [43, -22]],
  [
    [114, -22], [130, -12], [137, -16], [142, -11], [153, -27], [150, -37], [140, -38],
    [132, -32], [115, -35],
  ],
  [[167, -46], [174, -37], [178, -38], [171, -44]],
]; // prettier-ignore

const rad = (deg: number) => (deg * Math.PI) / 180;
const miller = (lat: number) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * rad(lat)));

const views = {
  poland: { west: 13.6, east: 24.6, south: 48.6, north: 55.2, shapes: poland },
  europe: { west: -12, east: 36, south: 34, north: 69, shapes: europe },
  world: { west: -170, east: 180, south: -57, north: 80, shapes: world },
};

/** Position of a coordinate inside the MAP_WIDTH x MAP_HEIGHT box of the given area. */
export function project(area: MapArea, longitude: number, latitude: number) {
  const { west, east, south, north } = views[area];
  // Regional views shrink longitude by the cosine of the middle latitude.
  const world = area === "world";
  const squeeze = world ? 1 : Math.cos(rad((south + north) / 2));
  const y = (lat: number) => (world ? miller(lat) : rad(lat));
  const width = rad(east - west) * squeeze;
  const height = y(north) - y(south);
  const margin = world ? 8 : 24;
  const scale = Math.min((MAP_WIDTH - 2 * margin) / width, (MAP_HEIGHT - 2 * margin) / height);
  return {
    x: (MAP_WIDTH - width * scale) / 2 + rad(longitude - west) * squeeze * scale,
    y: (MAP_HEIGHT - height * scale) / 2 + (y(north) - y(latitude)) * scale,
  };
}

export function outlinePath(area: MapArea) {
  return views[area].shapes
    .map((shape) => {
      const points = shape.map(([lon, lat]) => {
        const { x, y } = project(area, lon, lat);
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      });
      return `M${points.join("L")}Z`;
    })
    .join("");
}

export const GLOBE_RADIUS = 240;

/** Orthographic projection around the centre longitude and latitude; `front` is false behind. */
export function projectGlobe(centre: Point, longitude: number, latitude: number) {
  const lon = rad(longitude - centre[0]);
  const lat = rad(latitude);
  const tilt = rad(centre[1]);
  const x = Math.cos(lat) * Math.sin(lon);
  const y = Math.cos(tilt) * Math.sin(lat) - Math.sin(tilt) * Math.cos(lat) * Math.cos(lon);
  const front =
    Math.sin(tilt) * Math.sin(lat) + Math.cos(tilt) * Math.cos(lat) * Math.cos(lon) >= 0;
  // Points behind the globe are pushed to its rim, which closes the visible outline.
  const rim = front ? 1 : 1 / (Math.hypot(x, y) || 1);
  return {
    x: MAP_WIDTH / 2 + x * rim * GLOBE_RADIUS,
    y: MAP_HEIGHT / 2 - y * rim * GLOBE_RADIUS,
    front,
  };
}

/** Outlines cut into short steps, so long edges follow the curve of the globe. */
const globeShapes: Point[][] = world.map((shape) =>
  shape.flatMap((from, index) => {
    const to = shape[(index + 1) % shape.length];
    const steps = Math.ceil(Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1])) / 4);
    return Array.from({ length: steps }, (_, step): Point => [
      from[0] + ((to[0] - from[0]) * step) / steps,
      from[1] + ((to[1] - from[1]) * step) / steps,
    ]);
  }),
);

export function globePath(centre: Point) {
  return globeShapes
    .map((shape) => {
      const points = shape.map(([lon, lat]) => projectGlobe(centre, lon, lat));
      if (!points.some((point) => point.front)) return "";
      return `M${points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}Z`;
    })
    .join("");
}

/** Meridians and parallels on the visible side, to make the turning visible. */
export function graticulePath(centre: Point) {
  const lines: Point[][] = [];
  for (let lon = -180; lon < 180; lon += 30)
    lines.push(Array.from({ length: 33 }, (_, i): Point => [lon, -80 + i * 5]));
  for (let lat = -60; lat <= 60; lat += 30)
    lines.push(Array.from({ length: 73 }, (_, i): Point => [-180 + i * 5, lat]));
  return lines
    .map((line) => {
      let drawing = false;
      return line
        .map(([lon, lat]) => {
          const point = projectGlobe(centre, lon, lat);
          const step = point.front
            ? `${drawing ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`
            : "";
          drawing = point.front;
          return step;
        })
        .join("");
    })
    .join("");
}

const parseLines = (lines: string[]) =>
  lines.map((line) =>
    line.split(",").map((pair): Point => {
      const [lon, lat] = pair.trim().split(" ").map(Number);
      return [lon, lat];
    }),
  );

const regionLines = {
  poland: parseLines(voivodeshipBorders),
  europe: parseLines(europeBorders),
};
const globeLines = parseLines(worldBorders);

/** Borders of voivodeships (Poland) or countries (Europe), as open lines. */
export function borderPath(area: "poland" | "europe") {
  return regionLines[area]
    .map((line) => {
      const points = line.map(([lon, lat]) => {
        const { x, y } = project(area, lon, lat);
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
      });
      return `M${points.join("L")}`;
    })
    .join("");
}

/** Country borders on the visible side of the globe. */
export function globeBorderPath(centre: Point) {
  return globeLines
    .map((line) => {
      let drawing = false;
      return line
        .map(([lon, lat]) => {
          const point = projectGlobe(centre, lon, lat);
          const step = point.front
            ? `${drawing ? "L" : "M"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`
            : "";
          drawing = point.front;
          return step;
        })
        .join("");
    })
    .join("");
}
