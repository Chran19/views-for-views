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
import { calculateHaversineDistance, calculateBearing, calculateProximityPercentage } from "../engine/geoMath";
import { matchAnswer } from "../engine/answerMatcher";
import { calculateGuessScore, calculateDistanceScore } from "../engine/scoringEngine";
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
  CheckCircle2,
  Zap,
  CalendarDays,
} from "lucide-react";

const ALL_CONTINENTS: (Continent | "all")[] = ["all", "Africa", "Asia", "Europe", "North America", "South America", "Oceania"];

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
  // Game Configuration State
  const [datasetId, setDatasetId] = useState<DatasetId>(initialDatasetId);
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [continent, setContinent] = useState<Continent | "all">(initialContinent);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(initialDifficulty);

  // Active Session State for Guess / Find / Shape modes
  const [targetEntity, setTargetEntity] = useState<GeographicEntity | null>(null);
  const [guesses, setGuesses] = useState<GuessFeedback[]>([]);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [isRoundOver, setIsRoundOver] = useState<boolean>(false);
  const [isWon, setIsWon] = useState<boolean>(false);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(0);
  const [hintRevealed, setHintRevealed] = useState<boolean>(false);
  const [findClickPoint, setFindClickPoint] = useState<[number, number] | null>(null);
  const [correctEntityId, setCorrectEntityId] = useState<string | null>(null);

  // Name-All Mode State (Fill the Map)
  const [namedEntityIds, setNamedEntityIds] = useState<string[]>([]);
  const [missedEntityIds, setMissedEntityIds] = useState<string[]>([]);
  const [isNameAllGivenUp, setIsNameAllGivenUp] = useState<boolean>(false);

  const dataset = useMemo(() => getDataset(datasetId), [datasetId]);
  const activeEntities = useMemo(() => {
    return filterEntities(datasetId, {
      continent: continent !== "all" ? continent : undefined,
      difficulty: difficulty !== "all" ? difficulty : undefined,
    });
  }, [datasetId, continent, difficulty]);

  // Load user stats on mount
  useEffect(() => {
    const stats = getUserStats();
    setStreak(stats.currentStreak);
  }, []);

  // Initialize a new round for Guess / Find / Shape modes
  const startNewRound = useCallback(() => {
    if (activeEntities.length === 0) return;

    let selected: GeographicEntity;

    if (forcedTargetSlug) {
      const forced = dataset.entities.find((e) => e.slug === forcedTargetSlug);
      selected = forced || activeEntities[0];
    } else {
      const randomIndex = Math.floor(Math.random() * activeEntities.length);
      selected = activeEntities[randomIndex];
    }

    setTargetEntity(selected);
    setGuesses([]);
    setIsRoundOver(false);
    setIsWon(false);
    setTimeSpentSeconds(0);
    setHintRevealed(false);
    setFindClickPoint(null);
    setCorrectEntityId(null);

    // Reset Name-All state
    setNamedEntityIds([]);
    setMissedEntityIds([]);
    setIsNameAllGivenUp(false);
  }, [activeEntities, dataset, forcedTargetSlug]);

  // Reset or start round on dataset or mode change
  useEffect(() => {
    startNewRound();
  }, [datasetId, mode, continent, difficulty, startNewRound]);

  // Timer Tick Engine for Guess/Find/Shape modes
  useEffect(() => {
    if (isRoundOver || mode === "name-all") return;

    const interval = setInterval(() => {
      setTimeSpentSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRoundOver, mode]);

  // Process typed or selected guess for Guess Region mode
  const handleGuessSubmit = (guessText: string, matchedEntity?: GeographicEntity) => {
    if (isRoundOver || !targetEntity) return;

    let resolved = matchedEntity;
    if (!resolved) {
      resolved =
        activeEntities.find((e) => matchAnswer(guessText, e)) ||
        dataset.entities.find((e) => matchAnswer(guessText, e));
    }

    const isMatch = resolved
      ? resolved.id.toLowerCase() === targetEntity.id.toLowerCase()
      : matchAnswer(guessText, targetEntity);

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

      const newScore = score + totalPoints;
      setScore(newScore);
      setIsWon(true);
      setIsRoundOver(true);
      setCorrectEntityId(targetEntity.id);

      const updatedStats = recordGameWin(totalPoints);
      setStreak(updatedStats.currentStreak);
    } else {
      if (updatedGuesses.length >= 6) {
        setIsWon(false);
        setIsRoundOver(true);
        setCorrectEntityId(targetEntity.id);
        const updatedStats = recordGameLoss();
        setStreak(updatedStats.currentStreak);
      }
    }
  };

  // Handle Map Click in "Find on Map" mode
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

      const newScore = score + totalPoints;
      setScore(newScore);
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

  // Name-All Mode Handler: entity named
  const handleNameAllEntityNamed = (entityId: string) => {
    if (!namedEntityIds.includes(entityId)) {
      setNamedEntityIds((prev) => [...prev, entityId]);
    }
  };

  // Name-All Mode Handler: give up & reveal
  const handleNameAllGiveUp = () => {
    setIsNameAllGivenUp(true);
    const missing = activeEntities
      .filter((e) => !namedEntityIds.includes(e.id))
      .map((e) => e.id);
    setMissedEntityIds(missing);
  };

  // Name-All Mode Handler: reset
  const handleNameAllReset = () => {
    setNamedEntityIds([]);
    setMissedEntityIds([]);
    setIsNameAllGivenUp(false);
  };

  const handleRevealHint = () => {
    if (hintRevealed || isRoundOver || !targetEntity) return;
    setHintRevealed(true);
    setScore((prev) => Math.max(0, prev - 50));
  };

  // Derive which datasets & modes to show
  const visibleDatasets: DatasetId[] = allowedDatasets || ["world-countries", "us-states", "india-states"];
  const showDatasetSwitcher = visibleDatasets.length > 1;

  const ALL_MODES: Array<{ id: GameMode; icon: React.ReactNode; getLabel: (noun: string) => string; activeColor: string }> = [
    { id: "guess-map", icon: <Globe className="h-3.5 w-3.5" />, getLabel: (n) => `Guess the ${n.charAt(0).toUpperCase() + n.slice(1)}`, activeColor: "bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 shadow-sm" },
    { id: "find-map", icon: <Map className="h-3.5 w-3.5" />, getLabel: (n) => `Find the ${n.charAt(0).toUpperCase() + n.slice(1)}`, activeColor: "bg-violet-500/20 text-violet-400 border border-violet-500/40 shadow-sm" },
    { id: "name-all", icon: <Edit3 className="h-3.5 w-3.5" />, getLabel: () => "Name All (Fill Map)", activeColor: "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm" },
    { id: "shape-quiz", icon: <Sparkles className="h-3.5 w-3.5" />, getLabel: () => "Shape Quiz", activeColor: "bg-sky-500/20 text-sky-400 border border-sky-500/40 shadow-sm" },
    { id: "speed-run", icon: <Zap className="h-3.5 w-3.5" />, getLabel: () => "Speed Run 60s", activeColor: "bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm" },
    { id: "daily", icon: <CalendarDays className="h-3.5 w-3.5" />, getLabel: () => "Daily Challenge", activeColor: "bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-sm" },
  ];
  const visibleModes = allowedModes ? ALL_MODES.filter((m) => allowedModes.includes(m.id)) : ALL_MODES.filter((m) => m.id !== "speed-run" && m.id !== "daily");

  const datasetIcons: Record<DatasetId, React.ReactNode> = {
    "world-countries": <Globe className="h-3.5 w-3.5" />,
    "us-states": <Map className="h-3.5 w-3.5" />,
    "india-states": <MapPin className="h-3.5 w-3.5" />,
  };
  const datasetLabels: Record<DatasetId, string> = {
    "world-countries": "World Countries",
    "us-states": `US States (50)`,
    "india-states": `India States (36)`,
  };

  return (
    <div className="mx-auto flex w-full max-w-[1300px] flex-col gap-6">
      {/* 1. Configuration Bar: Datasets, Modes, Continent Filter */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border/80 bg-surface/90 p-4 shadow-xl backdrop-blur-2xl sm:p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          {/* Dataset Switcher Tabs (hidden when only one dataset) */}
          {showDatasetSwitcher && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
                Map:
              </span>
              {visibleDatasets.map((dsId) => (
                <button
                  key={dsId}
                  onClick={() => setDatasetId(dsId)}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    datasetId === dsId
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25 scale-105"
                      : "border border-border bg-muted/30 text-foreground hover:bg-muted"
                  }`}
                >
                  {datasetIcons[dsId]}
                  <span>{datasetLabels[dsId]}</span>
                </button>
              ))}
            </div>
          )}

          {/* User Streak & Score Badge */}
          <div className={`flex items-center gap-3 ${showDatasetSwitcher ? "ml-auto" : ""}`}>
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500">
              <Flame className="h-4 w-4 fill-amber-500" />
              <span>{streak} Streak</span>
            </div>
            {mode !== "name-all" && (
              <div className="flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-400">
                <Trophy className="h-4 w-4" />
                <span>{score} pts</span>
              </div>
            )}
          </div>
        </div>

        {/* Game Mode Switcher Tabs (dynamic labels based on entityNoun) */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-border/60 pb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-1 shrink-0">
            Mode:
          </span>
          {visibleModes.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold shrink-0 transition-all ${
                mode === m.id
                  ? m.activeColor
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {m.icon}
              <span>{m.getLabel(dataset.entityNoun)}</span>
            </button>
          ))}
        </div>

        {/* Continent Filter (only when showContinentFilter is true) */}
        {showContinentFilter && datasetId === "world-countries" && (
          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-border/60 pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mr-1 shrink-0">
              Region:
            </span>
            {ALL_CONTINENTS.map((c) => (
              <button
                key={c}
                onClick={() => setContinent(c)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold shrink-0 transition-all ${
                  continent === c
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {c === "all" ? "All Continents" : c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. Main Two-Column Game Section: Left = Map, Right = Controls & Feedback */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Interactive Map Canvas */}
        <div className="flex flex-col gap-3 lg:col-span-7 xl:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-surface/90 shadow-2xl backdrop-blur-2xl">
            {/* Top Status Header above Map */}
            <div className="flex items-center justify-between border-b border-border/60 bg-muted/30 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-xs font-bold text-foreground">
                  {mode === "name-all"
                    ? `Fill the Map: ${namedEntityIds.length}/${activeEntities.length} Named`
                    : mode === "find-map" && targetEntity
                    ? `Click the map to locate: ${targetEntity.name}`
                    : mode === "shape-quiz"
                    ? `Identify the silhouette outline`
                    : `Identify the highlighted ${dataset.entityNoun}`}
                </span>
              </div>

              {isRoundOver && targetEntity && mode !== "name-all" && (
                <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-bold text-emerald-400">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{targetEntity.name}</span>
                </div>
              )}
            </div>

            {/* Map Canvas */}
            <div className="p-3 sm:p-4">
              {mode === "shape-quiz" && targetEntity ? (
                <SilhouetteViewer entity={targetEntity} showHint={hintRevealed || isRoundOver} />
              ) : (
                <InteractiveGeoMap
                  entities={activeEntities}
                  datasetId={datasetId}
                  targetEntity={mode !== "find-map" || isRoundOver ? targetEntity : null}
                  guessedEntityIds={guesses.map((g) => g.guessId)}
                  filledEntityIds={namedEntityIds}
                  missedEntityIds={missedEntityIds}
                  correctEntityId={correctEntityId}
                  onEntityClick={handleMapEntityClick}
                  selectedClickPoint={findClickPoint}
                  interactive={true}
                  className="h-[420px] sm:h-[480px] lg:h-[540px]"
                />
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Game Controls, Input, Checklist & Results */}
        <div className="flex flex-col gap-5 lg:col-span-5 xl:col-span-5">
          {mode === "name-all" ? (
            /* Name-All (Fill the Map) Game Panel */
            <NameAllGamePanel
              entities={activeEntities}
              datasetId={datasetId}
              entityNoun={dataset.entityNoun}
              entityNounPlural={dataset.entityNounPlural}
              namedEntityIds={namedEntityIds}
              missedEntityIds={missedEntityIds}
              isGivenUp={isNameAllGivenUp}
              onEntityNamed={handleNameAllEntityNamed}
              onGiveUp={handleNameAllGiveUp}
              onReset={handleNameAllReset}
            />
          ) : isRoundOver && targetEntity ? (
            /* Round Concluded Result Card (In-line, no blocking blur) */
            <RoundResultCard
              isWon={isWon}
              targetEntity={targetEntity}
              mode={mode}
              score={score}
              guesses={guesses}
              timeSpentSeconds={timeSpentSeconds}
              streak={streak}
              onPlayAgain={startNewRound}
            />
          ) : (
            /* Active Guessing / Finding Input Card */
            <div className="flex flex-col gap-4 rounded-3xl border border-border/80 bg-surface/90 p-5 shadow-xl backdrop-blur-2xl sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                    {mode === "find-map"
                      ? "Target Search"
                      : mode === "shape-quiz"
                      ? "Shape Quiz"
                      : "Map Guessing"}
                  </span>
                  <h3 className="text-xl font-black text-foreground sm:text-2xl">
                    {mode === "find-map" && targetEntity
                      ? `Locate ${targetEntity.name}`
                      : mode === "shape-quiz"
                      ? `Which ${dataset.entityNoun} is this?`
                      : `Which ${dataset.entityNoun} is highlighted?`}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl border border-border bg-muted/40 px-3 py-1.5 text-xs font-bold text-foreground">
                  <Timer className="h-3.5 w-3.5 text-sky-400" />
                  <span>{timeSpentSeconds}s</span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                {mode === "find-map"
                  ? "Click anywhere on the map to pinpoint its location."
                  : "Enter your guess below. Distance and bearing clues will guide you."}
              </p>

              {/* Hint Card if unlocked */}
              {hintRevealed && targetEntity && (
                <div className="flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold text-amber-300 animate-in fade-in zoom-in-95 duration-200">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>
                     Capital: <strong>{targetEntity.capital}</strong> • Starts with: <strong>{targetEntity.name[0]}</strong>
                  </span>
                </div>
              )}

              {/* Autocomplete Input Bar for Guess & Shape modes */}
              {mode !== "find-map" && (
                <div className="flex flex-col gap-2">
                  <GuessInputBar
                    entities={activeEntities}
                    onGuessSubmit={handleGuessSubmit}
                    disabled={isRoundOver}
                    placeholder={`Type ${dataset.entityNoun} name... (e.g. ${dataset.entities[0]?.name || "France"})`}
                  />
                  {!hintRevealed && (
                    <button
                      onClick={handleRevealHint}
                      className="self-start text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                    >
                      <span> Need a hint? (-50 pts)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Guess History for Guess & Find Modes */}
          {mode !== "name-all" && guesses.length > 0 && (
            <div className="flex flex-col gap-2.5 rounded-3xl border border-border/80 bg-surface/80 p-5 shadow-xl backdrop-blur-2xl">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Guess History
                </h4>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-foreground">
                  {guesses.length} / 6
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {guesses.map((feedback, idx) => (
                  <FeedbackCard key={`${feedback.guessId}-${idx}`} feedback={feedback} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Info Bar */}
      <div className="flex items-center justify-between rounded-2xl border border-border/80 bg-surface/60 px-5 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>100% Client-Side • Instant Load • No Account Required</span>
        </div>
        <button
          onClick={startNewRound}
          className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-bold text-foreground transition-all hover:bg-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>New Round</span>
        </button>
      </div>
    </div>
  );
}
