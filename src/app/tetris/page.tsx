"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { 
  Settings, Activity, Clock, Pause, Play, RotateCcw, ArrowDownToLine
} from "lucide-react";

// --- Types & Constants ---
type GameStatus = "playing" | "paused" | "gameover";
type TetrominoType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

interface Piece {
  type: TetrominoType;
  shape: number[][];
  color: string;
  pos: { x: number; y: number };
}

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

// Standard SRS spawn orientations
const TETROMINOES: Record<TetrominoType, { shape: number[][]; color: string }> = {
  'I': {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    color: 'bg-cyan-400'
  },
  'J': {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: 'bg-blue-500'
  },
  'L': {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: 'bg-orange-500'
  },
  'O': {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: 'bg-yellow-400'
  },
  'S': {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ],
    color: 'bg-green-500'
  },
  'T': {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: 'bg-purple-500'
  },
  'Z': {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ],
    color: 'bg-red-500'
  }
};

const TETROMINO_KEYS = Object.keys(TETROMINOES) as TetrominoType[];

// --- Helper Functions ---
const createEmptyBoard = (): (string | 0)[][] =>
  Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(0));

const copyShape = (shape: number[][]): number[][] =>
  shape.map(row => [...row]);

// 7-bag randomizer for fair piece distribution
const shuffleBag = (): TetrominoType[] => {
  const bag = [...TETROMINO_KEYS];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
};

const createPiece = (type: TetrominoType): Piece => {
  const def = TETROMINOES[type];
  const shapeWidth = def.shape[0].length;
  return {
    type,
    shape: copyShape(def.shape),
    color: def.color,
    pos: { x: Math.floor((BOARD_WIDTH - shapeWidth) / 2), y: 0 }
  };
};

// Rotate matrix clockwise
const rotateMatrix = (matrix: number[][]): number[][] => {
  const N = matrix.length;
  return matrix.map((row, i) =>
    row.map((_val, j) => matrix[N - 1 - j][i])
  );
};

// Check for collision with given shape at given board position
const checkCollision = (
  shape: number[][],
  board: (string | 0)[][],
  posX: number,
  posY: number
): boolean => {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        const bx = posX + x;
        const by = posY + y;
        if (
          by >= BOARD_HEIGHT ||
          bx < 0 ||
          bx >= BOARD_WIDTH ||
          (by >= 0 && board[by][bx] !== 0)
        ) {
          return true;
        }
      }
    }
  }
  return false;
};

// Wall kick offsets: [dx, dy] pairs to try when a rotation collides
const WALL_KICK_OFFSETS: [number, number][] = [
  [0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1]
];

// Custom Hook for game loop
function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);
  useEffect(() => { savedCallback.current = callback; }, [callback]);
  useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

// --- Game State ---
interface GameState {
  board: (string | 0)[][];
  currentPiece: Piece | null;
  nextPiece: Piece | null;
  holdPiece: Piece | null;
  bag: TetrominoType[];
  score: number;
  bestScore: number;
  lines: number;
  level: number;
  startingLevel: number;
  status: GameStatus;
  hasStartedMoving: boolean;
  hasHeld: boolean;
  dropTime: number;
}

const getDropTime = (level: number) => Math.max(100, 1000 - (level - 1) * 80);

const pullFromBag = (bag: TetrominoType[]): { piece: Piece; newBag: TetrominoType[] } => {
  let currentBag = bag;
  if (currentBag.length === 0) {
    currentBag = shuffleBag();
  }
  const type = currentBag[0];
  return { piece: createPiece(type), newBag: currentBag.slice(1) };
};

const createInitialState = (startingLevel: number = 1, bestScore: number = 0): GameState => {
  const bag0 = shuffleBag();
  const { piece: first, newBag: bag1 } = pullFromBag(bag0);
  const { piece: second, newBag: bag2 } = pullFromBag(bag1);
  return {
    board: createEmptyBoard(),
    currentPiece: first,
    nextPiece: second,
    holdPiece: null,
    bag: bag2,
    score: 0,
    bestScore,
    lines: 0,
    level: startingLevel,
    startingLevel,
    status: "playing",
    hasStartedMoving: false,
    hasHeld: false,
    dropTime: getDropTime(startingLevel)
  };
};

// =============================================================================
export default function TetrisPage() {
  const [, setTick] = useState(0);
  const forceUpdate = useCallback(() => setTick(t => t + 1), []);

  const game = useRef<GameState>(createInitialState());

  const [mounted, setMounted] = useState(false);
  const [timeAlive, setTimeAlive] = useState(0);

  // Load best score from localStorage on mount
  useEffect(() => {
    const savedBest = localStorage.getItem("tetris_best");
    if (savedBest) game.current.bestScore = parseInt(savedBest, 10);
    setMounted(true);
    forceUpdate();
  }, [forceUpdate]);

  // Destructure for useEffect dependency tracking
  const { status, hasStartedMoving } = game.current;

  // Timer that counts seconds while the game is active
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (game.current.status === "playing" && game.current.hasStartedMoving) {
      timer = setInterval(() => setTimeAlive(t => t + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, hasStartedMoving]);

  // --- Game Actions ---
  const nextFromBag = (): Piece => {
    const { piece, newBag } = pullFromBag(game.current.bag);
    game.current.bag = newBag;
    return piece;
  };

  const restartGame = (level?: number) => {
    const startLevel = level ?? game.current.startingLevel;
    const best = game.current.bestScore;
    game.current = createInitialState(startLevel, best);
    setTimeAlive(0);
    forceUpdate();
  };

  const handleGameOver = () => {
    game.current.status = "gameover";
    if (game.current.score > game.current.bestScore) {
      game.current.bestScore = game.current.score;
      localStorage.setItem("tetris_best", game.current.score.toString());
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }
    forceUpdate();
  };

  const lockPiece = () => {
    const state = game.current;
    const piece = state.currentPiece;
    if (!piece) return;

    let isGameOver = false;

    // Place the piece on the board
    piece.shape.forEach((row, y) => {
      row.forEach((val, x) => {
        if (val !== 0) {
          const boardY = piece.pos.y + y;
          const boardX = piece.pos.x + x;
          if (boardY < 0) {
            isGameOver = true;
          } else if (boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
            state.board[boardY][boardX] = piece.color;
          }
        }
      });
    });

    if (isGameOver) {
      handleGameOver();
      return;
    }

    // Clear completed lines
    let linesCleared = 0;
    const newBoard: (string | 0)[][] = [];

    for (let y = 0; y < BOARD_HEIGHT; y++) {
      if (state.board[y].every(cell => cell !== 0)) {
        linesCleared++;
      } else {
        newBoard.push(state.board[y]);
      }
    }

    // Add empty rows at the top to replace cleared lines
    while (newBoard.length < BOARD_HEIGHT) {
      newBoard.unshift(Array(BOARD_WIDTH).fill(0));
    }

    state.board = newBoard;

    if (linesCleared > 0) {
      state.score += [0, 100, 300, 500, 800][linesCleared] * state.level;
      state.lines += linesCleared;
      if (state.lines >= state.level * 10) {
        state.level += 1;
        state.dropTime = getDropTime(state.level);
      }
    }

    // Spawn next piece
    state.currentPiece = state.nextPiece;
    state.nextPiece = nextFromBag();
    state.hasHeld = false;

    // Check if the new piece immediately collides (game over)
    if (
      state.currentPiece &&
      checkCollision(state.currentPiece.shape, state.board, state.currentPiece.pos.x, state.currentPiece.pos.y)
    ) {
      handleGameOver();
    }
  };

  const drop = () => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving || !state.currentPiece) return;
    if (!checkCollision(state.currentPiece.shape, state.board, state.currentPiece.pos.x, state.currentPiece.pos.y + 1)) {
      state.currentPiece.pos.y += 1;
    } else {
      lockPiece();
    }
    forceUpdate();
  };

  const movePlayer = (dir: number) => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving || !state.currentPiece) return;
    if (!checkCollision(state.currentPiece.shape, state.board, state.currentPiece.pos.x + dir, state.currentPiece.pos.y)) {
      state.currentPiece.pos.x += dir;
      forceUpdate();
    }
  };

  const rotatePlayer = () => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving || !state.currentPiece) return;
    if (state.currentPiece.type === 'O') return; // O piece doesn't rotate

    const rotated = rotateMatrix(state.currentPiece.shape);
    const origX = state.currentPiece.pos.x;
    const origY = state.currentPiece.pos.y;

    // Try each wall kick offset
    for (const [kickX, kickY] of WALL_KICK_OFFSETS) {
      if (!checkCollision(rotated, state.board, origX + kickX, origY + kickY)) {
        state.currentPiece.shape = rotated;
        state.currentPiece.pos.x = origX + kickX;
        state.currentPiece.pos.y = origY + kickY;
        forceUpdate();
        return;
      }
    }
    // All kicks failed — don't rotate
  };

  const hardDrop = () => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving || !state.currentPiece) return;
    let dropDistance = 0;
    while (!checkCollision(state.currentPiece.shape, state.board, state.currentPiece.pos.x, state.currentPiece.pos.y + dropDistance + 1)) {
      dropDistance++;
    }
    state.currentPiece.pos.y += dropDistance;
    state.score += dropDistance * 2; // Hard drop bonus
    lockPiece();
    forceUpdate();
  };

  const hold = () => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving || state.hasHeld || !state.currentPiece) return;

    const currentType = state.currentPiece.type;

    if (state.holdPiece) {
      // Swap: create fresh pieces in default orientation
      const holdType = state.holdPiece.type;
      state.holdPiece = createPiece(currentType);
      state.currentPiece = createPiece(holdType);
    } else {
      // First hold: store current, advance to next
      state.holdPiece = createPiece(currentType);
      state.currentPiece = state.nextPiece;
      state.nextPiece = nextFromBag();
    }
    state.hasHeld = true;
    forceUpdate();
  };

  // --- Compute merged display board (avoids CSS Grid overlap bugs) ---
  const getDisplayBoard = () => {
    const state = game.current;
    type CellDisplay = { color: string; isGhost: boolean; isCurrent: boolean };
    const display: CellDisplay[][] = state.board.map(row =>
      row.map(cell => ({
        color: cell ? (cell as string) : '',
        isGhost: false,
        isCurrent: false
      }))
    );

    const piece = state.currentPiece;
    if (!piece || state.status === "gameover") return display;

    // Ghost piece (only when the game has started moving)
    if (state.hasStartedMoving && state.status === "playing") {
      let ghostDrop = 0;
      while (!checkCollision(piece.shape, state.board, piece.pos.x, piece.pos.y + ghostDrop + 1)) {
        ghostDrop++;
      }
      const ghostY = piece.pos.y + ghostDrop;

      piece.shape.forEach((row, dy) => {
        row.forEach((val, dx) => {
          if (val) {
            const gy = ghostY + dy;
            const gx = piece.pos.x + dx;
            if (gy >= 0 && gy < BOARD_HEIGHT && gx >= 0 && gx < BOARD_WIDTH && !display[gy][gx].color) {
              display[gy][gx] = { color: '', isGhost: true, isCurrent: false };
            }
          }
        });
      });
    }

    // Current piece (drawn on top of ghost)
    if (state.status === "playing") {
      piece.shape.forEach((row, dy) => {
        row.forEach((val, dx) => {
          if (val) {
            const cy = piece.pos.y + dy;
            const cx = piece.pos.x + dx;
            if (cy >= 0 && cy < BOARD_HEIGHT && cx >= 0 && cx < BOARD_WIDTH) {
              display[cy][cx] = { color: piece.color, isGhost: false, isCurrent: true };
            }
          }
        });
      });
    }

    return display;
  };

  // --- Game loop ---
  useInterval(() => {
    if (game.current.status === "playing" && game.current.hasStartedMoving) {
      drop();
    }
  }, game.current.dropTime);

  // --- Keyboard input ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = game.current;

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "c", "C"].includes(e.key)) {
        e.preventDefault();
      }

      if (state.status !== "playing") return;

      // Any game key starts the game
      if (!state.hasStartedMoving && ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", " "].includes(e.key)) {
        state.hasStartedMoving = true;
        forceUpdate();
      }

      if (!state.hasStartedMoving) return;

      switch (e.key) {
        case "ArrowLeft":
          movePlayer(-1);
          break;
        case "ArrowRight":
          movePlayer(1);
          break;
        case "ArrowDown":
          drop();
          break;
        case "ArrowUp":
          rotatePlayer();
          break;
        case " ":
          hardDrop();
          break;
        case "c":
        case "C":
          hold();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Rendering Helpers ---
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const renderMiniPiece = (piece: Piece | null) => {
    if (!piece) return null;
    return (
       <div className="flex flex-col">
          {piece.shape.map((row: number[], y: number) => (
             <div key={y} className="flex">
                {row.map((val: number, x: number) => (
                   <div key={`${x}-${y}`} className={`w-5 h-5 border ${val ? `${piece.color} border-black/20` : 'border-transparent'}`} />
                ))}
             </div>
          ))}
       </div>
    );
  };

  // --- Read current state for rendering ---
  const { score, bestScore, lines, level, holdPiece } = game.current;
  const currentPiece = mounted ? game.current.currentPiece : null;
  const nextPiece = mounted ? game.current.nextPiece : null;
  const displayStatus = game.current.status;
  const displayBoard = getDisplayBoard();

  return (
    <ToolLayout
      title="Tetris Game"
      description="The classic falling block puzzle game. Clear lines, score points, and survive as the speed increases. Features Ghost Pieces and Hold queue."
      slug="tetris"
      howToUse={[
        "Use Left/Right Arrow keys to move the piece.",
        "Use Up Arrow to rotate the piece.",
        "Use Down Arrow for a soft drop (faster falling).",
        "Press Spacebar for a Hard Drop (instant placement).",
        "Press 'C' to Hold a piece for later use.",
        "Complete horizontal lines to clear them and earn points."
      ]}
      features={[
        "Classic 10x20 Grid: Authentic Tetris mechanics and gravity.",
        "Ghost Piece: See exactly where your piece will land.",
        "Hold Queue: Save a piece for when you really need an 'I' block.",
        "Level Progression: The game speeds up every 10 lines cleared.",
        "Responsive Controls: Crisp movement with instant hard drops."
      ]}
      faqs={[
        {
           question: "How do you score points?",
           answer: "You score points by clearing lines. Clearing 1 line gives 100 points, 2 lines gives 300, 3 lines gives 500, and clearing 4 lines at once (a 'Tetris') gives 800 points. All points are multiplied by your current Level."
        },
        {
           question: "When does the level increase?",
           answer: "The level increases every time you clear 10 lines. As the level increases, the pieces fall faster."
        }
      ]}
    >
      <div className="w-full flex justify-center py-6 min-h-[800px] text-zinc-800 dark:text-zinc-200 font-sans selection:bg-none">
        
        <div className="w-full max-w-[1200px] flex flex-col lg:flex-row gap-6 px-4 items-start">
          
          <div className="flex-[1.4] w-full bg-white dark:bg-zinc-900 rounded-[24px] shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 flex flex-col items-center relative overflow-hidden">
             
            <div className="w-full flex justify-between items-center mb-6 max-w-sm">
               <div className="flex gap-6 items-center">
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Score</span>
                     <span className="text-3xl font-black leading-none text-blue-600 dark:text-blue-400">{score}</span>
                  </div>
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Lines</span>
                     <span className="text-xl font-bold leading-none text-zinc-400">{lines}</span>
                  </div>
               </div>
               
               <div className="flex gap-2">
                  <button 
                    onClick={() => {
                       game.current.status = displayStatus === "playing" ? "paused" : displayStatus === "paused" ? "playing" : displayStatus;
                       forceUpdate();
                    }}
                    disabled={displayStatus === "gameover"}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
                  >
                     {displayStatus === "paused" ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  </button>
                  <button 
                    onClick={() => restartGame()}
                    className="h-10 px-4 flex items-center gap-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold hover:opacity-80 transition-opacity"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="hidden sm:inline">Restart</span>
                  </button>
               </div>
            </div>

            <div className="flex items-start gap-4">
               <div className="hidden sm:flex flex-col items-center gap-2 w-20">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-zinc-500">Hold (C)</span>
                  <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 rounded-xl flex items-center justify-center shadow-inner">
                     {renderMiniPiece(holdPiece)}
                  </div>
               </div>

               <div className="relative bg-zinc-100 dark:bg-zinc-950 border-[12px] border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-[inset_0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_20px_rgba(0,0,0,0.6)] overflow-hidden">
                  <div 
                    className="grid" 
                    style={{ 
                       gridTemplateColumns: `repeat(${BOARD_WIDTH}, minmax(0, 24px))`,
                       gridTemplateRows: `repeat(${BOARD_HEIGHT}, minmax(0, 24px))`
                    }}
                  >
                     {displayBoard.map((row, y) => 
                        row.map((cell, x) => (
                           <div 
                              key={`${x}-${y}`} 
                              className={`w-full h-full border ${
                                cell.isCurrent
                                  ? `${cell.color} border-black/20 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.3)]`
                                  : cell.isGhost
                                    ? 'border-2 border-white/40 dark:border-white/20 bg-white/10 dark:bg-white/5'
                                    : cell.color
                                      ? `${cell.color} border-black/20 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.3)]`
                                      : 'border-zinc-200/50 dark:border-zinc-800/50'
                              }`}
                           />
                        ))
                     )}
                  </div>

                  <AnimatePresence>
                     {displayStatus === "playing" && !game.current.hasStartedMoving && (
                        <motion.div initial={{opacity:0, y:-20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="absolute inset-0 z-40 flex flex-col items-center justify-start pt-[25%] pointer-events-none">
                           <div className="bg-white dark:bg-zinc-900 px-4 py-2 rounded-full shadow-xl flex items-center gap-2 border border-zinc-100 dark:border-zinc-800">
                              <ArrowDownToLine className="w-4 h-4 text-blue-500 animate-bounce" />
                              <h2 className="text-xs font-bold tracking-wider uppercase text-zinc-900 dark:text-white">Press any arrow to start</h2>
                           </div>
                        </motion.div>
                     )}
                     {displayStatus === "paused" && (
                        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-sm z-40 flex flex-col items-center justify-center">
                           <Pause className="w-16 h-16 text-zinc-500 mb-4" />
                           <h2 className="text-3xl font-black text-zinc-900 dark:text-white mb-2">Paused</h2>
                           <button onClick={() => { game.current.status = "playing"; forceUpdate(); }} className="mt-4 py-3 px-8 text-lg font-bold rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xl hover:scale-105 transition-all">Resume</button>
                        </motion.div>
                     )}
                     {displayStatus === "gameover" && (
                        <motion.div initial={{opacity:0, scale: 0.9}} animate={{opacity:1, scale: 1}} exit={{opacity:0}} className="absolute inset-0 bg-white/95 dark:bg-zinc-950/95 z-40 flex flex-col items-center justify-center p-6 text-center">
                           <h2 className="text-4xl font-black text-rose-500 mb-6 uppercase tracking-widest">Game Over</h2>
                           
                           <div className="flex flex-col gap-4 w-full max-w-[200px] mb-8">
                              <div className="bg-zinc-100 dark:bg-zinc-900 p-3 rounded-xl flex flex-col items-center">
                                 <span className="text-xs uppercase font-bold text-zinc-500">Score</span>
                                 <span className="text-2xl font-black text-blue-500">{score}</span>
                              </div>
                              <div className="bg-zinc-100 dark:bg-zinc-900 p-3 rounded-xl flex flex-col items-center">
                                 <span className="text-xs uppercase font-bold text-zinc-500">Level Reached</span>
                                 <span className="text-2xl font-black">{level}</span>
                              </div>
                           </div>

                           <button onClick={() => restartGame()} className="py-4 px-10 w-full max-w-[200px] text-lg font-bold rounded-2xl bg-blue-600 hover:bg-blue-700 text-white shadow-xl hover:-translate-y-1 transition-all">Play Again</button>
                        </motion.div>
                     )}
                  </AnimatePresence>
               </div>

               <div className="hidden sm:flex flex-col items-center gap-2 w-20">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-zinc-500">Next</span>
                  <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 rounded-xl flex items-center justify-center shadow-inner">
                     {renderMiniPiece(nextPiece)}
                  </div>
               </div>
            </div>
            
            <div className="sm:hidden flex justify-between w-full max-w-[240px] mt-6">
               <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-zinc-500">Hold</span>
                  <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 rounded-xl flex items-center justify-center shadow-inner scale-75 origin-top">
                     {renderMiniPiece(holdPiece)}
                  </div>
               </div>
               <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-zinc-500">Next</span>
                  <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 rounded-xl flex items-center justify-center shadow-inner scale-75 origin-top">
                     {renderMiniPiece(nextPiece)}
                  </div>
               </div>
            </div>

          </div>

          <div className="flex-1 w-full flex flex-col gap-5">
             
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-200 dark:border-zinc-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                   <Activity className="w-4 h-4 text-zinc-400" />
                   <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Game Progress</h2>
                </div>
                <div className="flex flex-col gap-3 text-sm">
                   <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800/50">
                      <span className="text-zinc-500 font-medium">Best Score</span>
                      <span className="font-bold">{bestScore}</span>
                   </div>
                   <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800/50">
                      <span className="text-zinc-500 font-medium">Current Level</span>
                      <span className="font-bold text-blue-500">{level}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-zinc-500 font-medium flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/> Time Elapsed</span>
                      <span className="font-bold">{formatTime(timeAlive)}</span>
                   </div>
                </div>
             </div>

             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-200 dark:border-zinc-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                   <Settings className="w-4 h-4 text-zinc-400" />
                   <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Settings</h2>
                </div>
                
                <div className="flex flex-col gap-5">
                   <div>
                     <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-zinc-500">Starting Level</label>
                     <div className="flex w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden p-1">
                        {[1, 5, 10, 15].map(lvl => (
                           <button 
                             key={lvl}
                             onClick={() => restartGame(lvl)}
                             className={`flex-1 py-1.5 text-[10px] sm:text-xs font-bold transition-all rounded-lg ${game.current.startingLevel === lvl ? 'bg-white dark:bg-zinc-700 text-blue-600 shadow-sm border border-zinc-200 dark:border-zinc-600' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'}`}
                           >
                             Lvl {lvl}
                           </button>
                        ))}
                     </div>
                   </div>
                </div>
             </div>

          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
