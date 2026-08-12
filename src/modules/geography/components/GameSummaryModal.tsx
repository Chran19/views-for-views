"use client";

import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { GeographicEntity, GameMode, GuessFeedback } from "../types";
import { formatDailyShareText } from "../engine/dailyGenerator";
import { Trophy, Flame, Timer, Share2, RotateCcw, ArrowRight, Check, Sparkles } from "lucide-react";

interface GameSummaryModalProps {
  isOpen: boolean;
  isWon: boolean;
  targetEntity: GeographicEntity;
  mode: GameMode;
  score: number;
  guesses: GuessFeedback[];
  timeSpentSeconds: number;
  streak: number;
  onPlayAgain: () => void;
  onSelectAnotherMode: () => void;
}

export default function GameSummaryModal({
  isOpen,
  isWon,
  targetEntity,
  mode,
  score,
  guesses,
  timeSpentSeconds,
  streak,
  onPlayAgain,
  onSelectAnotherMode,
}: GameSummaryModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && isWon) {
      // Trigger festive confetti explosion
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#6366f1", "#10b981", "#f59e0b", "#38bdf8"],
      });
    }
  }, [isOpen, isWon]);

  if (!isOpen) return null;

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
          title: "GeoGame Challenge Result",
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-border/80 bg-surface/95 p-6 shadow-2xl backdrop-blur-2xl animate-in zoom-in-95 duration-300 sm:p-8">
        {/* Glow Header */}
        <div
          className={`absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full blur-3xl opacity-30 ${
            isWon ? "bg-emerald-500" : "bg-rose-500"
          }`}
        />

        {/* Icon & Title */}
        <div className="text-center">
          <div
            className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border text-3xl shadow-xl ${
              isWon
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-rose-500/30 bg-rose-500/10 text-rose-400"
            }`}
          >
            {isWon ? "🏆" : "🧭"}
          </div>

          <h3 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            {isWon ? "Magnificent Work!" : "Round Concluded!"}
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            {isWon
              ? `You identified the region in ${guesses.length} guess${guesses.length > 1 ? "es" : ""}!`
              : "Here is the target destination you were searching for:"}
          </p>
        </div>

        {/* Target Entity Card */}
        <div className="my-6 rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/40 via-surface to-surface p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{targetEntity.flagEmoji}</span>
            <div>
              <h4 className="text-lg font-bold text-foreground">{targetEntity.name}</h4>
              <p className="text-xs text-muted-foreground">
                Capital: <span className="text-foreground font-semibold">{targetEntity.capital}</span> •{" "}
                {targetEntity.continent || targetEntity.subregion}
              </p>
            </div>
          </div>

          {targetEntity.facts && targetEntity.facts.length > 0 && (
            <div className="mt-3 border-t border-border/60 pt-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Geographic Fact</span>
              </div>
              <p className="text-xs text-muted-foreground italic">
                &ldquo;{targetEntity.facts[0]}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-border bg-muted/40 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-emerald-400 text-xs font-semibold">
              <Trophy className="h-3.5 w-3.5" />
              <span>Score</span>
            </div>
            <div className="mt-1 text-lg font-extrabold text-foreground">{score}</div>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-amber-400 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5" />
              <span>Streak</span>
            </div>
            <div className="mt-1 text-lg font-extrabold text-foreground">{streak}</div>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-sky-400 text-xs font-semibold">
              <Timer className="h-3.5 w-3.5" />
              <span>Time</span>
            </div>
            <div className="mt-1 text-lg font-extrabold text-foreground">{timeSpentSeconds}s</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            onClick={onPlayAgain}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:opacity-90 hover:scale-[1.02] active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Next Round</span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-5 py-3 text-sm font-bold text-foreground shadow-md transition-all hover:bg-muted active:scale-95"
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

        <div className="mt-3 text-center">
          <button
            onClick={onSelectAnotherMode}
            className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
          >
            <span>Explore other game modes & datasets</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
