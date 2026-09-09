# Kaizer Geography & Map Games — Functional Feature Specification

This document lists the core functional features of the Kaizer Geography & Map platform, independent of visual styling or layout.

---

## 1. Geographic Datasets & Filtering
- **World Countries (`world-countries`)**: 177+ sovereign nations with Natural Earth vector geometry, ISO codes, capitals, continents, subregions, population, area (km²), neighboring country lists, and difficulty ratings.
- **United States (`us-states`)**: 50 US states + territories with Albers USA projection geometry, state codes, capitals, subregions, area, and neighbors.
- **India States & Union Territories (`india-states`)**: 28 states + 8 UTs with Mercator projection geometry, codes, capitals, zones/subregions, area, and neighbors.
- **Continent & Region Filtering**: Filter World Countries by `All Continents`, `Africa`, `Asia`, `Europe`, `North America`, `South America`, or `Oceania`.
- **Dedicated Directory & Detail Pages**: Static-exported SEO pages for `/geography`, `/countries`, `/countries/[slug]`, `/us-states`, `/us-states/[slug]`, `/india-states`, `/india-states/[slug]`, and `/games/*`.

---

## 2. Game Modes
1. **Guess From Map (`guess-map`)**
   - A target region is highlighted on the interactive vector map.
   - Player types a guess using fuzzy-matching autocomplete (up to 6 attempts).
   - Each wrong guess returns geodesic distance (`km` / `mi`), cardinal bearing (`N`, `NE`, `E`, etc.), same-continent/region match, and proximity percentage.
2. **Find On Map (`find-map`)**
   - Player is given a region name and must click its location on the map (up to 5 attempts).
   - Awards points on exact entity click or within 150 km proximity; otherwise returns distance and bearing feedback.
3. **Name All / Fill the Map (`name-all`)**
   - Player types country/state names from memory in any order; matched regions are immediately marked on the map and checked off an alphabetical list.
   - Tracks elapsed time, completion percentage, **Hint Next** (pulses an un-named region on the map with first-letter + capital clues), **Give Up & Reveal** (marks missed regions), **Reset**, and **Share** summary.
4. **Shape Silhouette Quiz (`shape-quiz`)**
   - Isolates the target region's perimeter geometry in a dedicated silhouette viewer without surrounding map context.
   - Supports the same 6-attempt distance/bearing feedback loop and progressive hints.
5. **Speed Run 60s (`speed-run`)**
   - 60-second countdown timer.
   - Rapid-fire map guessing: each correct answer immediately awards points and advances to the next target until time expires, then displays total solved count and score.
6. **Daily Challenge (`daily`)**
   - Deterministic daily puzzle selected via UTC date key (`YYYY-MM-DD`) and seeded PRNG (`Mulberry32`), ensuring all players receive the same daily target.
   - Spoiler-free shareable result summary with emoji grid and streak count.

---

## 3. Interactive Vector Map Engine
- **Multi-Projection Rendering**: `geoNaturalEarth1` (World), `geoAlbersUsa` (US), and `geoMercator` (India) via `d3-geo`.
- **Pan & Zoom**: Mouse/touch pointer drag-to-pan, wheel zoom (non-passive to prevent page scroll), `+` / `-` / `Reset` controls, and **Center on Target** (`Crosshair`).
- **Smart Continent Auto-Focus**: Automatically zooms and pans to frame the selected continent when filtering World Countries.
- **State Visualization**: Distinct visual states for Target, Found/Correct, Guessed, Missed, Hovered, and Hinted/Highlighted regions, plus lat/long graticules and hover tooltips on revealed regions.

---

## 4. Progressive Hint System
- **Tier 1 (`-25 pts`)**: Reveals Continent, Subregion, and bordering neighbor count.
- **Tier 2 (`-40 pts`)**: Reveals Capital city and Area (km²).
- **Tier 3 (`-60 pts`)**: Reveals masked letter pattern (e.g., `F _ _ _ _ e`) and character length.
- **Name-All Hint Next**: Highlights a random un-named region on the map and displays its starting letter and capital.

---

## 5. Answer Matching, Scoring & Persistence
- **Fuzzy Answer Matcher**: Handles aliases, abbreviations, accents/diacritics, and partial autocomplete suggestions.
- **Scoring & Streak Engine**: Points scaled by attempt count, elapsed time, difficulty, and active streak; persisted in `localStorage` (`100%` client-side, zero backend/API cost).
- **Distance Unit Toggle**: Switch distance feedback between kilometers (`km`) and miles (`mi`).
