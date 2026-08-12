"use client";

import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { GeographicEntity, GameMode, GuessFeedback } from "../types";
import { formatDailyShareText } from "../engine/dailyGenerator";
import { Trophy, Flame, Timer, Share2, RotateCcw, Check, Sparkles, Compass, MapPin } from "lucide-react";

interface RoundResultCardProps {
  isWon: boolean;
  targetEntity: GeographicEntity;
  mode: GameMode;
  score: number;
  guesses: GuessFeedback[];
  timeSpentSeconds: number;
  streak: number;
  onPlayAgain: () => void;
  onSelectAnotherMode?: () => void;
}

export default function RoundResultCard({
  isWon,
  targetEntity,
  mode,
  score,
  guesses,
  timeSpentSeconds,
  streak,
  onPlayAgain,
  onSelectAnotherMode,
}: RoundResultCardProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isWon) {
      // Trigger festive confetti explosion
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#6366f1", "#10b981", "#f59e0b", "#38bdf8"],
      });
    }
  }, [isWon]);

  const handleShare = async () => {
    const shareText = formatDailyShareText(
      new Date().toISOString().split("T")[0],
      guesses.length,
      guesses,
      isWon,
      6,
      streak
    );

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Kaizer Geography Challenge Result",
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      console.error("Clipboard write failed:", e);
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-3xl border border-border/90 bg-surface/95 p-5 shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-300 sm:p-6">
      {/* Header Banner */}
      <div className="flex items-center gap-3 mb-4">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-md shrink-0 ${
            isWon
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border-indigo-500/30 bg-indigo-500/10 text-indigo-400"
          }`}
        >
          {isWon ? <Trophy className="h-6 w-6 text-emerald-400" /> : <Compass className="h-6 w-6 text-indigo-400" />}
        </div>
        <div>
          <h3 className="text-xl font-black tracking-tight text-foreground">
            {isWon ? "Correct!" : "Round Concluded"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {isWon
              ? `Solved in ${guesses.length} ${guesses.length === 1 ? "guess" : "guesses"}!`
              : "Here is the target destination you were searching for:"}
          </p>
        </div>
      </div>

      {/* Target Destination Profile Card */}
      <div className="rounded-2xl border border-border bg-muted/40 p-4 transition-all">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-lg font-black text-foreground">{targetEntity.name}</h4>
              <p className="text-xs text-muted-foreground">
                Capital: <span className="font-semibold text-foreground">{targetEntity.capital}</span> •{" "}
                <span>{targetEntity.continent || targetEntity.subregion}</span>
              </p>
            </div>
          </div>
          <div className="hidden text-right sm:block">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Area</span>
            <p className="text-xs font-bold text-foreground">
              {targetEntity.areaSqKm ? `${targetEntity.areaSqKm.toLocaleString()} km²` : "N/A"}
            </p>
          </div>
        </div>

        {/* Fact Card */}
        {targetEntity.facts && targetEntity.facts.length > 0 && (
          <div className="mt-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3 text-xs leading-relaxed text-indigo-300">
            <div className="flex items-center gap-1.5 font-bold text-indigo-400 mb-1">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Geographic Fact</span>
            </div>
            <p className="italic text-foreground/90">"{targetEntity.facts[0]}"</p>
          </div>
        )}
      </div>

      {/* Performance Score Summary */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        <div className="flex flex-col items-center rounded-2xl border border-border bg-muted/30 p-2.5 text-center">
          <div className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
            <Trophy className="h-3.5 w-3.5 text-indigo-400" />
            <span>Score</span>
          </div>
          <span className="mt-0.5 text-lg font-black text-foreground">{score}</span>
        </div>

        <div className="flex flex-col items-center rounded-2xl border border-border bg-muted/30 p-2.5 text-center">
          <div className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span>Streak</span>
          </div>
          <span className="mt-0.5 text-lg font-black text-amber-500">{streak}</span>
        </div>

        <div className="flex flex-col items-center rounded-2xl border border-border bg-muted/30 p-2.5 text-center">
          <div className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
            <Timer className="h-3.5 w-3.5 text-sky-400" />
            <span>Time</span>
          </div>
          <span className="mt-0.5 text-lg font-black text-foreground">{timeSpentSeconds}s</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          onClick={onPlayAgain}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02] active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Play Next Round</span>
        </button>

        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-5 py-3 text-sm font-bold text-foreground transition-all hover:bg-muted active:scale-95"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </>
          )}
        </button>
      </div>

      {onSelectAnotherMode && (
        <button
          onClick={onSelectAnotherMode}
          className="mt-3 block w-full text-center text-xs font-semibold text-muted-foreground hover:text-indigo-400 transition-colors"
        >
          Explore other game modes & datasets →
        </button>
      )}
    </div>
  );
}
