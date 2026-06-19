"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { 
  Trophy, Gamepad2, Settings, Activity, Clock, Pause, Play, RotateCcw, ArrowDownToLine
} from "lucide-react";

// --- Types & Constants ---
type Point = { x: number; y: number };
type GameStatus = "playing" | "paused" | "gameover";
type TetrominoType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

const TETROMINOES: Record<TetrominoType, { shape: number[][], color: string }> = {
  'I': {
    shape: [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0]
    ],
    color: 'bg-cyan-400'
  },
  'J': {
    shape: [
      [0, 1, 0],
      [0, 1, 0],
      [1, 1, 0]
    ],
    color: 'bg-blue-500'
  },
  'L': {
    shape: [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 1]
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
      [0, 0, 0],
      [1, 1, 1],
      [0, 1, 0]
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
const createEmptyBoard = () => Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(0));

const randomTetromino = () => {
  const type = TETROMINO_KEYS[Math.floor(Math.random() * TETROMINO_KEYS.length)];
  return { type, ...TETROMINOES[type], pos: { x: Math.floor(BOARD_WIDTH / 2) - 1, y: 0 } };
};

// Rotate matrix clockwise
const rotateMatrix = (matrix: number[][]) => {
  const N = matrix.length;
  const rotated = matrix.map((row, i) =>
    row.map((val, j) => matrix[N - 1 - j][i])
  );
  return rotated;
};

// Check for collision
const checkCollision = (piece: any, board: any[][], moveX: number, moveY: number, newShape?: number[][]) => {
  const shape = newShape || piece.shape;
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        const boardX = piece.pos.x + x + moveX;
        const boardY = piece.pos.y + y + moveY;
        
        if (
          boardY >= BOARD_HEIGHT || // floor
          boardX < 0 || // left wall
          boardX >= BOARD_WIDTH || // right wall
          (boardY >= 0 && board[boardY][boardX] !== 0) // block collision
        ) {
          return true;
        }
      }
    }
  }
  return false;
};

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

export default function TetrisPage() {
  const [, setTick] = useState(0);
  const forceUpdate = () => setTick(t => t + 1);

  const game = useRef({
    board: createEmptyBoard(),
    currentPiece: null as any,
    nextPiece: null as any,
    holdPiece: null as any,
    score: 0,
    bestScore: 0,
    lines: 0,
    level: 1,
    status: "playing" as GameStatus,
    hasStartedMoving: false,
    hasHeld: false,
    dropTime: 1000
  });

  const [mounted, setMounted] = useState(false);

  // Initialize pieces
  useEffect(() => {
    if (!game.current.currentPiece) {
      game.current.currentPiece = randomTetromino();
      game.current.nextPiece = randomTetromino();
      forceUpdate();
    }
    setMounted(true);
  }, []);

  const { board, holdPiece, score, bestScore, lines, level, status, hasStartedMoving, hasHeld, dropTime } = game.current;
  const currentPiece = mounted ? game.current.currentPiece : null;
  const nextPiece = mounted ? game.current.nextPiece : null;

  const [timeAlive, setTimeAlive] = useState(0);

  useEffect(() => {
    const savedBest = localStorage.getItem("tetris_best");
    if (savedBest) game.current.bestScore = parseInt(savedBest, 10);
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (game.current.status === "playing" && game.current.hasStartedMoving) {
      timer = setInterval(() => setTimeAlive(t => t + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, hasStartedMoving]);

  const restartGame = () => {
    game.current = {
      ...game.current,
      board: createEmptyBoard(),
      currentPiece: randomTetromino(),
      nextPiece: randomTetromino(),
      holdPiece: null,
      score: 0,
      lines: 0,
      level: game.current.level,
      status: "playing",
      hasStartedMoving: false,
      hasHeld: false,
      dropTime: 1000 / game.current.level + 200
    };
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
    let isGameOver = false;
    
    state.currentPiece.shape.forEach((row: number[], y: number) => {
      row.forEach((val: number, x: number) => {
        if (val !== 0) {
          if (state.currentPiece.pos.y + y < 0) {
             isGameOver = true;
          } else {
             state.board[state.currentPiece.pos.y + y][state.currentPiece.pos.x + x] = state.currentPiece.color;
          }
        }
      });
    });

    if (isGameOver) {
       handleGameOver();
       return;
    }

    let linesCleared = 0;
    const finalBoard = state.board.reduce((acc, row) => {
      if (row.every(cell => cell !== 0)) {
        linesCleared += 1;
        acc.unshift(Array(BOARD_WIDTH).fill(0));
        return acc;
      }
      acc.push(row);
      return acc;
    }, [] as any[][]);

    state.board = finalBoard;

    if (linesCleared > 0) {
      state.score += [0, 100, 300, 500, 800][linesCleared] * state.level;
      state.lines += linesCleared;
      if (state.lines >= state.level * 10) {
         state.level += 1;
         state.dropTime = 1000 / state.level + 200;
      }
    }

    state.currentPiece = state.nextPiece;
    state.nextPiece = randomTetromino();
    state.hasHeld = false;
    
    if (checkCollision(state.currentPiece, state.board, 0, 0)) {
      handleGameOver();
    }
  };

  const drop = () => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving) return;
    if (!checkCollision(state.currentPiece, state.board, 0, 1)) {
      state.currentPiece.pos.y += 1;
    } else {
      lockPiece();
    }
    forceUpdate();
  };

  const movePlayer = (dir: number) => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving) return;
    if (!checkCollision(state.currentPiece, state.board, dir, 0)) {
      state.currentPiece.pos.x += dir;
      forceUpdate();
    }
  };

  const rotatePlayer = () => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving) return;
    const rotated = rotateMatrix(state.currentPiece.shape);
    let offset = 1;
    let testPiece = { ...state.currentPiece, shape: rotated, pos: { ...state.currentPiece.pos } };
    
    while (checkCollision(testPiece, state.board, 0, 0, rotated)) {
      testPiece.pos.x += offset;
      offset = -(offset + (offset > 0 ? 1 : -1));
      if (Math.abs(offset) > rotated[0].length + 1) {
        return; // Wall kick failed, abort
      }
    }
    state.currentPiece = testPiece;
    forceUpdate();
  };

  const hardDrop = () => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving) return;
    let yOffset = 0;
    while (!checkCollision(state.currentPiece, state.board, 0, yOffset + 1)) {
      yOffset += 1;
    }
    state.currentPiece.pos.y += yOffset;
    lockPiece();
    forceUpdate();
  };

  const hold = () => {
    const state = game.current;
    if (state.status !== "playing" || !state.hasStartedMoving || state.hasHeld) return;
    if (state.holdPiece) {
      const temp = { ...state.currentPiece };
      state.currentPiece = { ...state.holdPiece, pos: { x: Math.floor(BOARD_WIDTH / 2) - 1, y: 0 } };
      state.holdPiece = temp;
    } else {
      state.holdPiece = { ...state.currentPiece };
      state.currentPiece = state.nextPiece;
      state.nextPiece = randomTetromino();
    }
    state.hasHeld = true;
    forceUpdate();
  };

  const getGhostYOffset = () => {
    let yOffset = 0;
    while (!checkCollision(currentPiece, board, 0, yOffset + 1)) {
      yOffset += 1;
    }
    return yOffset;
  };

  useInterval(() => {
    if (game.current.status === "playing" && game.current.hasStartedMoving) {
      drop();
    }
  }, game.current.dropTime);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = game.current;
      // Prevent default for game keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "c", "C"].includes(e.key)) {
        e.preventDefault();
      }

      if (state.status !== "playing") return;

      if (!state.hasStartedMoving && ["ArrowLeft", "ArrowRight", "ArrowDown", " "].includes(e.key)) {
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
  }, []);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const renderMiniPiece = (piece: any) => {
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
                       game.current.status = status === "playing" ? "paused" : status === "paused" ? "playing" : status;
                       forceUpdate();
                    }}
                    disabled={status === "gameover"}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
                  >
                     {status === "paused" ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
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
                     {board.map((row, y) => 
                        row.map((cell, x) => (
                           <div 
                              key={`${x}-${y}`} 
                              className={`w-full h-full border ${cell ? `${cell} border-black/20 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.3)]` : 'border-zinc-200/50 dark:border-zinc-800/50'}`}
                           />
                        ))
                     )}

                     {status === "playing" && hasStartedMoving && currentPiece && (
                        currentPiece.shape.map((row: any, dy: number) => 
                           row.map((val: any, dx: number) => {
                              if (val) {
                                 const gx = currentPiece.pos.x + dx;
                                 const gy = currentPiece.pos.y + dy + getGhostYOffset();
                                 if (gy >= 0) {
                                    return (
                                       <div 
                                          key={`ghost-${dx}-${dy}`}
                                          style={{ gridColumnStart: gx + 1, gridRowStart: gy + 1 }}
                                          className={`w-full h-full border-2 border-white/40 dark:border-white/20 bg-white/10 dark:bg-white/5`}
                                       />
                                    );
                                 }
                              }
                              return null;
                           })
                        )
                     )}

                     {status === "playing" && currentPiece && (
                        currentPiece.shape.map((row: any, dy: number) => 
                           row.map((val: any, dx: number) => {
                              if (val) {
                                 const cx = currentPiece.pos.x + dx;
                                 const cy = currentPiece.pos.y + dy;
                                 if (cy >= 0) {
                                    return (
                                       <div 
                                          key={`current-${dx}-${dy}`}
                                          style={{ gridColumnStart: cx + 1, gridRowStart: cy + 1 }}
                                          className={`w-full h-full ${currentPiece.color} border border-black/20 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.3)]`}
                                       />
                                    );
                                 }
                              }
                              return null;
                           })
                        )
                     )}
                  </div>

                  <AnimatePresence>
                     {status === "playing" && !hasStartedMoving && (
                        <motion.div initial={{opacity:0, y:-20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="absolute inset-0 z-40 flex flex-col items-center justify-start pt-[25%] pointer-events-none">
                           <div className="bg-white dark:bg-zinc-900 px-4 py-2 rounded-full shadow-xl flex items-center gap-2 border border-zinc-100 dark:border-zinc-800">
                              <ArrowDownToLine className="w-4 h-4 text-blue-500 animate-bounce" />
                              <h2 className="text-xs font-bold tracking-wider uppercase text-zinc-900 dark:text-white">Press Down to start</h2>
                           </div>
                        </motion.div>
                     )}
                     {status === "paused" && (
                        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-sm z-40 flex flex-col items-center justify-center">
                           <Pause className="w-16 h-16 text-zinc-500 mb-4" />
                           <h2 className="text-3xl font-black text-zinc-900 dark:text-white mb-2">Paused</h2>
                           <button onClick={() => { game.current.status = "playing"; forceUpdate(); }} className="mt-4 py-3 px-8 text-lg font-bold rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xl hover:scale-105 transition-all">Resume</button>
                        </motion.div>
                     )}
                     {status === "gameover" && (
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
                             onClick={() => { 
                                game.current.level = lvl;
                                game.current.dropTime = 1000 / lvl + 200;
                                restartGame();
                             }}
                             className={`flex-1 py-1.5 text-[10px] sm:text-xs font-bold transition-all rounded-lg ${level === lvl ? 'bg-white dark:bg-zinc-700 text-blue-600 shadow-sm border border-zinc-200 dark:border-zinc-600' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'}`}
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
