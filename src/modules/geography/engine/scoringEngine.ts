import { DifficultyLevel } from "../types";

export interface ScoringConfig {
  guessAttemptPoints: number[];
  distanceThresholds: Array<{ maxKm: number; points: number; label: string }>;
  speedBonusMaxSeconds: number;
  maxSpeedBonusPoints: number;
  streakBonusPercent: number; // e.g. 0.1 for 10%
  maxStreakMultiplier: number;
  difficultyMultipliers: Record<DifficultyLevel, number>;
}

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  guessAttemptPoints: [1000, 800, 600, 400, 200, 100],
  distanceThresholds: [
    { maxKm: 25, points: 1000, label: "🎯 Bullseye!" },
    { maxKm: 100, points: 850, label: "✨ Very Close!" },
    { maxKm: 500, points: 650, label: "👍 Good Guess" },
    { maxKm: 1000, points: 400, label: "🧭 In the Vicinity" },
    { maxKm: Infinity, points: 150, label: "🗺️ Keep Exploring" },
  ],
  speedBonusMaxSeconds: 15,
  maxSpeedBonusPoints: 250,
  streakBonusPercent: 0.1,
  maxStreakMultiplier: 1.5,
  difficultyMultipliers: {
    easy: 1.0,
    medium: 1.2,
    hard: 1.5,
    expert: 2.0,
    all: 1.0,
  },
};

/**
 * Calculates score for Guess From Map / Silhouette mode based on attempt count,
 * time taken, streak, and difficulty.
 */
export function calculateGuessScore(
  attemptNumber: number,
  timeSpentSeconds: number,
  streak: number = 0,
  difficulty: DifficultyLevel = "medium",
  config: ScoringConfig = DEFAULT_SCORING_CONFIG
): { totalPoints: number; basePoints: number; timeBonus: number; streakBonus: number } {
  const index = Math.min(Math.max(attemptNumber - 1, 0), config.guessAttemptPoints.length - 1);
  const basePoints = config.guessAttemptPoints[index];

  // Time bonus: faster answers earn up to maxSpeedBonusPoints
  let timeBonus = 0;
  if (timeSpentSeconds < config.speedBonusMaxSeconds) {
    const timeFactor = (config.speedBonusMaxSeconds - timeSpentSeconds) / config.speedBonusMaxSeconds;
    timeBonus = Math.round(timeFactor * config.maxSpeedBonusPoints);
  }

  // Streak multiplier
  const streakMultiplier = Math.min(1 + streak * config.streakBonusPercent, config.maxStreakMultiplier);
  const streakBonus = Math.round((basePoints + timeBonus) * (streakMultiplier - 1));

  // Difficulty multiplier
  const diffMultiplier = config.difficultyMultipliers[difficulty] || 1.0;

  const totalPoints = Math.round((basePoints + timeBonus + streakBonus) * diffMultiplier);

  return { totalPoints, basePoints, timeBonus, streakBonus };
}

/**
 * Calculates score for Find On Map mode based on geodesic distance from target.
 */
export function calculateDistanceScore(
  distanceKm: number,
  timeSpentSeconds: number,
  streak: number = 0,
  difficulty: DifficultyLevel = "medium",
  config: ScoringConfig = DEFAULT_SCORING_CONFIG
): { totalPoints: number; basePoints: number; timeBonus: number; label: string } {
  let basePoints = 100;
  let label = "Far Away";

  for (const tier of config.distanceThresholds) {
    if (distanceKm <= tier.maxKm) {
      basePoints = tier.points;
      label = tier.label;
      break;
    }
  }

  let timeBonus = 0;
  if (timeSpentSeconds < config.speedBonusMaxSeconds) {
    const timeFactor = (config.speedBonusMaxSeconds - timeSpentSeconds) / config.speedBonusMaxSeconds;
    timeBonus = Math.round(timeFactor * (config.maxSpeedBonusPoints * 0.5));
  }

  const streakMultiplier = Math.min(1 + streak * config.streakBonusPercent, config.maxStreakMultiplier);
  const diffMultiplier = config.difficultyMultipliers[difficulty] || 1.0;

  const totalPoints = Math.round((basePoints + timeBonus) * streakMultiplier * diffMultiplier);

  return { totalPoints, basePoints, timeBonus, label };
}
