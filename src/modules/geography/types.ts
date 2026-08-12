export type DatasetId = "world-countries" | "us-states" | "india-states";

export type GameMode =
  | "guess-map"
  | "find-map"
  | "name-all"
  | "shape-quiz"
  | "daily"
  | "speed-run";

export type DifficultyLevel = "easy" | "medium" | "hard" | "expert" | "all";

export type Continent =
  | "Africa"
  | "Asia"
  | "Europe"
  | "North America"
  | "South America"
  | "Oceania"
  | "Antarctica"
  | "Global";

export interface GeoJsonGeometry {
  type: "Polygon" | "MultiPolygon";
  coordinates: number[][][] | number[][][][];
}

export interface GeoJsonFeature {
  type: "Feature";
  id: string;
  properties: Record<string, unknown>;
  geometry: GeoJsonGeometry;
}

export interface GeoJsonFeatureCollection {
  type: "FeatureCollection";
  features: GeoJsonFeature[];
}

export interface GeographicEntity {
  id: string;
  name: string;
  code: string; // ISO 3166-1 alpha-2 / alpha-3 or state abbreviation
  slug: string;
  aliases: string[];
  continent: Continent;
  subregion: string;
  parentRegion?: string;
  capital: string;
  population: number;
  areaSqKm: number;
  neighbors: string[]; // List of neighboring entity IDs
  difficulty: DifficultyLevel;
  flagEmoji: string;
  facts: string[];
  center: [number, number]; // [Longitude, Latitude]
  bbox?: [number, number, number, number]; // [minLng, minLat, maxLng, maxLat]
  geometry: GeoJsonGeometry;
}

export interface GeoDataset {
  id: DatasetId;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  entityNoun: string; // e.g. "country", "state"
  entityNounPlural: string; // e.g. "countries", "states"
  defaultProjection: "naturalEarth" | "albersUsa" | "mercator";
  defaultCenter: [number, number];
  defaultScale: number;
  entities: GeographicEntity[];
  continents?: Continent[];
  zones?: string[];
}

export interface GuessFeedback {
  guessId: string;
  guessName: string;
  isCorrect: boolean;
  distanceKm: number;
  distanceMiles: number;
  bearingDeg: number;
  directionText: string;
  directionArrow: string;
  sameContinent: boolean;
  proximityPercentage: number; // 0 to 100
  attemptNumber: number;
}

export interface RoundResult {
  targetEntity: GeographicEntity;
  guesses: GuessFeedback[];
  isWon: boolean;
  pointsEarned: number;
  timeSpentMs: number;
  mode: GameMode;
}

export interface DailyPuzzleState {
  dateKey: string; // "YYYY-MM-DD"
  puzzleNumber: number;
  targetEntity: GeographicEntity;
  datasetId: DatasetId;
  attempts: GuessFeedback[];
  isCompleted: boolean;
  isWon: boolean;
  score: number;
  timeSpentSeconds: number;
}

export interface UserStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  totalScore: number;
  bestSpeedRunScore: number;
  lastDailyPlayedDate?: string;
  dailyHistory: Record<string, { won: boolean; attempts: number; score: number }>;
}

export interface UserSettings {
  distanceUnit: "km" | "miles";
  enableSound: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}
