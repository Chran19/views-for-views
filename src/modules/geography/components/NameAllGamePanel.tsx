"use client";

import React, { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { GeographicEntity, DatasetId } from "../types";
import { matchAnswer } from "../engine/answerMatcher";
import { Trophy, Timer, RotateCcw, Eye, Check, Sparkles, Share2 } from "lucide-react";

interface NameAllGamePanelProps {
  entities: GeographicEntity[];
  datasetId: DatasetId;
  entityNoun: string;
  entityNounPlural: string;
  namedEntityIds: string[];
  missedEntityIds: string[];
  isGivenUp: boolean;
  onEntityNamed: (entityId: string) => void;
  onHintEntity?: (entityId: string | null) => void;
  onGiveUp: () => void;
  onReset: () => void;
}

export default function NameAllGamePanel({
  entities,
  datasetId,
  entityNoun,
  entityNounPlural,
  namedEntityIds,
  missedEntityIds,
  isGivenUp,
  onEntityNamed,
  onHintEntity,
  onGiveUp,
  onReset,
}: NameAllGamePanelProps) {
  const [inputText, setInputText] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [copied, setCopied] = useState(false);
  const [hintTarget, setHintTarget] = useState<GeographicEntity | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalCount = entities.length;
  const namedCount = namedEntityIds.length;
  const isCompleted = namedCount === totalCount && totalCount > 0;
  const percentage = totalCount > 0 ? Math.round((namedCount / totalCount) * 100) : 0;

  // Auto-focus input on mount or reset
  useEffect(() => {
    inputRef.current?.focus();
  }, [datasetId, isGivenUp]);

  // Timer
  useEffect(() => {
    if (isCompleted || isGivenUp) return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isCompleted, isGivenUp]);

  // Confetti on win
  useEffect(() => {
    if (isCompleted) {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#10b981", "#6366f1", "#f59e0b", "#38bdf8"],
      });
    }
  }, [isCompleted]);

  // Format time MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  // Check matching on input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputText(val);

    if (isCompleted || isGivenUp || !val.trim()) return;

    // Check if typed text matches any un-named entity
    const matched = entities.find(
      (entity) =>
        !namedEntityIds.includes(entity.id) && matchAnswer(val.trim(), entity)
    );

    if (matched) {
      onEntityNamed(matched.id);
      if (hintTarget?.id === matched.id) {
        setHintTarget(null);
      }
      setInputText(""); // Instantly clear input for rapid flow!
    }
  };

  const handleHintNext = () => {
    const remaining = entities.filter((e) => !namedEntityIds.includes(e.id));
    if (remaining.length === 0) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setHintTarget(pick);
    onHintEntity?.(pick.id);
    inputRef.current?.focus();
  };

  const handleShare = async () => {
    const shareText = `️ I named ${namedCount}/${totalCount} ${entityNounPlural} (${percentage}%) in ${formatTime(
      elapsedSeconds
    )} on Kaizer Geography!\nhttps://kaizer.page/geography`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "Name All Geography Challenge", text: shareText });
        return;
      } catch {}
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  // Sorted list of all entities alphabetically
  const sortedEntities = [...entities].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-border/80 bg-surface/90 p-5 shadow-xl backdrop-blur-2xl sm:p-6">
      {/* Title & Progress Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-accent">
            Map Fill Challenge
          </span>
          <h3 className="font-serif text-xl font-bold text-foreground">
            Name All {totalCount} {entityNounPlural}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-3 py-1.5 text-xs font-bold text-foreground">
          <Timer className="h-4 w-4 text-primary" />
          <span>{formatTime(elapsedSeconds)}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-bold">
          <span className="text-primary">
            {namedCount} / {totalCount} Named
          </span>
          <span className="text-muted-foreground">{percentage}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-gradient-to-r from-primary via-accent to-primary transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Input or Completion State */}
      {!isCompleted && !isGivenUp ? (
        <div className="flex flex-col gap-3">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={handleInputChange}
              placeholder={`Type any ${entityNoun} name...`}
              className="w-full rounded-xl border border-input-border bg-input px-4 py-3.5 text-sm font-semibold text-foreground placeholder:text-muted-foreground/70 shadow-inner focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
            {namedCount > 0 && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-primary">
                +{namedCount}
              </div>
            )}
          </div>

          {hintTarget && (
            <div className="flex items-center gap-2 rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-medium text-foreground animate-in fade-in duration-200">
              <Sparkles className="h-3.5 w-3.5 text-accent shrink-0" />
              <span>
                Highlighted on map: Starts with <strong>&ldquo;{hintTarget.name[0]}&rdquo;</strong> • Capital: <strong>{hintTarget.capital}</strong>
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleHintNext}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-bold text-accent hover:bg-accent/20 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Hint Next</span>
            </button>
            <button
              type="button"
              onClick={onGiveUp}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-bold text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Give Up & Reveal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setElapsedSeconds(0);
                setInputText("");
                setHintTarget(null);
                onReset();
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ml-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      ) : (
        /* Completed or Given Up Summary */
        <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              {isCompleted ? <Trophy className="h-5 w-5 text-accent" /> : <RotateCcw className="h-5 w-5" />}
            </div>
            <div>
              <h4 className="font-serif text-lg font-bold text-foreground">
                {isCompleted ? "Mastery Achieved!" : "Quiz Ended"}
              </h4>
              <p className="text-xs text-muted-foreground">
                {isCompleted
                  ? `You named all ${totalCount} in ${formatTime(elapsedSeconds)}!`
                  : `You named ${namedCount} out of ${totalCount} (${percentage}%).`}
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setElapsedSeconds(0);
                setInputText("");
                setHintTarget(null);
                onReset();
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover transition-colors shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-bold text-foreground hover:bg-muted transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied!" : "Share"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Alphabetical State / Country Grid */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {entityNounPlural} Checklist ({namedCount}/{totalCount})
        </span>
        <div className="max-h-60 overflow-y-auto rounded-2xl border border-border bg-muted/20 p-2.5 grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
          {sortedEntities.map((entity) => {
            const isNamed = namedEntityIds.includes(entity.id);
            const isMissed = missedEntityIds.includes(entity.id);

            return (
              <div
                key={entity.id}
                className={`flex items-center gap-1.5 rounded-lg px-2 py-1 transition-all ${
                  isNamed
                    ? "bg-emerald-500/15 text-emerald-400 font-bold"
                    : isMissed
                    ? "bg-rose-500/15 text-rose-400 font-medium"
                    : "bg-muted/40 text-muted-foreground/60"
                }`}
              >
                <span>{isNamed ? "" : isMissed ? "" : "•"}</span>
                <span className="truncate">
                  {isNamed || isMissed ? entity.name : "--------"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
