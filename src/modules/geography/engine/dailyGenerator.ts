import { GeographicEntity, GuessFeedback } from "../types";

/**
 * Fast, deterministic 32-bit pseudo-random number generator (Mulberry32).
 */
export function mulberry32(seed: number): () => number {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Converts a date string "YYYY-MM-DD" into a deterministic numerical integer seed.
 */
export function dateStringToSeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Returns today's date key in UTC format: "YYYY-MM-DD".
 */
export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Computes the puzzle number relative to a fixed epoch (e.g. 2026-01-01).
 */
export function getPuzzleNumberForDate(dateStr: string): number {
  const epoch = new Date("2026-01-01T00:00:00Z").getTime();
  const target = new Date(`${dateStr}T00:00:00Z`).getTime();
  const diffDays = Math.floor((target - epoch) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

/**
 * Selects a deterministic entity from a list of entities for a given date key.
 */
export function getDailyEntityForDate(
  dateKey: string,
  entities: GeographicEntity[]
): GeographicEntity {
  if (!entities || entities.length === 0) {
    throw new Error("Cannot generate daily puzzle with empty entities");
  }

  // Filter for engaging medium/easy entities for daily challenges
  const pool = entities.filter(
    (e) => e.difficulty === "easy" || e.difficulty === "medium" || e.difficulty === "hard"
  );
  const activePool = pool.length > 20 ? pool : entities;

  const seed = dateStringToSeed(dateKey);
  const prng = mulberry32(seed);
  const index = Math.floor(prng() * activePool.length);

  return activePool[index];
}

/**
 * Formats a spoiler-free shareable text with emoji tiles for daily challenge results.
 */
export function formatDailyShareText(
  dateKey: string,
  puzzleNumber: number,
  guesses: GuessFeedback[],
  isWon: boolean,
  maxAttempts: number = 6,
  streak: number = 0,
  url: string = "https://kaizer.page/games/daily-geography"
): string {
  const attemptCount = isWon ? guesses.length : "X";

  const rows = guesses.map((g) => {
    if (g.isCorrect) return "🟩 🎯 Found!";
    if (g.proximityPercentage >= 80) return `🟨 ${g.directionArrow} ${g.distanceKm}km`;
    if (g.proximityPercentage >= 50) return `🟧 ${g.directionArrow} ${g.distanceKm}km`;
    return `🟥 ${g.directionArrow} ${g.distanceKm}km`;
  });

  return [
    `🌍 GeoGame Daily #${puzzleNumber} (${dateKey})`,
    `Score: ${attemptCount}/${maxAttempts} ${isWon ? "🏆" : "❌"}`,
    ...(streak > 0 ? [`🔥 Streak: ${streak} day${streak > 1 ? "s" : ""}`] : []),
    "",
    ...rows,
    "",
    url,
  ].join("\n");
}
