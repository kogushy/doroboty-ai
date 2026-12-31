export type PinKind = "build" | "apply" | "lead";

export type PinWallApi = {
  go(kind: PinKind, loop?: boolean): void;
  destroy(): void;
};

/** Returns null when WebGL instancing is unavailable; the SVG mark stays visible then. */
export function pinWall(
  canvas: HTMLCanvasElement,
  hero: HTMLElement,
  slot: HTMLElement | null,
  options: { lost?: () => void; flat?: boolean; unit?: number; fade?: number },
): PinWallApi | null;
