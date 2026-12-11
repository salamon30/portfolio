/**
 * Map data for the travel page: the main airport and its coordinates for each country slug
 * in lib/travel.ts. Kept separate so `npm run sync:photos` (which rewrites travel.ts) never touches it.
 */

export type Place = { code: string; city: string; lon: number; lat: number };

export const PLACES: Record<string, Place> = {
  turkey: { code: "IST", city: "Istanbul", lon: 28.98, lat: 41.01 },
  germany: { code: "MUC", city: "Munich", lon: 11.58, lat: 48.14 },
  austria: { code: "VIE", city: "Vienna", lon: 16.37, lat: 48.21 },
  italy: { code: "FCO", city: "Rome", lon: 12.5, lat: 41.9 },
  spain: { code: "BCN", city: "Barcelona", lon: 2.17, lat: 41.39 },
  greece: { code: "ATH", city: "Athens", lon: 23.73, lat: 37.98 },
  sweden: { code: "ARN", city: "Stockholm", lon: 18.07, lat: 59.33 },
  netherlands: { code: "AMS", city: "Amsterdam", lon: 4.9, lat: 52.37 },
  france: { code: "CDG", city: "Paris", lon: 2.35, lat: 48.86 },
  switzerland: { code: "ZRH", city: "Zurich", lon: 8.54, lat: 47.37 },
  "czech-republic": { code: "PRG", city: "Prague", lon: 14.44, lat: 50.08 },
  portugal: { code: "LIS", city: "Lisbon", lon: -9.14, lat: 38.72 },
  japan: { code: "HND", city: "Tokyo", lon: 139.69, lat: 35.69 },
  "south-korea": { code: "ICN", city: "Seoul", lon: 126.98, lat: 37.57 },
  belgium: { code: "BRU", city: "Brussels", lon: 4.35, lat: 50.85 },
};

export const HOME = PLACES.turkey;

/** Great-circle distance in km. */
export function distanceKm(a: Place, b: Place): number {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
