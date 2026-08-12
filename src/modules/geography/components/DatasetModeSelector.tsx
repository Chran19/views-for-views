"use client";

import React from "react";
import { DatasetId, GameMode, Continent, DifficultyLevel } from "../types";
import { DATASETS, getAllDatasets } from "../data/registry";
import { Globe, Map, Sparkles, Flame, Zap, Compass, Filter } from "lucide-react";

interface DatasetModeSelectorProps {
  selectedDatasetId: DatasetId;
  selectedMode: GameMode;
  selectedContinent: Continent | "all";
  selectedDifficulty: DifficultyLevel;
  onDatasetChange: (id: DatasetId) => void;
  onModeChange: (mode: GameMode) => void;
  onContinentChange: (continent: Continent | "all") => void;
  onDifficultyChange: (difficulty: DifficultyLevel) => void;
}

export default function DatasetModeSelector({
  selectedDatasetId,
  selectedMode,
  selectedContinent,
  selectedDifficulty,
  onDatasetChange,
  onModeChange,
  onContinentChange,
  onDifficultyChange,
}: DatasetModeSelectorProps) {
  const datasets = getAllDatasets();

  const modes: Array<{ id: GameMode; name: string; icon: React.ReactNode; desc: string; badge?: string }> = [
    {
      id: "guess-map",
      name: "Guess From Map",
      icon: <Globe className="h-4 w-4" />,
      desc: "Region highlighted on map. Type the answer with distance & direction clues.",
    },
    {
      id: "find-map",
      name: "Find On Map",
      icon: <Map className="h-4 w-4" />,
      desc: "Given a name, pinpoint it accurately on the interactive map canvas.",
    },
    {
      id: "shape-quiz",
      name: "Shape Silhouette",
      icon: <Sparkles className="h-4 w-4" />,
      desc: "Identify the region purely from its isolated perimeter outline.",
    },
    {
      id: "daily",
      name: "Daily Challenge",
      icon: <Flame className="h-4 w-4" />,
      desc: "One global mystery puzzle each day with streaks & shareable emoji grids.",
      badge: "Popular",
    },
    {
      id: "speed-run",
      name: "Speed Run 60s",
      icon: <Zap className="h-4 w-4" />,
      desc: "Race against a 60-second timer to score maximum points.",
      badge: "Fast",
    },
    {
      id: "continent",
      name: "Continent Mode",
      icon: <Compass className="h-4 w-4" />,
      desc: "Filter gameplay exclusively to a specific continent of your choice.",
    },
  ];

  const continents: Array<Continent | "all"> = [
    "all",
    "Africa",
    "Asia",
    "Europe",
    "North America",
    "South America",
    "Oceania",
  ];

  const difficulties: DifficultyLevel[] = ["all", "easy", "medium", "hard", "expert"];

  return (
    <div className="space-y-6 rounded-3xl border border-border/80 bg-surface/90 p-5 shadow-xl backdrop-blur-xl sm:p-7">
      {/* 1. Dataset Selection Tabs */}
      <div>
        <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
          1. Select Geographic Dataset
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {datasets.map((d) => {
            const isSelected = d.id === selectedDatasetId;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onDatasetChange(d.id)}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-500/10 shadow-md shadow-indigo-500/15 ring-2 ring-indigo-500/20"
                    : "border-border bg-surface/60 hover:border-border/90 hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">
                    {d.id === "world-countries" ? "🌍" : d.id === "us-states" ? "🇺🇸" : "🇮🇳"}
                  </span>
                  <span className="text-sm font-bold text-foreground">{d.title}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{d.description}</p>
                <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-indigo-400">
                  <span>{d.entities.length} {d.entityNounPlural}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Game Mode Selection Grid */}
      <div>
        <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
          2. Choose Game Mode
        </label>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {modes.map((m) => {
            const isSelected = m.id === selectedMode;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onModeChange(m.id)}
                className={`relative flex flex-col rounded-2xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                    : "border-border bg-surface/50 text-foreground hover:bg-muted/60"
                }`}
              >
                {m.badge && (
                  <span
                    className={`absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30"
                    }`}
                  >
                    {m.badge}
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${isSelected ? "bg-white/20" : "bg-muted text-indigo-400"}`}>
                    {m.icon}
                  </div>
                  <span className="text-sm font-bold">{m.name}</span>
                </div>
                <p className={`mt-2 text-xs line-clamp-2 ${isSelected ? "text-white/80" : "text-muted-foreground"}`}>
                  {m.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Filters: Continent & Difficulty */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-4">
        {/* Continent Filter (only if world-countries or continent mode) */}
        {selectedDatasetId === "world-countries" && (
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground">Continent:</span>
            <select
              value={selectedContinent}
              onChange={(e) => onContinentChange(e.target.value as any)}
              className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground focus:border-indigo-500 focus:outline-none"
            >
              {continents.map((c) => (
                <option key={c} value={c}>
                  {c === "all" ? "All Continents" : c}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Difficulty Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">Difficulty:</span>
          <div className="flex rounded-xl border border-border bg-surface p-1">
            {difficulties.map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => onDifficultyChange(diff)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-all ${
                  selectedDifficulty === diff
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
