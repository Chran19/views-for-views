/**
 * Geographic mathematical computations: Haversine distance, Great Circle bearing,
 * and cardinal direction mappings.
 */

export interface BearingResult {
  degrees: number;
  cardinal: "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";
  arrow: "⬆" | "↗" | "➡" | "↘" | "⬇" | "↙" | "⬅" | "↖";
}

const EARTH_RADIUS_KM = 6371;
const KM_TO_MILES = 0.621371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Calculates geodesic distance between two [lng, lat] coordinates in km using Haversine formula.
 */
export function calculateHaversineDistance(
  coord1: [number, number],
  coord2: [number, number]
): { km: number; miles: number } {
  const [lon1, lat1] = coord1;
  const [lon2, lat2] = coord2;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = Math.round(EARTH_RADIUS_KM * c);
  const miles = Math.round(km * KM_TO_MILES);

  return { km, miles };
}

/**
 * Calculates initial bearing from coord1 to coord2 in degrees (0 - 360) and cardinal direction.
 */
export function calculateBearing(
  fromCoord: [number, number],
  toCoord: [number, number]
): BearingResult {
  const [lon1, lat1] = fromCoord;
  const [lon2, lat2] = toCoord;

  const φ1 = toRadians(lat1);
  const φ2 = toRadians(lat2);
  const Δλ = toRadians(lon2 - lon1);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  let degrees = Math.round((toDegrees(Math.atan2(y, x)) + 360) % 360);

  // Map degrees to 8-point compass
  const cardinals: Array<{
    name: BearingResult["cardinal"];
    arrow: BearingResult["arrow"];
  }> = [
    { name: "N", arrow: "⬆" },
    { name: "NE", arrow: "↗" },
    { name: "E", arrow: "➡" },
    { name: "SE", arrow: "↘" },
    { name: "S", arrow: "⬇" },
    { name: "SW", arrow: "↙" },
    { name: "W", arrow: "⬅" },
    { name: "NW", arrow: "↖" },
  ];

  const index = Math.round(degrees / 45) % 8;
  const { name: cardinal, arrow } = cardinals[index];

  return { degrees, cardinal, arrow };
}

/**
 * Calculates proximity percentage (100% is exact match, 0% is half the globe away ~20,000km).
 */
export function calculateProximityPercentage(
  distanceKm: number,
  maxDistanceKm: number = 20000
): number {
  if (distanceKm <= 0) return 100;
  const score = Math.max(0, 100 - (distanceKm / maxDistanceKm) * 100);
  return Math.round(score);
}
