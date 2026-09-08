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

  // Compute color scheme based on closeness (Old Money Heritage Palette)
  let badgeColor = "bg-danger/10 border-danger/25 text-danger";
  let barColor = "bg-danger";

  if (feedback.isCorrect) {
    badgeColor = "bg-primary/15 border-primary/30 text-primary";
    barColor = "bg-primary";
  } else if (feedback.proximityPercentage >= 80) {
    badgeColor = "bg-accent/15 border-accent/30 text-accent";
    barColor = "bg-accent";
  } else if (feedback.proximityPercentage >= 50) {
    badgeColor = "bg-warning/15 border-warning/30 text-warning";
    barColor = "bg-warning";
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
              <CheckCircle2 className="h-5 w-5 text-primary" />
            ) : (
              <XCircle className="h-5 w-5 text-danger" />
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
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-muted/50 text-muted-foreground"
            }`}
          >
            {feedback.sameContinent ? "Same Region" : "Different Region"}
          </div>

          {/* Direction Bearing Arrow */}
          <div className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2.5 py-1 text-xs font-bold text-foreground">
            <Compass className="h-3.5 w-3.5 text-accent" />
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
