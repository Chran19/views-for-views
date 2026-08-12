"use client";

import React from "react";
import { GameMode, GeoDataset } from "../types";
import { Flame, Trophy, Timer, Lightbulb, HelpCircle, Compass } from "lucide-react";

interface GameHeaderProps {
  mode: GameMode;
  dataset: GeoDataset;
  score: number;
  streak: number;
  timerSeconds?: number;
  onHintClick?: () => void;
  hintAvailable?: boolean;
  onHelpClick?: () => void;
  roundNumber?: number;
  totalRounds?: number;
}

export default function GameHeader({
  mode,
  dataset,
  score,
  streak,
  timerSeconds,
  onHintClick,
  hintAvailable = true,
  onHelpClick,
  roundNumber,
  totalRounds,
}: GameHeaderProps) {
  const getModeLabel = () => {
    switch (mode) {
      case "guess-map":
        return "Guess From Map";
      case "find-map":
        return "Find On Map";
      case "shape-quiz":
        return "Shape Silhouette";
      case "daily":
        return "Daily Challenge";
      case "speed-run":
        return "Speed Run 60s";
      case "continent":
        return "Continent Mode";
      case "regional":
        return "Regional Mode";
      default:
        return "Geography Game";
    }
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/80 bg-surface/70 px-4 py-3 shadow-lg backdrop-blur-xl sm:px-6">
      {/* Left: Mode Badge & Dataset Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-md shadow-indigo-500/20">
          <Compass className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-400">
              {getModeLabel()}
            </span>
            {roundNumber && totalRounds && (
              <span className="text-xs font-medium text-muted-foreground">
                Round {roundNumber}/{totalRounds}
              </span>
            )}
          </div>
          <h2 className="text-sm font-bold text-foreground sm:text-base">{dataset.title}</h2>
        </div>
      </div>

      {/* Right: Streak, Score, Timer, Hint, Help */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Streak */}
        <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-400 sm:text-sm">
          <Flame className="h-4 w-4 fill-amber-400 text-amber-500" />
          <span>{streak}</span>
        </div>

        {/* Score */}
        <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 sm:text-sm">
          <Trophy className="h-4 w-4 text-emerald-400" />
          <span>{score} pts</span>
        </div>

        {/* Timer if applicable */}
        {timerSeconds !== undefined && (
          <div className="flex items-center gap-1.5 rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-1.5 text-xs font-bold text-sky-400 sm:text-sm">
            <Timer className="h-4 w-4 text-sky-400" />
            <span>{timerSeconds}s</span>
          </div>
        )}

        {/* Hint Button */}
        {onHintClick && (
          <button
            onClick={onHintClick}
            disabled={!hintAvailable}
            title="Get a geographic hint (-50 pts)"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 transition-all hover:bg-yellow-500/20 hover:scale-105 active:scale-95 disabled:opacity-40"
          >
            <Lightbulb className="h-4 w-4" />
          </button>
        )}

        {/* Help / Instructions Modal Trigger */}
        {onHelpClick && (
          <button
            onClick={onHelpClick}
            title="Game Instructions & Rules"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-all hover:text-foreground hover:bg-surface/80"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        )}
      </div>
    </header>
  );
}
