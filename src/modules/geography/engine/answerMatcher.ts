import { GeographicEntity } from "../types";

/**
 * Normalizes a string by converting to lowercase, removing accents/diacritics,
 * and stripping non-alphanumeric characters.
 */
export function normalizeString(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents/diacritics
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ""); // keep only alphanumeric
}

/**
 * Normalizes for readable search matching (preserves spaces, strips accents/punctuation).
 */
export function normalizeSearchQuery(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ");
}

/**
 * Checks if a user's input matches a geographic entity (via name, code, or any aliases).
 */
export function matchAnswer(
  userInput: string,
  entity: GeographicEntity
): boolean {
  const cleanInput = normalizeString(userInput);
  if (!cleanInput) return false;

  const namesToTest = [
    entity.name,
    entity.code,
    entity.id,
    entity.slug,
    ...(entity.aliases || []),
  ];

  return namesToTest.some((candidate) => normalizeString(candidate) === cleanInput);
}

/**
 * Computes Levenshtein distance between two strings for typo tolerance.
 */
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1 // deletion
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Suggests entities based on user input, scored by relevance:
 * 1. Prefix match on name / code / alias
 * 2. Substring match
 * 3. Fuzzy Levenshtein match
 */
export function getFuzzySuggestions(
  input: string,
  entities: GeographicEntity[],
  limit: number = 8
): GeographicEntity[] {
  const query = normalizeSearchQuery(input);
  if (!query || query.length < 1) return [];

  const cleanQuery = normalizeString(input);

  interface ScoredEntity {
    entity: GeographicEntity;
    score: number;
  }

  const scored: ScoredEntity[] = [];

  for (const entity of entities) {
    const cleanName = normalizeString(entity.name);
    const cleanCode = normalizeString(entity.code);
    const aliases = (entity.aliases || []).map(normalizeString);

    let score = -1;

    // Exact match
    if (cleanName === cleanQuery || cleanCode === cleanQuery || aliases.includes(cleanQuery)) {
      score = 100;
    }
    // Starts with query
    else if (cleanName.startsWith(cleanQuery) || cleanCode.startsWith(cleanQuery)) {
      score = 80;
    }
    // Alias starts with query
    else if (aliases.some((a) => a.startsWith(cleanQuery))) {
      score = 70;
    }
    // Substring match
    else if (cleanName.includes(cleanQuery)) {
      score = 50;
    }
    // Alias substring match
    else if (aliases.some((a) => a.includes(cleanQuery))) {
      score = 40;
    }
    // Fuzzy match for queries with at least 3 chars
    else if (cleanQuery.length >= 3) {
      const dist = levenshteinDistance(cleanQuery, cleanName.slice(0, cleanQuery.length));
      if (dist <= 2) {
        score = 25 - dist * 5;
      }
    }

    if (score > 0) {
      scored.push({ entity, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.entity.name.localeCompare(b.entity.name))
    .slice(0, limit)
    .map((s) => s.entity);
}
