"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  DatasetId,
  GameMode,
  Continent,
  DifficultyLevel,
  GeographicEntity,
  GuessFeedback,
} from "../types";
import { getDataset, filterEntities } from "../data/registry";
import {
  calculateHaversineDistance,
  calculateBearing,
  calculateProximityPercentage,
} from "../engine/geoMath";
import { matchAnswer } from "../engine/answerMatcher";
import { calculateGuessScore, calculateDistanceScore } from "../engine/scoringEngine";
import {
  getTodayDateKey,
  getDailyEntityForDate,
  getPuzzleNumberForDate,
} from "../engine/dailyGenerator";
import {
  getUserStats,
  recordGameWin,
  recordGameLoss,
} from "../engine/storageService";
import InteractiveGeoMap from "./InteractiveGeoMap";
import SilhouetteViewer from "./SilhouetteViewer";
import GuessInputBar from "./GuessInputBar";
import FeedbackCard from "./FeedbackCard";
import RoundResultCard from "./RoundResultCard";
import NameAllGamePanel from "./NameAllGamePanel";
import {
  Globe,
  Map,
  Sparkles,
  Edit3,
  Flame,
  Trophy,
  Timer,
  RotateCcw,
  ShieldCheck,
  MapPin,
  Zap,
  CalendarDays,
  SkipForward,
  Compass,
  Lightbulb,
} from "lucide-react";

const ALL_CONTINENTS: (Continent | "all")[] = [
  "all",
  "Africa",
  "Asia",
  "Europe",
  "North America",
  "South America",
  "Oceania",
];

interface GeographyGameContainerProps {
  initialDatasetId?: DatasetId;
  initialMode?: GameMode;
  initialContinent?: Continent | "all";
  initialDifficulty?: DifficultyLevel;
  forcedTargetSlug?: string;
  allowedDatasets?: DatasetId[];
  allowedModes?: GameMode[];
  showContinentFilter?: boolean;
}

export default function GeographyGameContainer({
  initialDatasetId = "world-countries",
  initialMode = "guess-map",
  initialContinent = "all",
  initialDifficulty = "all",
  forcedTargetSlug,
  allowedDatasets,
  allowedModes,
  showContinentFilter = false,
}: GeographyGameContainerProps) {
  // Configuration
  const [datasetId, setDatasetId] = useState<DatasetId>(initialDatasetId);
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [continent, setContinent] = useState<Continent | "all">(initialContinent);
  const [difficulty] = useState<DifficultyLevel>(initialDifficulty);
  const [distanceUnit, setDistanceUnit] = useState<"km" | "miles">("km");

  // Round State
  const [targetEntity, setTargetEntity] = useState<GeographicEntity | null>(null);
  const [guesses, setGuesses] = useState<GuessFeedback[]>([]);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [isRoundOver, setIsRoundOver] = useState<boolean>(false);
  const [isWon, setIsWon] = useState<boolean>(false);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(0);
  const [hintLevel, setHintLevel] = useState<number>(0);
  const [findClickPoint, setFindClickPoint] = useState<[number, number] | null>(null);
  const [correctEntityId, setCorrectEntityId] = useState<string | null>(null);

  // Speed Run 60s State
  const [speedTimeLeft, setSpeedTimeLeft] = useState<number>(60);
  const [speedSolvedCount, setSpeedSolvedCount] = useState<number>(0);
  const [speedIsOver, setSpeedIsOver] = useState<boolean>(false);

  // Name-All State
  const [namedEntityIds, setNamedEntityIds] = useState<string[]>([]);
  const [missedEntityIds, setMissedEntityIds] = useState<string[]>([]);
  const [isNameAllGivenUp, setIsNameAllGivenUp] = useState<boolean>(false);
  const [hintedEntityId, setHintedEntityId] = useState<string | null>(null);

  const dataset = useMemo(() => getDataset(datasetId), [datasetId]);
  const activeEntities = useMemo(() => {
    return filterEntities(datasetId, {
      continent: continent !== "all" ? continent : undefined,
      difficulty: difficulty !== "all" ? difficulty : undefined,
    });
  }, [datasetId, continent, difficulty]);

  const todayKey = useMemo(() => getTodayDateKey(), []);
  const dailyPuzzleNumber = useMemo(() => getPuzzleNumberForDate(todayKey), [todayKey]);

  useEffect(() => {
    const stats = getUserStats();
    setStreak(stats.currentStreak);
  }, []);

  const pickRandomEntity = useCallback(
    (excludeId?: string): GeographicEntity | null => {
      if (activeEntities.length === 0) return null;
      const pool =
        excludeId && activeEntities.length > 1
          ? activeEntities.filter((e) => e.id !== excludeId)
          : activeEntities;
      return pool[Math.floor(Math.random() * pool.length)];
    },
    [activeEntities]
  );

  const startNewRound = useCallback(
    (resetSpeed = true) => {
      if (activeEntities.length === 0) return;

      let selected: GeographicEntity | null = null;
      if (forcedTargetSlug) {
        selected = dataset.entities.find((e) => e.slug === forcedTargetSlug) || activeEntities[0];
      } else if (mode === "daily") {
        selected = getDailyEntityForDate(todayKey, activeEntities);
      } else {
        selected = pickRandomEntity();
      }

      setTargetEntity(selected);
      setGuesses([]);
      setIsRoundOver(false);
      setIsWon(false);
      setTimeSpentSeconds(0);
      setHintLevel(0);
      setFindClickPoint(null);
      setCorrectEntityId(null);

      if (resetSpeed) {
        setSpeedTimeLeft(60);
        setSpeedSolvedCount(0);
        setSpeedIsOver(false);
      }

      setNamedEntityIds([]);
      setMissedEntityIds([]);
      setIsNameAllGivenUp(false);
      setHintedEntityId(null);
    },
    [activeEntities, dataset, forcedTargetSlug, mode, todayKey, pickRandomEntity]
  );

  useEffect(() => {
    startNewRound(true);
  }, [datasetId, mode, continent, difficulty, startNewRound]);

  // Standard elapsed timer
  useEffect(() => {
    if (isRoundOver || mode === "name-all" || mode === "speed-run") return;
    const interval = setInterval(() => {
      setTimeSpentSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRoundOver, mode]);

  // Speed Run 60s countdown timer
  useEffect(() => {
    if (mode !== "speed-run" || speedIsOver) return;
    const interval = setInterval(() => {
      setSpeedTimeLeft((prev) => {
        if (prev <= 1) {
          setSpeedIsOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [mode, speedIsOver]);

  const handleGuessSubmit = (guessText: string, matchedEntity?: GeographicEntity) => {
    if (isRoundOver || !targetEntity || (mode === "speed-run" && speedIsOver)) return;

    let resolved = matchedEntity;
    if (!resolved) {
      resolved =
        activeEntities.find((e) => matchAnswer(guessText, e)) ||
        dataset.entities.find((e) => matchAnswer(guessText, e));
    }

    const isMatch = resolved
      ? resolved.id.toLowerCase() === targetEntity.id.toLowerCase()
      : matchAnswer(guessText, targetEntity);

    // Speed Run rapid-fire logic
    if (mode === "speed-run") {
      if (isMatch) {
        const gained = 100 + speedSolvedCount * 15;
        setScore((prev) => prev + gained);
        setSpeedSolvedCount((prev) => prev + 1);
        const updatedStats = recordGameWin(gained);
        setStreak(updatedStats.currentStreak);
        setGuesses([]);
        setHintLevel(0);
        setTargetEntity(pickRandomEntity(targetEntity.id));
        return;
      }
    }

    const guessCoord = resolved ? resolved.center : targetEntity.center;
    const distanceRes = calculateHaversineDistance(guessCoord, targetEntity.center);
    const bearingRes = calculateBearing(guessCoord, targetEntity.center);
    const proximity = isMatch ? 100 : calculateProximityPercentage(distanceRes.km);
    const sameCont = resolved ? resolved.continent === targetEntity.continent : false;

    const newFeedback: GuessFeedback = {
      guessId: resolved?.id || `custom-${Date.now()}`,
      guessName: resolved?.name || guessText,
      isCorrect: isMatch,
      distanceKm: isMatch ? 0 : distanceRes.km,
      distanceMiles: isMatch ? 0 : distanceRes.miles,
      bearingDeg: bearingRes.degrees,
      directionText: bearingRes.cardinal,
      directionArrow: bearingRes.arrow,
      sameContinent: sameCont,
      proximityPercentage: proximity,
      attemptNumber: guesses.length + 1,
    };

    const updatedGuesses = [newFeedback, ...guesses];
    setGuesses(updatedGuesses);

    if (isMatch) {
      const { totalPoints } = calculateGuessScore(
        updatedGuesses.length,
        timeSpentSeconds,
        streak,
        targetEntity.difficulty
      );
      setScore((prev) => prev + totalPoints);
      setIsWon(true);
      setIsRoundOver(true);
      setCorrectEntityId(targetEntity.id);
      const updatedStats = recordGameWin(totalPoints);
      setStreak(updatedStats.currentStreak);
    } else if (mode !== "speed-run" && updatedGuesses.length >= 6) {
      setIsWon(false);
      setIsRoundOver(true);
      setCorrectEntityId(targetEntity.id);
      const updatedStats = recordGameLoss();
      setStreak(updatedStats.currentStreak);
    }
  };

  const handleSpeedSkip = () => {
    if (mode !== "speed-run" || speedIsOver || !targetEntity) return;
    setScore((prev) => Math.max(0, prev - 15));
    setGuesses([]);
    setHintLevel(0);
    setTargetEntity(pickRandomEntity(targetEntity.id));
  };

  const handleMapEntityClick = (entity: GeographicEntity, coordinates: [number, number]) => {
    if (mode !== "find-map" || isRoundOver || !targetEntity) return;

    setFindClickPoint(coordinates);
    const distanceRes = calculateHaversineDistance(coordinates, targetEntity.center);
    const bearingRes = calculateBearing(coordinates, targetEntity.center);
    const isMatch = entity.id.toLowerCase() === targetEntity.id.toLowerCase();
    const proximity = isMatch ? 100 : calculateProximityPercentage(distanceRes.km);

    const newFeedback: GuessFeedback = {
      guessId: entity.id,
      guessName: entity.name,
      isCorrect: isMatch,
      distanceKm: isMatch ? 0 : distanceRes.km,
      distanceMiles: isMatch ? 0 : distanceRes.miles,
      bearingDeg: bearingRes.degrees,
      directionText: bearingRes.cardinal,
      directionArrow: bearingRes.arrow,
      sameContinent: entity.continent === targetEntity.continent,
      proximityPercentage: proximity,
      attemptNumber: guesses.length + 1,
    };

    const updatedGuesses = [newFeedback, ...guesses];
    setGuesses(updatedGuesses);

    if (isMatch || distanceRes.km <= 150) {
      const { totalPoints } = calculateDistanceScore(
        distanceRes.km,
        timeSpentSeconds,
        streak,
        targetEntity.difficulty
      );
      setScore((prev) => prev + totalPoints);
      setIsWon(true);
      setIsRoundOver(true);
      setCorrectEntityId(targetEntity.id);
      const updatedStats = recordGameWin(totalPoints);
      setStreak(updatedStats.currentStreak);
    } else if (updatedGuesses.length >= 5) {
      setIsWon(false);
      setIsRoundOver(true);
      setCorrectEntityId(targetEntity.id);
      const updatedStats = recordGameLoss();
      setStreak(updatedStats.currentStreak);
    }
  };

  const handleNameAllEntityNamed = (entityId: string) => {
    if (!namedEntityIds.includes(entityId)) {
      setNamedEntityIds((prev) => [...prev, entityId]);
    }
    if (hintedEntityId === entityId) {
      setHintedEntityId(null);
    }
  };

  const handleNameAllGiveUp = () => {
    setIsNameAllGivenUp(true);
    setHintedEntityId(null);
    setMissedEntityIds(
      activeEntities.filter((e) => !namedEntityIds.includes(e.id)).map((e) => e.id)
    );
  };

  const handleNameAllReset = () => {
    setNamedEntityIds([]);
    setMissedEntityIds([]);
    setIsNameAllGivenUp(false);
    setHintedEntityId(null);
  };

  const handleRevealHint = () => {
    if (hintLevel >= 3 || isRoundOver || !targetEntity) return;
    const nextLevel = hintLevel + 1;
    const penalties = [0, 25, 40, 60];
    setHintLevel(nextLevel);
    setScore((prev) => Math.max(0, prev - penalties[nextLevel]));
  };

  const maskNameHint = (name: string) => {
    if (name.length <= 2) return `${name[0]} _`;
    return name
      .split(" ")
      .map((word) => {
        if (word.length <= 2) return word[0] + "_".repeat(word.length - 1);
        return word[0] + " " + "_ ".repeat(word.length - 2) + word[word.length - 1];
      })
      .join("   ");
  };

  const visibleDatasets: DatasetId[] = allowedDatasets || [
    "world-countries",
    "us-states",
    "india-states",
  ];
  const showDatasetSwitcher = visibleDatasets.length > 1;

  const ALL_MODES: Array<{
    id: GameMode;
    icon: React.ReactNode;
    getLabel: (noun: string) => string;
  }> = [
    {
      id: "guess-map",
      icon: <Globe className="h-3.5 w-3.5" />,
      getLabel: (n) => `Guess ${n.charAt(0).toUpperCase() + n.slice(1)}`,
    },
    {
      id: "find-map",
      icon: <Map className="h-3.5 w-3.5" />,
      getLabel: (n) => `Find ${n.charAt(0).toUpperCase() + n.slice(1)}`,
    },
    {
      id: "name-all",
      icon: <Edit3 className="h-3.5 w-3.5" />,
      getLabel: () => "Name All",
    },
    {
      id: "shape-quiz",
      icon: <Sparkles className="h-3.5 w-3.5" />,
      getLabel: () => "Silhouette",
    },
    {
      id: "speed-run",
      icon: <Zap className="h-3.5 w-3.5" />,
      getLabel: () => "Speed 60s",
    },
    {
      id: "daily",
      icon: <CalendarDays className="h-3.5 w-3.5" />,
      getLabel: () => "Daily",
    },
  ];

  const visibleModes = allowedModes
    ? ALL_MODES.filter((m) => allowedModes.includes(m.id))
    : ALL_MODES.filter((m) => m.id !== "speed-run" && m.id !== "daily");

  const datasetIcons: Record<DatasetId, React.ReactNode> = {
    "world-countries": <Globe className="h-3.5 w-3.5" />,
    "us-states": <Map className="h-3.5 w-3.5" />,
    "india-states": <MapPin className="h-3.5 w-3.5" />,
  };
  const datasetLabels: Record<DatasetId, string> = {
    "world-countries": "World Atlas",
    "us-states": "US States (50)",
    "india-states": "India States (36)",
  };

  return (
    <div className="mx-auto flex w-full max-w-[1340px] flex-col gap-5">
      {/* 1. Unified Atlas Workbench Command Strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-sm sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Dataset Switcher + Segmented Modes */}
          <div className="flex flex-wrap items-center gap-2">
            {showDatasetSwitcher && (
              <div className="flex items-center gap-1 rounded-xl border border-border bg-muted/40 p-1">
                {visibleDatasets.map((dsId) => (
                  <button
                    key={dsId}
                    type="button"
                    onClick={() => setDatasetId(dsId)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      datasetId === dsId
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {datasetIcons[dsId]}
                    <span>{datasetLabels[dsId]}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/30 p-1">
              {visibleModes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    mode === m.id
                      ? "bg-accent text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {m.icon}
                  <span>{m.getLabel(dataset.entityNoun)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Telemetry Pills */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => setDistanceUnit((u) => (u === "km" ? "miles" : "km"))}
              title="Toggle distance unit"
              className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              {distanceUnit === "km" ? "km" : "mi"}
            </button>
            <div className="flex items-center gap-1.5 rounded-lg border border-accent/35 bg-accent/10 px-2.5 py-1.5 text-xs font-bold text-accent">
              <Flame className="h-3.5 w-3.5 fill-accent" />
              <span>{streak}</span>
            </div>
            {mode !== "name-all" && (
              <div className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1.5 text-xs font-bold text-primary">
                <Trophy className="h-3.5 w-3.5" />
                <span>{score} pts</span>
              </div>
            )}
          </div>
        </div>

        {/* Continent Filter Strip */}
        {showContinentFilter && datasetId === "world-countries" && (
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-border/70 pt-2.5">
            <span className="mr-1 shrink-0 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Region
            </span>
            {ALL_CONTINENTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setContinent(c)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                  continent === c
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {c === "all" ? "All Continents" : c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. Expansive Workbench: Map Stage (Left 7/12) + Command Drawer (Right 5/12) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Map Stage */}
        <div className="relative lg:col-span-7 xl:col-span-8">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-2 shadow-xl">
            {/* Floating Objective HUD */}
            {!correctEntityId && (
              <div className="pointer-events-none absolute left-5 top-5 z-20 flex items-center gap-2.5 rounded-full border border-border/90 bg-surface/95 px-4 py-2 text-xs font-semibold text-foreground shadow-lg backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <Compass className="h-3.5 w-3.5 text-accent" />
                <span>
                  {mode === "name-all"
                    ? `Atlas Fill • ${namedEntityIds.length} / ${activeEntities.length} ${dataset.entityNounPlural}`
                    : mode === "find-map" && targetEntity
                    ? `Locate: ${targetEntity.name}`
                    : mode === "shape-quiz"
                    ? "Silhouette Inspection"
                    : mode === "speed-run"
                    ? `Speed Run • ${speedTimeLeft}s • ${speedSolvedCount} solved`
                    : mode === "daily"
                    ? `Daily Challenge #${dailyPuzzleNumber}`
                    : `Identify highlighted ${dataset.entityNoun}`}
                </span>
              </div>
            )}

            {mode === "shape-quiz" && targetEntity ? (
              <SilhouetteViewer
                entity={targetEntity}
                showHint={hintLevel > 0 || isRoundOver}
                className="h-[460px] sm:h-[520px] lg:h-[580px]"
              />
            ) : (
              <InteractiveGeoMap
                entities={activeEntities}
                datasetId={datasetId}
                activeContinent={continent}
                targetEntity={mode !== "find-map" || isRoundOver ? targetEntity : null}
                guessedEntityIds={guesses.map((g) => g.guessId)}
                filledEntityIds={namedEntityIds}
                missedEntityIds={missedEntityIds}
                correctEntityId={correctEntityId}
                highlightedEntityId={hintedEntityId}
                onEntityClick={handleMapEntityClick}
                selectedClickPoint={findClickPoint}
                interactive={true}
                className="h-[460px] sm:h-[520px] lg:h-[580px]"
              />
            )}
          </div>
        </div>

        {/* Right Command & Telemetry Drawer */}
        <div className="flex flex-col gap-4 lg:col-span-5 xl:col-span-4">
          {mode === "name-all" ? (
            <NameAllGamePanel
              entities={activeEntities}
              datasetId={datasetId}
              entityNoun={dataset.entityNoun}
              entityNounPlural={dataset.entityNounPlural}
              namedEntityIds={namedEntityIds}
              missedEntityIds={missedEntityIds}
              isGivenUp={isNameAllGivenUp}
              onEntityNamed={handleNameAllEntityNamed}
              onHintEntity={setHintedEntityId}
              onGiveUp={handleNameAllGiveUp}
              onReset={handleNameAllReset}
            />
          ) : mode === "speed-run" && speedIsOver ? (
            <div className="rounded-3xl border border-border bg-card p-6 shadow-lg space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  <Zap className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-accent">
                    Time&apos;s Up
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-foreground">
                    {speedSolvedCount} Solved
                  </h3>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                You identified <strong>{speedSolvedCount}</strong> {dataset.entityNounPlural} in 60 seconds for a total score of <strong>{score} pts</strong>.
              </p>
              <button
                type="button"
                onClick={() => startNewRound(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground hover:bg-primary-hover transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play 60s Speed Run Again</span>
              </button>
            </div>
          ) : isRoundOver && targetEntity ? (
            <RoundResultCard
              isWon={isWon}
              targetEntity={targetEntity}
              mode={mode}
              score={score}
              guesses={guesses}
              timeSpentSeconds={timeSpentSeconds}
              streak={streak}
              onPlayAgain={() => startNewRound(true)}
            />
          ) : (
            <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 shadow-lg sm:p-6">
              {/* Top Prompt & Timer */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-accent">
                    {mode === "find-map"
                      ? "Pinpoint Target"
                      : mode === "shape-quiz"
                      ? "Silhouette"
                      : mode === "speed-run"
                      ? "60s Rapid Fire"
                      : mode === "daily"
                      ? `Daily #${dailyPuzzleNumber}`
                      : "Atlas Challenge"}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-bold leading-tight text-foreground">
                    {mode === "find-map" && targetEntity
                      ? `Locate ${targetEntity.name}`
                      : mode === "shape-quiz"
                      ? `Which ${dataset.entityNoun} is this?`
                      : `Which ${dataset.entityNoun} is highlighted?`}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 px-3 py-1.5 text-xs font-bold text-foreground shrink-0">
                  <Timer className="h-3.5 w-3.5 text-primary" />
                  <span>{mode === "speed-run" ? `${speedTimeLeft}s` : `${timeSpentSeconds}s`}</span>
                </div>
              </div>

              {/* Visual Attempt Pips */}
              {mode !== "speed-run" && (
                <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    Attempts Remaining
                  </span>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: mode === "find-map" ? 5 : 6 }).map((_, idx) => {
                      const used = idx < guesses.length;
                      return (
                        <span
                          key={idx}
                          className={`h-2.5 w-5 rounded-full transition-all ${
                            used ? "bg-danger/70" : "bg-primary/25 border border-primary/40"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="text-xs leading-relaxed text-muted-foreground">
                {mode === "find-map"
                  ? "Click directly on the map to pinpoint its location."
                  : "Type your answer below. Each guess reveals distance and directional bearing."}
              </p>

              {mode !== "find-map" && (
                <GuessInputBar
                  entities={activeEntities}
                  onGuessSubmit={handleGuessSubmit}
                  disabled={isRoundOver}
                  placeholder={`Type ${dataset.entityNoun} name...`}
                />
              )}

              {/* Prominent Full-Width "Use Hint" Button */}
              {((mode !== "find-map" && hintLevel < 3) || (mode === "find-map" && hintLevel < 2)) && (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="group flex w-full items-center justify-between rounded-2xl border-2 border-accent/40 bg-accent/10 px-4 py-3 text-left transition-all hover:border-accent hover:bg-accent/20 active:scale-[0.99]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-primary-foreground shadow-sm">
                      <Lightbulb className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-foreground">
                        {hintLevel === 0 ? "Use Hint" : "Use Another Hint"}
                      </div>
                      <div className="text-[11px] font-medium text-muted-foreground">
                        {hintLevel === 0
                          ? "Reveals continent, subregion & borders"
                          : hintLevel === 1
                          ? "Reveals capital city & land area"
                          : "Reveals letter pattern & length"}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-bold text-accent border border-accent/30">
                      {(mode === "find-map" ? 2 : 3) - hintLevel} left
                    </span>
                    <span className="mt-0.5 text-[10px] font-semibold text-muted-foreground">
                      {hintLevel === 0 ? "-25 pts" : hintLevel === 1 ? "-40 pts" : "-60 pts"}
                    </span>
                  </div>
                </button>
              )}

              {mode === "speed-run" && (
                <button
                  type="button"
                  onClick={handleSpeedSkip}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface py-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                  <span>Skip Target (-15 pts)</span>
                </button>
              )}

              {/* Structured Hint Reveal Cards */}
              {hintLevel > 0 && targetEntity && (
                <div className="space-y-2 rounded-2xl border border-accent/30 bg-muted/30 p-3.5 text-xs">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-accent">
                    <span>Unlocked Hints</span>
                    <span>{hintLevel} / {mode === "find-map" ? 2 : 3}</span>
                  </div>
                  <div className="rounded-xl border border-border bg-surface px-3 py-2">
                    <span className="font-semibold text-accent">1. Region:</span>{" "}
                    <strong className="text-foreground">{targetEntity.continent}</strong>
                    {targetEntity.subregion ? ` • ${targetEntity.subregion}` : ""}
                    {targetEntity.neighbors ? ` • ${targetEntity.neighbors.length} borders` : ""}
                  </div>
                  {hintLevel >= 2 && (
                    <div className="rounded-xl border border-border bg-surface px-3 py-2">
                      <span className="font-semibold text-accent">2. Capital & Scale:</span>{" "}
                      <strong className="text-foreground">{targetEntity.capital}</strong>
                      {targetEntity.areaSqKm ? ` • ${targetEntity.areaSqKm.toLocaleString()} km²` : ""}
                    </div>
                  )}
                  {hintLevel >= 3 && (
                    <div className="rounded-xl border border-border bg-surface px-3 py-2 font-mono font-bold tracking-wider text-primary">
                      <span className="font-sans font-semibold text-accent">3. Pattern:</span>{" "}
                      {maskNameHint(targetEntity.name)} ({targetEntity.name.length})
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Guess Telemetry Feed */}
          {mode !== "name-all" && guesses.length > 0 && (
            <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Guess Telemetry
                </h4>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-foreground">
                  {guesses.length} / {mode === "find-map" ? 5 : 6}
                </span>
              </div>
              <div className="flex max-h-[300px] flex-col gap-2 overflow-y-auto pr-1">
                {guesses.map((feedback, idx) => (
                  <FeedbackCard
                    key={`${feedback.guessId}-${idx}`}
                    feedback={feedback}
                    distanceUnit={distanceUnit}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Telemetry Strip */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 font-medium text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>100% Client-Side • Zero API Cost • Static Export Ready</span>
        </div>
        <button
          type="button"
          onClick={() => startNewRound(true)}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1 font-semibold text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>New Round</span>
        </button>
      </div>
    </div>
  );
}
