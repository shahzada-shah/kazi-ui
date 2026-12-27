/* Places on the earth, drawn flat the way web maps do. Everything goes from 0 to 1 across the whole world. */

export type MapBounds = { north: number; south: number; east: number; west: number };
export type Spot = { x: number; y: number };
/** What is in view: the point in the middle, and how much of the world fits across. */
export type MapSight = Spot & { span: number };

const TOP = 85.05;
export const toSpot = ({ lat, lng }: { lat: number; lng: number }): Spot => {
  const angle = (Math.max(-TOP, Math.min(TOP, lat)) * Math.PI) / 180;
  return { x: (lng + 180) / 360, y: (1 - Math.log(Math.tan(angle) + 1 / Math.cos(angle)) / Math.PI) / 2 };
};
export const toPlace = ({ x, y }: Spot) => ({
  lat: (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI,
  lng: x * 360 - 180,
});
export const around = (places: readonly { lat: number; lng: number }[]): MapBounds => ({
  north: Math.max(...places.map(({ lat }) => lat)),
  south: Math.min(...places.map(({ lat }) => lat)),
  east: Math.max(...places.map(({ lng }) => lng)),
  west: Math.min(...places.map(({ lng }) => lng)),
});
export const isInside = ({ lat, lng }: { lat: number; lng: number }, { north, south, east, west }: MapBounds) =>
  lat <= north && lat >= south && lng <= east && lng >= west;
const corners = (bounds: MapBounds) => [
  toSpot({ lat: bounds.north, lng: bounds.west }),
  toSpot({ lat: bounds.south, lng: bounds.east }),
];
/** Takes in all of an area with room around it, or fills the frame with it. */
export function sightOf(bounds: MapBounds, ratio: number, fills: boolean): MapSight {
  const [a, b] = corners(bounds);
  const [width, height] = [b.x - a.x, (b.y - a.y) * ratio];
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    span: fills ? Math.min(width, height) : Math.min(1, Math.max(width, height, 0.00002) * 1.3),
  };
}
export function boundsOf({ x, y, span }: MapSight, ratio: number): MapBounds {
  const [a, b] = [
    toPlace({ x: x - span / 2, y: y - span / ratio / 2 }),
    toPlace({ x: x + span / 2, y: y + span / ratio / 2 }),
  ];
  return { north: a.lat, south: b.lat, east: b.lng, west: a.lng };
}
/** Never looks past the edge of an area. */
export function keepInside(sight: MapSight, bounds: MapBounds | undefined, ratio: number): MapSight {
  const [a, b] = bounds
    ? corners(bounds)
    : [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ];
  const hold = (value: number, half: number, low: number, high: number) =>
    high - low <= half * 2 ? (low + high) / 2 : Math.min(high - half, Math.max(low + half, value));
  return { ...sight, x: hold(sight.x, sight.span / 2, a.x, b.x), y: hold(sight.y, sight.span / ratio / 2, a.y, b.y) };
}
