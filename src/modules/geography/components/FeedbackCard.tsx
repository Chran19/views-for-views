"use client";

import React from "react";
import { GuessFeedback } from "../types";
import { Compass, CheckCircle2, XCircle } from "lucide-react";

interface FeedbackCardProps {
  feedback: GuessFeedback;
  distanceUnit?: "km" | "miles";
}

export default function FeedbackCard({
  feedback,
  distanceUnit = "km",
}: FeedbackCardProps) {
  const distanceVal =
    distanceUnit === "miles" ? feedback.distanceMiles : feedback.distanceKm;
  const unitLabel = distanceUnit === "miles" ? "mi" : "km";

  // Compute color scheme based on closeness
  let badgeColor = "bg-rose-500/10 border-rose-500/20 text-rose-400";
  let barColor = "bg-rose-500";

  if (feedback.isCorrect) {
    badgeColor = "bg-emerald-500/20 border-emerald-500/30 text-emerald-400";
    barColor = "bg-emerald-500";
  } else if (feedback.proximityPercentage >= 80) {
    badgeColor = "bg-amber-500/20 border-amber-500/30 text-amber-400";
    barColor = "bg-amber-500";
  } else if (feedback.proximityPercentage >= 50) {
    badgeColor = "bg-orange-500/20 border-orange-500/30 text-orange-400";
    barColor = "bg-orange-500";
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-surface/80 p-3.5 shadow-md backdrop-blur-md transition-all animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Attempt Number & Guess Name */}
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">
            #{feedback.attemptNumber}
          </div>
          <div className="flex items-center gap-2">
            {feedback.isCorrect ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-400" />
            )}
            <span className="text-sm font-bold text-foreground sm:text-base">
              {feedback.guessName}
            </span>
          </div>
        </div>

        {/* Right: Distance, Direction, Same Continent */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Same Continent Badge */}
          <div
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              feedback.sameContinent
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-slate-500/30 bg-slate-500/10 text-slate-400"
            }`}
          >
            {feedback.sameContinent ? "Same Region" : "Different Region"}
          </div>

          {/* Direction Bearing Arrow */}
          <div className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-xs font-bold text-foreground">
            <span className="text-base leading-none">{feedback.directionArrow}</span>
            <span>{feedback.directionText}</span>
          </div>

          {/* Geodesic Distance */}
          <div className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${badgeColor}`}>
            <span>
              {distanceVal.toLocaleString()} {unitLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Proximity Progress Bar */}
      <div className="mt-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted/60">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`}
            style={{ width: `${feedback.proximityPercentage}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {feedback.proximityPercentage}%
        </span>
      </div>
    </div>
  );
}
