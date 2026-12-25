export interface Journey {
  readonly x: number;
  readonly y: number;
  readonly turn: number;
}

const journeys: Readonly<Record<string, Journey>> = {
  '': { x: 0.5, y: 0.5, turn: 0 },
  tracks: { x: 0.34, y: 0.42, turn: 0 },
  history: { x: 0.68, y: 0.4, turn: -0.5 },
  challenge: { x: 0.5, y: 0.6, turn: 0.35 },
  donate: { x: 0.62, y: 0.62, turn: -0.15 },
};

export const canZoom = (from: string, to: string): boolean =>
  Object.hasOwn(journeys, from) && Object.hasOwn(journeys, to);

export const journeyTo = (route: string): Journey => journeys[route] ?? journeys[''];
