import { UserSettings, UserStats } from "../types";

const STATS_KEY = "geogame_user_stats";
const SETTINGS_KEY = "geogame_user_settings";
const DAILY_PREFIX = "geogame_daily_";

const DEFAULT_STATS: UserStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  totalScore: 0,
  bestSpeedRunScore: 0,
  dailyHistory: {},
};

const DEFAULT_SETTINGS: UserSettings = {
  distanceUnit: "km",
  enableSound: true,
  highContrast: false,
  reducedMotion: false,
};

export function isLocalStorageAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const test = "__test__";
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

export function getUserStats(): UserStats {
  if (!isLocalStorageAvailable()) return DEFAULT_STATS;
  try {
    const item = window.localStorage.getItem(STATS_KEY);
    return item ? { ...DEFAULT_STATS, ...JSON.parse(item) } : DEFAULT_STATS;
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveUserStats(stats: UserStats): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error("Failed to save user stats:", e);
  }
}

export function recordGameWin(score: number, isDaily: boolean = false, dateKey?: string): UserStats {
  const current = getUserStats();
  const newStreak = current.currentStreak + 1;
  const newMaxStreak = Math.max(newStreak, current.maxStreak);

  const updated: UserStats = {
    ...current,
    gamesPlayed: current.gamesPlayed + 1,
    gamesWon: current.gamesWon + 1,
    currentStreak: newStreak,
    maxStreak: newMaxStreak,
    totalScore: current.totalScore + score,
  };

  if (isDaily && dateKey) {
    updated.lastDailyPlayedDate = dateKey;
  }

  saveUserStats(updated);
  return updated;
}

export function recordGameLoss(): UserStats {
  const current = getUserStats();
  const updated: UserStats = {
    ...current,
    gamesPlayed: current.gamesPlayed + 1,
    currentStreak: 0,
  };
  saveUserStats(updated);
  return updated;
}

export function recordSpeedRunScore(score: number): UserStats {
  const current = getUserStats();
  const updated: UserStats = {
    ...current,
    bestSpeedRunScore: Math.max(current.bestSpeedRunScore, score),
  };
  saveUserStats(updated);
  return updated;
}

export function getDailyProgress(dateKey: string): unknown | null {
  if (!isLocalStorageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(`${DAILY_PREFIX}${dateKey}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveDailyProgress(dateKey: string, data: unknown): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.setItem(`${DAILY_PREFIX}${dateKey}`, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save daily progress:", e);
  }
}

export function getUserSettings(): UserSettings {
  if (!isLocalStorageAvailable()) return DEFAULT_SETTINGS;
  try {
    const item = window.localStorage.getItem(SETTINGS_KEY);
    return item ? { ...DEFAULT_SETTINGS, ...JSON.parse(item) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error("Failed to save user settings:", e);
  }
}
