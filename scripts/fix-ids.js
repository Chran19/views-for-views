const fs = require('fs');
const path = require('path');
const d3Geo = require('d3-geo');

const worldGeoJson = require('../src/modules/geography/data/world_geojson.json');
const usGeoJson = require('../src/modules/geography/data/us_geojson.json');
const indiaGeoJson = require('../src/modules/geography/data/india_geojson.json');

function slugify(text) {
  return text.toString().toLowerCase().trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

function computeGeoMetadata(geometry) {
  const feature = { type: 'Feature', geometry, properties: {} };
  try {
    const center = d3Geo.geoCentroid(feature);
    const bounds = d3Geo.geoBounds(feature);
    const bbox = [bounds[0][0], bounds[0][1], bounds[1][0], bounds[1][1]];
    return {
      center: [Number(center[0].toFixed(4)), Number(center[1].toFixed(4))],
      bbox: bbox.map(b => Number(b.toFixed(4)))
    };
  } catch (e) {
    return { center: [0, 0], bbox: [-180, -90, 180, 90] };
  }
}

// 1. World Countries
const worldSeenIds = new Set();
const worldEntities = worldGeoJson.features.map((feature, idx) => {
  const rawName = feature.properties.name || "Unknown";
  const slug = slugify(rawName);
  let id = feature.id ? `W-${feature.id}` : `W-${slug}`;
  if (worldSeenIds.has(id)) {
    id = `W-${slug}-${idx}`;
  }
  worldSeenIds.add(id);

  const { center, bbox } = computeGeoMetadata(feature.geometry);

  return {
    id,
    name: rawName,
    code: slug.slice(0, 3).toUpperCase(),
    slug,
    aliases: [rawName, slug],
    continent: "Global",
    subregion: "World",
    capital: "Capital",
    population: 10000000,
    areaSqKm: 100000,
    neighbors: [],
    difficulty: "medium",
    flagEmoji: "🌍",
    facts: [`${rawName} is a geographic country/territory.`],
    center,
    bbox,
    geometry: feature.geometry
  };
});

// 2. US States - FIPS and unique postal codes
const US_FIPS_TO_CODE = {
  "01": "AL", "02": "AK", "04": "AZ", "05": "AR", "06": "CA", "08": "CO", "09": "CT",
  "10": "DE", "11": "DC", "12": "FL", "13": "GA", "15": "HI", "16": "ID", "17": "IL",
  "18": "IN", "19": "IA", "20": "KS", "21": "KY", "22": "LA", "23": "ME", "24": "MD",
  "25": "MA", "26": "MI", "27": "MN", "28": "MS", "29": "MO", "30": "MT", "31": "NE",
  "32": "NV", "33": "NH", "34": "NJ", "35": "NM", "36": "NY", "37": "NC", "38": "ND",
  "39": "OH", "40": "OK", "41": "OR", "42": "PA", "44": "RI", "45": "SC", "46": "SD",
  "47": "TN", "48": "TX", "49": "UT", "50": "VT", "51": "VA", "53": "WA", "54": "WV",
  "55": "WI", "56": "WY", "72": "PR", "78": "VI", "66": "GU", "69": "MP", "60": "AS"
};

const usSeenIds = new Set();
const usEntities = usGeoJson.features.map((feature, idx) => {
  const name = feature.properties.name || `State ${idx}`;
  const slug = slugify(name);
  const fips = String(feature.id).padStart(2, '0');
  const code = US_FIPS_TO_CODE[fips] || slug.slice(0, 2).toUpperCase();
  let id = `US-${code}`;
  if (usSeenIds.has(id)) {
    id = `US-${slug}-${idx}`;
  }
  usSeenIds.add(id);

  const { center, bbox } = computeGeoMetadata(feature.geometry);

  return {
    id,
    name,
    code,
    slug,
    aliases: [name, code],
    continent: "North America",
    subregion: "United States",
    parentRegion: "USA",
    capital: "State Capital",
    population: 5000000,
    areaSqKm: 150000,
    neighbors: [],
    difficulty: "medium",
    flagEmoji: "🇺🇸",
    facts: [`${name} is a state/territory of the United States.`],
    center,
    bbox,
    geometry: feature.geometry
  };
});

// 3. Indian States - Official ISO 3166-2:IN codes
const INDIA_NAME_TO_CODE = {
  "Andhra Pradesh": "AP",
  "Arunachal Pradesh": "AR",
  "Assam": "AS",
  "Bihar": "BR",
  "Chhattisgarh": "CT",
  "Goa": "GA",
  "Gujarat": "GJ",
  "Haryana": "HR",
  "Himachal Pradesh": "HP",
  "Jharkhand": "JH",
  "Karnataka": "KA",
  "Kerala": "KL",
  "Madhya Pradesh": "MP",
  "Maharashtra": "MH",
  "Manipur": "MN",
  "Meghalaya": "ML",
  "Mizoram": "MZ",
  "Nagaland": "NL",
  "Odisha": "OR",
  "Punjab": "PB",
  "Rajasthan": "RJ",
  "Sikkim": "SK",
  "Tamil Nadu": "TN",
  "Telangana": "TG",
  "Tripura": "TR",
  "Uttar Pradesh": "UP",
  "Uttarakhand": "UT",
  "West Bengal": "WB",
  "Andaman & Nicobar Island": "AN",
  "Andaman and Nicobar Islands": "AN",
  "Chandigarh": "CH",
  "Dadra and Nagar Haveli and Daman and Diu": "DH",
  "Daman & Diu": "DD",
  "Dadra & Nagar Haveli": "DN",
  "Delhi": "DL",
  "NCT of Delhi": "DL",
  "Jammu & Kashmir": "JK",
  "Jammu and Kashmir": "JK",
  "Ladakh": "LA",
  "Lakshadweep": "LD",
  "Puducherry": "PY"
};

const indiaSeenIds = new Set();
const indiaEntities = indiaGeoJson.features.map((feature, idx) => {
  const name = feature.properties.ST_NM || feature.properties.name || `State ${idx}`;
  const slug = slugify(name);
  const code = INDIA_NAME_TO_CODE[name] || slug.slice(0, 2).toUpperCase();
  let id = `IN-${code}`;
  if (indiaSeenIds.has(id)) {
    id = `IN-${slug}-${idx}`;
  }
  indiaSeenIds.add(id);

  const { center, bbox } = computeGeoMetadata(feature.geometry);

  return {
    id,
    name,
    code,
    slug,
    aliases: [name, code],
    continent: "Asia",
    subregion: "India",
    parentRegion: "IND",
    capital: "State Capital",
    population: 20000000,
    areaSqKm: 100000,
    neighbors: [],
    difficulty: "medium",
    flagEmoji: "🇮🇳",
    facts: [`${name} is an Indian state or union territory.`],
    center,
    bbox,
    geometry: feature.geometry
  };
});

// Output code files
const outDir = path.join(__dirname, '..', 'src', 'modules', 'geography', 'data');

function exportTsModule(varName, data) {
  return `import { GeographicEntity } from "../types";\n\nexport const ${varName}: GeographicEntity[] = ${JSON.stringify(data, null, 2)};\n`;
}

fs.writeFileSync(path.join(outDir, 'worldCountries.ts'), exportTsModule('WORLD_COUNTRIES', worldEntities));
fs.writeFileSync(path.join(outDir, 'usStates.ts'), exportTsModule('US_STATES', usEntities));
fs.writeFileSync(path.join(outDir, 'indiaStates.ts'), exportTsModule('INDIA_STATES', indiaEntities));

console.log('Successfully validated unique IDs:');
console.log('- World Countries:', worldEntities.length, 'Unique IDs:', new Set(worldEntities.map(e => e.id)).size);
console.log('- US States:', usEntities.length, 'Unique IDs:', new Set(usEntities.map(e => e.id)).size);
console.log('- India States:', indiaEntities.length, 'Unique IDs:', new Set(indiaEntities.map(e => e.id)).size);
