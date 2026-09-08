import { GeoDataset, DatasetId, GeographicEntity, Continent, DifficultyLevel } from "../types";
import { WORLD_COUNTRIES } from "./worldCountries";
import { US_STATES } from "./usStates";
import { INDIA_STATES } from "./indiaStates";
import { COUNTRY_CONTINENTS } from "./continents";

const ENRICHED_WORLD_COUNTRIES = WORLD_COUNTRIES.map((c) => ({
  ...c,
  continent: COUNTRY_CONTINENTS[c.name] || "Global",
}));

export const DATASETS: Record<DatasetId, GeoDataset> = {
  "world-countries": {
    id: "world-countries",
    title: "World Countries",
    subtitle: "Identify nations, territories, and capitals across all 7 continents",
    description: "Test your global geography knowledge across 195+ sovereign nations, world capitals, and iconic borders.",
    category: "Global",
    entityNoun: "country",
    entityNounPlural: "countries",
    defaultProjection: "naturalEarth",
    defaultCenter: [10, 20],
    defaultScale: 155,
    entities: ENRICHED_WORLD_COUNTRIES,
    continents: ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"],
  },
  "us-states": {
    id: "us-states",
    title: "United States",
    subtitle: "Identify all 50 US States, capitals, and regional boundaries",
    description: "Explore the geography of the United States from California to New York, Texas, Alaska, and Hawaii.",
    category: "Regional",
    entityNoun: "state",
    entityNounPlural: "states",
    defaultProjection: "albersUsa",
    defaultCenter: [-96, 38],
    defaultScale: 900,
    entities: US_STATES,
    zones: ["Northeast", "Midwest", "South", "West"],
  },
  "india-states": {
    id: "india-states",
    title: "India States & UTs",
    subtitle: "Identify 28 Indian States and 8 Union Territories from Kashmir to Kanyakumari",
    description: "Master the vibrant map of India, its diverse cultural capitals, state borders, and distinct geographic zones.",
    category: "Regional",
    entityNoun: "state / UT",
    entityNounPlural: "states & union territories",
    defaultProjection: "mercator",
    defaultCenter: [78.9, 22.5],
    defaultScale: 750,
    entities: INDIA_STATES,
    zones: ["Northern India", "Southern India", "Western India", "Eastern India", "North-East India", "Central India"],
  },
};

export function getAllDatasets(): GeoDataset[] {
  return Object.values(DATASETS);
}

export function getDataset(id: DatasetId): GeoDataset {
  const dataset = DATASETS[id];
  if (!dataset) {
    return DATASETS["world-countries"];
  }
  return dataset;
}

export function getEntityById(
  datasetId: DatasetId,
  id: string
): GeographicEntity | undefined {
  const dataset = getDataset(datasetId);
  return dataset.entities.find((e) => e.id.toLowerCase() === id.toLowerCase());
}

export function getEntityBySlug(
  datasetId: DatasetId,
  slug: string
): GeographicEntity | undefined {
  const dataset = getDataset(datasetId);
  return dataset.entities.find((e) => e.slug.toLowerCase() === slug.toLowerCase());
}

export function findEntityAcrossDatasets(
  slug: string
): { dataset: GeoDataset; entity: GeographicEntity } | undefined {
  for (const dataset of getAllDatasets()) {
    const entity = dataset.entities.find((e) => e.slug === slug || e.id.toLowerCase() === slug.toLowerCase());
    if (entity) {
      return { dataset, entity };
    }
  }
  return undefined;
}

export function filterEntities(
  datasetId: DatasetId,
  options: {
    continent?: Continent | "all";
    difficulty?: DifficultyLevel;
    zone?: string | "all";
  }
): GeographicEntity[] {
  const dataset = getDataset(datasetId);
  let list = [...dataset.entities];

  if (options.continent && options.continent !== "all") {
    list = list.filter((e) => e.continent === options.continent);
  }

  if (options.difficulty && options.difficulty !== "all") {
    list = list.filter((e) => e.difficulty === options.difficulty);
  }

  if (options.zone && options.zone !== "all") {
    list = list.filter((e) => e.subregion === options.zone);
  }

  return list;
}
