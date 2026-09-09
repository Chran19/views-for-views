"use client";

import { useReducer, useEffect, useCallback, useMemo, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { useTheme } from "@/components/ThemeProvider";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { RotateCcw, Undo2, ArrowLeftRight, Trash2, HelpCircle, X } from "lucide-react";

type Tile = {
  id: string;
  value: number;
  row: number;
  col: number;
  isNew?: boolean;
  isMerged?: boolean;
};

type Powerups = {
  undo: number;
  swap: number;
  delete: number;
};

type GameMode = "standard" | "classic" | "plus";
type Direction = "up" | "down" | "left" | "right";

type Snapshot = {
  tiles: Tile[];
  score: number;
};

type GameState = {
  mode: GameMode;
  tiles: Tile[];
  score: number;
  lastScoreDelta: number;
  deltaKey: number;
  bestScores: Record<GameMode, number>;
  gameOver: boolean;
  won: boolean;
  hasContinued: boolean;
  powerups: Powerups;
  unlocked128: boolean;
  unlocked256: boolean;
  unlocked512: boolean;
  history: Snapshot[];
};

const STORAGE_BEST_KEY = "kaizer_2048_bests_v3";
const STORAGE_STATE_KEY = "kaizer_2048_state_v4";
const STORAGE_TUTORIAL_KEY = "kaizer_2048_tutorial_v3";

const uid = () => Math.random().toString(36).substring(2, 10);

function getEmptyCells(tiles: Tile[]) {
  const occupied = new Set(tiles.map((t) => `${t.row},${t.col}`));
  const cells: { row: number; col: number }[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!occupied.has(`${r},${c}`)) cells.push({ row: r, col: c });
    }
  }
  return cells;
}

function spawnTile(currentTiles: Tile[]): Tile[] {
  const empty = getEmptyCells(currentTiles);
  if (empty.length === 0) return currentTiles;
  const cell = empty[Math.floor(Math.random() * empty.length)];
  return [
    ...currentTiles,
    {
      id: uid(),
      value: Math.random() < 0.9 ? 2 : 4,
      row: cell.row,
      col: cell.col,
      isNew: true,
    },
  ];
}

function hasValidMoves(tiles: Tile[]): boolean {
  if (getEmptyCells(tiles).length > 0) return true;
  const grid: number[][] = Array.from({ length: 4 }, () => Array(4).fill(0));
  for (const t of tiles) grid[t.row][t.col] = t.value;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const v = grid[r][c];
      if ((r < 3 && grid[r + 1][c] === v) || (c < 3 && grid[r][c + 1] === v)) {
        return true;
      }
    }
  }
  return false;
}

function moveBoard(prevTiles: Tile[], direction: Direction) {
  const grid: (Tile | null)[][] = Array.from({ length: 4 }, () => Array(4).fill(null));
  for (const t of prevTiles) {
    grid[t.row][t.col] = { ...t, isNew: false, isMerged: false };
  }

  let moved = false;
  let scoreDelta = 0;
  let highestMerged = 0;
  const mergedIds = new Set<string>();

  const slide = (r: number, c: number, dr: number, dc: number) => {
    let currR = r;
    let currC = c;
    const tile = grid[r][c];
    if (!tile) return;

    let nextR = currR + dr;
    let nextC = currC + dc;

    while (nextR >= 0 && nextR < 4 && nextC >= 0 && nextC < 4) {
      const target = grid[nextR][nextC];
      if (!target) {
        grid[nextR][nextC] = grid[currR][currC];
        grid[currR][currC] = null;
        currR = nextR;
        currC = nextC;
        moved = true;
      } else if (
        target.value === tile.value &&
        !mergedIds.has(target.id) &&
        !mergedIds.has(tile.id)
      ) {
        grid[currR][currC] = null;
        const newVal = tile.value * 2;
        const mergedTile: Tile = {
          id: uid(),
          value: newVal,
          row: nextR,
          col: nextC,
          isMerged: true,
        };
        grid[nextR][nextC] = mergedTile;
        mergedIds.add(mergedTile.id);
        scoreDelta += newVal;
        if (newVal > highestMerged) highestMerged = newVal;
        moved = true;
        break;
      } else {
        break;
      }
      nextR = currR + dr;
      nextC = currC + dc;
    }
  };

  if (direction === "left") {
    for (let c = 1; c < 4; c++) for (let r = 0; r < 4; r++) slide(r, c, 0, -1);
  } else if (direction === "right") {
    for (let c = 2; c >= 0; c--) for (let r = 0; r < 4; r++) slide(r, c, 0, 1);
  } else if (direction === "up") {
    for (let r = 1; r < 4; r++) for (let c = 0; c < 4; c++) slide(r, c, -1, 0);
  } else {
    for (let r = 2; r >= 0; r--) for (let c = 0; c < 4; c++) slide(r, c, 1, 0);
  }

  const nextTiles: Tile[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c]) nextTiles.push({ ...grid[r][c]!, row: r, col: c });
    }
  }

  return { nextTiles, moved, scoreDelta, highestMerged };
}

function createInitialState(mode: GameMode, bestScores: Record<GameMode, number>): GameState {
  let tiles = spawnTile([]);
  tiles = spawnTile(tiles);
  return {
    mode,
    tiles,
    score: 0,
    lastScoreDelta: 0,
    deltaKey: 0,
    bestScores,
    gameOver: false,
    won: false,
    hasContinued: false,
    powerups: { undo: 2, swap: 1, delete: 0 },
    unlocked128: false,
    unlocked256: false,
    unlocked512: false,
    history: [],
  };
}

type Action =
  | { type: "HYDRATE"; state: Partial<GameState> }
  | { type: "RESET"; mode?: GameMode }
  | { type: "MOVE"; direction: Direction }
  | { type: "UNDO" }
  | { type: "SWAP"; firstId: string; secondId: string }
  | { type: "DELETE_VALUE"; value: number }
  | { type: "CONTINUE" };

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "HYDRATE":
      return { ...state, ...action.state };

    case "RESET": {
      const nextMode = action.mode ?? state.mode;
      return createInitialState(nextMode, state.bestScores);
    }

    case "CONTINUE":
      return { ...state, hasContinued: true };

    case "MOVE": {
      if (state.gameOver || (state.won && !state.hasContinued)) return state;
      const { nextTiles, moved, scoreDelta, highestMerged } = moveBoard(
        state.tiles,
        action.direction
      );
      if (!moved) return state;

      const updatedTiles = spawnTile(nextTiles);
      const nextScore = state.score + scoreDelta;
      const nextBests =
        nextScore > state.bestScores[state.mode]
          ? { ...state.bestScores, [state.mode]: nextScore }
          : state.bestScores;

      let nextPowerups = { ...state.powerups };
      let u128 = state.unlocked128;
      let u256 = state.unlocked256;
      let u512 = state.unlocked512;

      if (state.mode !== "classic") {
        if (highestMerged >= 128 && !u128) {
          u128 = true;
          nextPowerups.undo = Math.min(nextPowerups.undo + 1, 2);
        }
        if (highestMerged >= 256 && !u256) {
          u256 = true;
          nextPowerups.swap = Math.min(nextPowerups.swap + 1, 2);
        }
        if (highestMerged >= 512 && !u512) {
          u512 = true;
          nextPowerups.delete = Math.min(nextPowerups.delete + 1, 2);
        }
      }

      const newlyWon = !state.won && updatedTiles.some((t) => t.value === 2048);
      const canPlay = hasValidMoves(updatedTiles);
      const hasAnyPowerup =
        state.mode !== "classic" &&
        (nextPowerups.undo > 0 || nextPowerups.swap > 0 || nextPowerups.delete > 0);

      const nextHistory =
        state.mode !== "classic"
          ? [...state.history.slice(-19), { tiles: state.tiles, score: state.score }]
          : [];

      return {
        ...state,
        tiles: updatedTiles,
        score: nextScore,
        lastScoreDelta: scoreDelta,
        deltaKey: scoreDelta > 0 ? state.deltaKey + 1 : state.deltaKey,
        bestScores: nextBests,
        won: state.won || newlyWon,
        gameOver: !canPlay && !hasAnyPowerup,
        powerups: nextPowerups,
        unlocked128: u128,
        unlocked256: u256,
        unlocked512: u512,
        history: nextHistory,
      };
    }

    case "UNDO": {
      if (state.mode === "classic" || state.powerups.undo <= 0 || state.history.length === 0) {
        return state;
      }
      const prev = state.history[state.history.length - 1];
      return {
        ...state,
        tiles: prev.tiles,
        score: prev.score,
        lastScoreDelta: 0,
        powerups: { ...state.powerups, undo: state.powerups.undo - 1 },
        history: state.history.slice(0, -1),
        gameOver: false,
      };
    }

    case "SWAP": {
      if (state.mode === "classic" || state.powerups.swap <= 0) return state;
      const t1 = state.tiles.find((t) => t.id === action.firstId);
      const t2 = state.tiles.find((t) => t.id === action.secondId);
      if (!t1 || !t2) return state;

      const swapped = state.tiles.map((t) => {
        if (t.id === t1.id) return { ...t, row: t2.row, col: t2.col, isNew: false, isMerged: false };
        if (t.id === t2.id) return { ...t, row: t1.row, col: t1.col, isNew: false, isMerged: false };
        return t;
      });

      return {
        ...state,
        tiles: swapped,
        powerups: { ...state.powerups, swap: state.powerups.swap - 1 },
        history: [...state.history.slice(-19), { tiles: state.tiles, score: state.score }],
        gameOver: false,
      };
    }

    case "DELETE_VALUE": {
      if (state.mode === "classic" || state.powerups.delete <= 0) return state;
      const filtered = state.tiles.filter((t) => t.value !== action.value);
      return {
        ...state,
        tiles: filtered,
        powerups: { ...state.powerups, delete: state.powerups.delete - 1 },
        history: [...state.history.slice(-19), { tiles: state.tiles, score: state.score }],
        gameOver: false,
      };
    }

    default:
      return state;
  }
}

// Old Money Heritage Tile Palettes
const HERITAGE_LIGHT_TILES: Record<number, { bg: string; text: string }> = {
  2: { bg: "#f6f1e6", text: "#3b352e" },
  4: { bg: "#ebe1cd", text: "#3b352e" },
  8: { bg: "#d9b97c", text: "#1b1917" },
  16: { bg: "#c59b52", text: "#fffdf8" },
  32: { bg: "#a46a3e", text: "#fffdf8" },
  64: { bg: "#8b2635", text: "#fffdf8" },
  128: { bg: "#2e5e4e", text: "#fffdf8" },
  256: { bg: "#1b4d3e", text: "#fffdf8" },
  512: { bg: "#23395d", text: "#fffdf8" },
  1024: { bg: "#5b3256", text: "#fffdf8" },
  2048: { bg: "#9a7b3e", text: "#fffdf8" },
};

const HERITAGE_DARK_TILES: Record<number, { bg: string; text: string }> = {
  2: { bg: "#262c27", text: "#ede8df" },
  4: { bg: "#323a33", text: "#ede8df" },
  8: { bg: "#6c5633", text: "#faf7f0" },
  16: { bg: "#8f6f36", text: "#faf7f0" },
  32: { bg: "#8b3a3a", text: "#faf7f0" },
  64: { bg: "#751e2b", text: "#faf7f0" },
  128: { bg: "#245746", text: "#faf7f0" },
  256: { bg: "#1b4d3e", text: "#faf7f0" },
  512: { bg: "#28446b", text: "#faf7f0" },
  1024: { bg: "#5c335e", text: "#faf7f0" },
  2048: { bg: "#c5a059", text: "#0f1210" },
};

const PLUS_TILES: Record<number, { bg: string; text: string }> = {
  2: { bg: "#27302c", text: "#ede8df" },
  4: { bg: "#1f2e29", text: "#ede8df" },
  8: { bg: "#1b4d3e", text: "#faf7f0" },
  16: { bg: "#2f6b56", text: "#faf7f0" },
  32: { bg: "#8b2635", text: "#faf7f0" },
  64: { bg: "#a43846", text: "#faf7f0" },
  128: { bg: "#9a7b3e", text: "#faf7f0" },
  256: { bg: "#b58e45", text: "#0f1210" },
  512: { bg: "#2c4a6e", text: "#faf7f0" },
  1024: { bg: "#4b3869", text: "#faf7f0" },
  2048: { bg: "#c5a059", text: "#0f1210" },
};

export default function Game2048Page() {
  const { theme } = useTheme();
  const [state, dispatch] = useReducer(
    gameReducer,
    { standard: 0, classic: 0, plus: 0 },
    (bests) => createInitialState("standard", bests)
  );

  const [isSwapping, setIsSwapping] = useState(false);
  const [swapFirstId, setSwapFirstId] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate best scores, active board, and tutorial flag
  useEffect(() => {
    let bests: Record<GameMode, number> = { standard: 0, classic: 0, plus: 0 };
    try {
      const savedBest = localStorage.getItem(STORAGE_BEST_KEY);
      if (savedBest) bests = JSON.parse(savedBest);
    } catch {}

    try {
      const savedState = localStorage.getItem(STORAGE_STATE_KEY);
      if (savedState) {
        const parsed = JSON.parse(savedState);
        if (parsed && Array.isArray(parsed.tiles) && parsed.tiles.length > 0) {
          dispatch({
            type: "HYDRATE",
            state: {
              ...parsed,
              bestScores: bests,
              lastScoreDelta: 0,
              history: [],
            },
          });
          setHydrated(true);
        } else {
          dispatch({ type: "HYDRATE", state: { bestScores: bests } });
          setHydrated(true);
        }
      } else {
        dispatch({ type: "HYDRATE", state: { bestScores: bests } });
        setHydrated(true);
      }
    } catch {
      dispatch({ type: "HYDRATE", state: { bestScores: bests } });
      setHydrated(true);
    }

    if (!localStorage.getItem(STORAGE_TUTORIAL_KEY)) {
      setShowTutorial(true);
    }
  }, []);

  // Persist board + best scores
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_BEST_KEY, JSON.stringify(state.bestScores));
      localStorage.setItem(
        STORAGE_STATE_KEY,
        JSON.stringify({
          mode: state.mode,
          tiles: state.tiles,
          score: state.score,
          gameOver: state.gameOver,
          won: state.won,
          hasContinued: state.hasContinued,
          powerups: state.powerups,
          unlocked128: state.unlocked128,
          unlocked256: state.unlocked256,
          unlocked512: state.unlocked512,
        })
      );
    } catch {}
  }, [hydrated, state]);

  // Confetti on 2048 win
  useEffect(() => {
    if (state.won && !state.hasContinued) {
      confetti({
        particleCount: 160,
        spread: 85,
        origin: { y: 0.55 },
        colors: ["#1b4d3e", "#c5a059", "#8b2635", "#ede8df"],
      });
    }
  }, [state.won, state.hasContinued]);

  const handleReset = useCallback((newMode?: GameMode) => {
    setIsSwapping(false);
    setSwapFirstId(null);
    setDeleteModalOpen(false);
    dispatch({ type: "RESET", mode: newMode });
  }, []);

  // Keyboard controls: Arrows, WASD, Z/U (Undo), R (Reset), Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === "Escape") {
        setIsSwapping(false);
        setSwapFirstId(null);
        setDeleteModalOpen(false);
        if (showTutorial) {
          setShowTutorial(false);
          localStorage.setItem(STORAGE_TUTORIAL_KEY, "true");
        }
        return;
      }
      if (showTutorial || deleteModalOpen || isSwapping) return;

      const key = e.key.toLowerCase();
      if (e.key === "ArrowUp" || key === "w") dispatch({ type: "MOVE", direction: "up" });
      else if (e.key === "ArrowDown" || key === "s") dispatch({ type: "MOVE", direction: "down" });
      else if (e.key === "ArrowLeft" || key === "a") dispatch({ type: "MOVE", direction: "left" });
      else if (e.key === "ArrowRight" || key === "d") dispatch({ type: "MOVE", direction: "right" });
      else if (key === "z" || key === "u") dispatch({ type: "UNDO" });
      else if (key === "r") handleReset();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showTutorial, deleteModalOpen, isSwapping, handleReset]);

  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const handleTouchStart = (e: React.TouchEvent) =>
    setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart || showTutorial || isSwapping || deleteModalOpen) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 28) {
      dispatch({ type: "MOVE", direction: dx > 0 ? "right" : "left" });
    } else if (Math.abs(dy) > 28) {
      dispatch({ type: "MOVE", direction: dy > 0 ? "down" : "up" });
    }
    setTouchStart(null);
  };

  const onTileClick = (id: string) => {
    if (!isSwapping) return;
    if (!swapFirstId) {
      setSwapFirstId(id);
      return;
    }
    if (swapFirstId === id) {
      setSwapFirstId(null);
      return;
    }
    dispatch({ type: "SWAP", firstId: swapFirstId, secondId: id });
    setIsSwapping(false);
    setSwapFirstId(null);
  };

  const getTileStyle = (value: number) => {
    if (state.mode === "plus") {
      if (value > 2048) return { bg: "#c5a059", text: "#0f1210" };
      return PLUS_TILES[value] || { bg: "#27302c", text: "#ede8df" };
    }
    const map = theme === "dark" ? HERITAGE_DARK_TILES : HERITAGE_LIGHT_TILES;
    if (value > 2048) return { bg: "#1b1917", text: "#c5a059" };
    return map[value] || map[2];
  };

  const uniqueValuesOnBoard = useMemo(
    () => Array.from(new Set(state.tiles.map((t) => t.value))).sort((a, b) => a - b),
    [state.tiles]
  );

  const isBoardDark = state.mode === "plus" || theme === "dark";

  return (
    <ToolLayout
      title="2048 Heritage"
      description="Play the classic 2048 number-merging puzzle in an Old Money editorial board with strategic power-ups and persistent progress."
      slug="2048-game"
      howToUse={[
        "Choose a Mode: Switch directly between Standard (with power-ups), Classic (pure original rules), and Heritage+ (deep velvet dark board) using the top tabs.",
        "Move Tiles: Use Arrow Keys or W/A/S/D on desktop, or swipe on touchscreens, to slide all tiles.",
        "Merge Numbers: Matching tiles combine into double their value. Reach 2048 to win, then keep going for an endless high score.",
        "Earn & Use Power-ups: In Standard or Heritage+ mode, merging 128 grants Undo (Z/U), 256 grants Swap, and 512 grants Delete by Number.",
        "Resume Anytime: Your active board, score, and personal bests per mode are saved automatically in your browser.",
      ]}
      features={[
        "Three Distinct Modes: Standard (strategic power-ups), Classic (purist), and Heritage+ (velvet dark theme).",
        "Smooth 60fps Animations: Spring-based tile spawns and merge pops powered by Framer Motion.",
        "Full Keyboard & Touch Support: Arrow keys, WASD, Z/U to Undo, R for New Game, and responsive swipe gestures.",
        "Auto-Save Board State: Refresh without losing your current match or personal bests.",
        "100% Client-Side: Runs offline in your browser with zero ads or accounts.",
      ]}
      faqs={[
        {
          question: "How do I win 2048?",
          answer:
            "Slide and merge matching tiles until you create a 2048 tile. Keep your highest tile anchored in one corner and build descending chains toward it.",
        },
        {
          question: "How do Power-ups recharge?",
          answer:
            "In Standard and Heritage+ modes, reaching 128 adds an Undo, 256 adds a Swap, and 512 adds a Delete Number charge (up to 2 stored per power-up).",
        },
        {
          question: "What does Swap do?",
          answer:
            "Swap lets you trade the positions of any two tiles on the board to unblock stuck high-value chains.",
        },
        {
          question: "Can I play Classic mode without power-ups?",
          answer:
            "Yes. Select the Classic tab at the top for strict original 2048 rules with no power-ups or undos.",
        },
      ]}
    >
      <div className="flex w-full flex-col items-center py-4 sm:py-6">
        <div className="w-full max-w-[480px] space-y-5">
          {/* Visible Mode Tabs */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/40 p-1.5">
            {(
              [
                { id: "standard", label: "Standard" },
                { id: "classic", label: "Classic" },
                { id: "plus", label: "Heritage+" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleReset(m.id)}
                className={`flex-1 rounded-xl py-2 text-xs font-bold transition-all ${
                  state.mode === m.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Header: Title + Scores + Controls */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                2048
              </h2>
              <p className="text-xs text-muted-foreground">
                Join numbers to reach the 2048 tile
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                <div className="relative flex min-w-[74px] flex-col items-center rounded-xl border border-border bg-surface px-3.5 py-1.5 shadow-sm">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Score
                  </span>
                  <span className="text-lg font-extrabold text-foreground">{state.score}</span>
                  <AnimatePresence>
                    {state.lastScoreDelta > 0 && (
                      <motion.span
                        key={state.deltaKey}
                        initial={{ opacity: 1, y: 0 }}
                        animate={{ opacity: 0, y: -18 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.65 }}
                        className="pointer-events-none absolute -top-2 right-1 text-xs font-extrabold text-accent"
                      >
                        +{state.lastScoreDelta}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex min-w-[74px] flex-col items-center rounded-xl border border-accent/35 bg-accent/10 px-3.5 py-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-accent">
                    Best
                  </span>
                  <span className="text-lg font-extrabold text-foreground">
                    {state.bestScores[state.mode]}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowTutorial(true)}
                  aria-label="How to play"
                  className="flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Guide</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleReset()}
                  className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>New Game</span>
                </button>
              </div>
            </div>
          </div>

          {/* Swap Active Banner */}
          {isSwapping && (
            <div className="flex items-center justify-between rounded-xl border border-accent bg-accent/15 px-4 py-2.5 text-xs font-semibold text-foreground">
              <span>
                {swapFirstId
                  ? "Now click a second tile to complete the swap."
                  : "Swap active: click the first tile you want to trade."}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsSwapping(false);
                  setSwapFirstId(null);
                }}
                className="flex items-center gap-1 rounded-lg bg-surface px-2.5 py-1 text-xs font-bold text-foreground border border-border hover:bg-muted"
              >
                <X className="h-3 w-3" />
                <span>Cancel</span>
              </button>
            </div>
          )}

          {/* 4x4 Game Board */}
          <div
            className={`relative aspect-square w-full touch-none select-none rounded-3xl border-2 p-3.5 shadow-[0_14px_38px_-12px_rgba(27,25,23,0.22)] transition-colors duration-300 sm:p-4 ${
              isBoardDark
                ? "border-[#363f37] bg-[#141915]"
                : "border-[#c4b69b] bg-[#cfc3aa]"
            } ${isSwapping ? "ring-2 ring-accent ring-offset-2 ring-offset-background" : ""}`}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Inner Coordinate Stage (shared 12px gap geometry for 100% pixel-aligned cells & tiles) */}
            <div className="relative h-full w-full">
              {/* Background Recessed Grid Cells */}
              <div className="grid h-full w-full grid-cols-4 grid-rows-4 gap-3">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div
                    key={`bg-${i}`}
                    className={`h-full w-full rounded-xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.08)] ${
                      isBoardDark
                        ? "bg-[#1d241e] border border-white/[0.04]"
                        : "bg-[#dfd5c0] border border-black/[0.05]"
                    }`}
                  />
                ))}
              </div>

              {/* Foreground Animated Tiles (exact match to 12px grid gap) */}
              <div className="pointer-events-none absolute inset-0">
                {state.tiles.map((tile) => {
                  const style = getTileStyle(tile.value);
                  const tileSize = "calc((100% - 36px) / 4)";
                  const left = `calc(${tile.col} * ((100% - 36px) / 4 + 12px))`;
                  const top = `calc(${tile.row} * ((100% - 36px) / 4 + 12px))`;
                  const isSwapSelected = isSwapping && swapFirstId === tile.id;

                  const fontSizeClass =
                    tile.value >= 10000
                      ? "text-xl sm:text-2xl"
                      : tile.value >= 1000
                      ? "text-2xl sm:text-3xl"
                      : tile.value >= 100
                      ? "text-3xl sm:text-4xl"
                      : "text-4xl sm:text-[42px]";

                  return (
                    <motion.div
                      key={tile.id}
                      layout
                      initial={tile.isMerged ? { scale: 1.16 } : { scale: 0.25, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      className={`absolute ${
                        isSwapping ? "pointer-events-auto cursor-pointer z-20" : "pointer-events-none"
                      }`}
                      style={{ top, left, width: tileSize, height: tileSize }}
                      onClick={() => onTileClick(tile.id)}
                    >
                      <div
                        className={`flex h-full w-full items-center justify-center rounded-xl font-serif font-bold shadow-[0_3px_0_rgba(0,0,0,0.14),0_6px_14px_rgba(0,0,0,0.08)] ring-1 ring-inset ring-white/25 transition-transform ${
                          isSwapSelected
                            ? "scale-105 ring-4 ring-accent shadow-lg"
                            : isSwapping
                            ? "hover:scale-105"
                            : ""
                        }`}
                        style={{ backgroundColor: style.bg, color: style.text }}
                      >
                        <span className={`${fontSizeClass} tracking-tight leading-none`}>
                          {tile.value}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Board Overlays */}
            <AnimatePresence>
              {state.gameOver && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl bg-background/85 backdrop-blur-sm p-6 text-center"
                >
                  <h3 className="font-serif text-4xl font-bold text-foreground mb-2">
                    Game Over
                  </h3>
                  <p className="text-xs text-muted-foreground mb-5">
                    Final Score: <strong>{state.score}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => handleReset()}
                    className="pointer-events-auto rounded-xl bg-primary px-7 py-3 text-sm font-bold text-primary-foreground shadow-md hover:bg-primary-hover transition-colors"
                  >
                    Play Again
                  </button>
                </motion.div>
              )}

              {state.won && !state.hasContinued && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl bg-primary/90 backdrop-blur-sm p-6 text-center text-primary-foreground"
                >
                  <h3 className="font-serif text-4xl font-bold mb-2">2048 Reached!</h3>
                  <p className="text-xs opacity-90 mb-5">
                    Continue chasing an endless score or start fresh.
                  </p>
                  <div className="flex gap-3 pointer-events-auto">
                    <button
                      type="button"
                      onClick={() => dispatch({ type: "CONTINUE" })}
                      className="rounded-xl border border-primary-foreground/60 px-5 py-2.5 text-sm font-bold hover:bg-white/15 transition-colors"
                    >
                      Keep Going
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReset()}
                      className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-md hover:opacity-90 transition-opacity"
                    >
                      New Game
                    </button>
                  </div>
                </motion.div>
              )}

              {showTutorial && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-40 flex flex-col items-center justify-center rounded-2xl bg-background/95 backdrop-blur-md p-6 text-center"
                >
                  <h3 className="font-serif text-3xl font-bold text-foreground mb-3">
                    How to Play
                  </h3>
                  <p className="mb-6 max-w-xs text-sm leading-relaxed text-muted-foreground">
                    Use <strong>Arrow Keys</strong> or <strong>WASD</strong> (or swipe) to slide tiles. Matching numbers merge into double their value. Press <strong>Z</strong> to Undo or <strong>R</strong> for New Game.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowTutorial(false);
                      localStorage.setItem(STORAGE_TUTORIAL_KEY, "true");
                    }}
                    className="pointer-events-auto rounded-xl bg-primary px-8 py-3 text-sm font-bold text-primary-foreground shadow-md hover:bg-primary-hover transition-colors"
                  >
                    Start Playing
                  </button>
                </motion.div>
              )}

              {deleteModalOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute inset-0 z-40 flex flex-col items-center justify-center rounded-2xl bg-background/95 backdrop-blur-md p-6 text-center"
                >
                  <h3 className="font-serif text-2xl font-bold text-foreground mb-1">
                    Delete Tiles by Number
                  </h3>
                  <p className="mb-5 text-xs text-muted-foreground">
                    Select a value to remove all matching tiles from the board.
                  </p>
                  <div className="mb-5 flex flex-wrap justify-center gap-2.5">
                    {uniqueValuesOnBoard.map((val) => {
                      const s = getTileStyle(val);
                      return (
                        <button
                          key={`del-${val}`}
                          type="button"
                          onClick={() => {
                            dispatch({ type: "DELETE_VALUE", value: val });
                            setDeleteModalOpen(false);
                          }}
                          className="h-14 w-14 rounded-xl font-bold text-lg shadow-sm hover:scale-105 transition-transform"
                          style={{ backgroundColor: s.bg, color: s.text }}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteModalOpen(false)}
                    className="rounded-xl border border-border bg-surface px-6 py-2 text-xs font-bold text-foreground hover:bg-muted"
                  >
                    Cancel
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Power-ups Bar */}
          {state.mode !== "classic" && (
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => dispatch({ type: "UNDO" })}
                disabled={state.powerups.undo <= 0 || state.history.length === 0 || isSwapping}
                className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-card p-3 text-center shadow-sm transition-all hover:border-primary/50 hover:bg-card-hover disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Undo2 className="h-4 w-4 text-primary" />
                  <span>Undo</span>
                </div>
                <span className="text-[11px] font-semibold text-accent">
                  {state.powerups.undo} left • 128+
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSwapping((v) => !v);
                  setSwapFirstId(null);
                }}
                disabled={state.powerups.swap <= 0}
                className={`flex flex-col items-center gap-1 rounded-2xl border p-3 text-center shadow-sm transition-all disabled:opacity-45 disabled:cursor-not-allowed ${
                  isSwapping
                    ? "border-accent bg-accent/15"
                    : "border-border bg-card hover:border-primary/50 hover:bg-card-hover"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <ArrowLeftRight className="h-4 w-4 text-accent" />
                  <span>Swap</span>
                </div>
                <span className="text-[11px] font-semibold text-accent">
                  {state.powerups.swap} left • 256+
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                disabled={state.powerups.delete <= 0}
                className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-card p-3 text-center shadow-sm transition-all hover:border-primary/50 hover:bg-card-hover disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Trash2 className="h-4 w-4 text-danger" />
                  <span>Delete</span>
                </div>
                <span className="text-[11px] font-semibold text-accent">
                  {state.powerups.delete} left • 512+
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
