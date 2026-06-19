"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { 
  Trophy, Gamepad2, Settings, Star, Zap, Shield, Sparkles, Activity, Clock, Crosshair, Pause, Play, RotateCcw, Palette
} from "lucide-react";

// --- Types & Constants ---
type Point = { x: number; y: number };
type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
type GameMode = "classic" | "nowalls" | "speedrun" | "survival" | "impossible";
type Difficulty = "easy" | "medium" | "hard" | "nightmare";
type FoodType = "normal" | "golden" | "rainbow" | "mystery";
type PowerUpType = "slowmo" | "double" | "shield" | "ghost" | null;
type GameStatus = "idle" | "playing" | "paused" | "gameover";
type Skin = "classic" | "neon" | "cyber" | "plasma" | "gold" | "custom";

const BOARD_SIZES = {
  classic: 20, nowalls: 20, speedrun: 20, survival: 20, impossible: 12
};

const BASE_SPEEDS = {
  easy: 150, medium: 100, hard: 70, nightmare: 40
};

// Custom Hook for precise game loop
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

export default function SnakePage() {
  // --- Game State ---
  const [mode, setMode] = useState<GameMode>("classic");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [status, setStatus] = useState<GameStatus>("playing");
  const [hasStartedMoving, setHasStartedMoving] = useState(false);
  
  const gridSize = BOARD_SIZES[mode];
  const initialSnake = [{ x: Math.floor(gridSize/2), y: Math.floor(gridSize/2) }];
  
  const [snake, setSnake] = useState<Point[]>(initialSnake);
  const [direction, setDirection] = useState<Direction>("UP");
  const [nextDirection, setNextDirection] = useState<Direction>("UP"); // Prevents rapid double-turns killing self
  
  const [food, setFood] = useState<{ p: Point, type: FoodType }>({ p: { x: 5, y: 5 }, type: "normal" });
  const [obstacles, setObstacles] = useState<Point[]>([]);
  
  // --- Metrics ---
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [timeAlive, setTimeAlive] = useState(0); // in seconds
  const [foodEaten, setFoodEaten] = useState(0);
  
  // --- PowerUps & Mechanics ---
  const [activePowerUp, setActivePowerUp] = useState<{ type: PowerUpType, expires: number }>({ type: null, expires: 0 });
  const [hasShield, setHasShield] = useState(false);

  // --- Cosmetics ---
  const [skin, setSkin] = useState<Skin>("neon");
  const [customImageUrl, setCustomImageUrl] = useState("");

  // Load Best Score
  useEffect(() => {
    const savedBest = localStorage.getItem("snake_best");
    if (savedBest) setBestScore(parseInt(savedBest, 10));
  }, []);

  // Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === "playing" && hasStartedMoving) {
      timer = setInterval(() => setTimeAlive(t => t + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status, hasStartedMoving]);

  // Keybindings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }
      
      if (e.key === " " && (status === "playing" || status === "paused")) {
        setStatus(prev => prev === "playing" ? "paused" : "playing");
        return;
      }

      if (status !== "playing") return;

      if (!hasStartedMoving) {
         setHasStartedMoving(true);
      }

      setNextDirection(prev => {
        switch(e.key) {
          case "ArrowUp": case "w": case "W": return prev !== "DOWN" ? "UP" : prev;
          case "ArrowDown": case "s": case "S": return prev !== "UP" ? "DOWN" : prev;
          case "ArrowLeft": case "a": case "A": return prev !== "RIGHT" ? "LEFT" : prev;
          case "ArrowRight": case "d": case "D": return prev !== "LEFT" ? "RIGHT" : prev;
          default: return prev;
        }
      });
    };
    window.addEventListener("keydown", handleKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [status]);

  // Utility: Spawn food
  const spawnFood = useCallback((currentSnake: Point[], currentObstacles: Point[], currentMode: GameMode) => {
    const size = BOARD_SIZES[currentMode];
    let newPos: Point;
    while (true) {
      newPos = { x: Math.floor(Math.random() * size), y: Math.floor(Math.random() * size) };
      const onSnake = currentSnake.some(seg => seg.x === newPos.x && seg.y === newPos.y);
      const onObstacle = currentObstacles.some(obs => obs.x === newPos.x && obs.y === newPos.y);
      if (!onSnake && !onObstacle) break;
    }
    
    // Determine food type
    const rand = Math.random();
    let type: FoodType = "normal";
    if (rand > 0.95) type = "mystery";
    else if (rand > 0.85) type = "rainbow";
    else if (rand > 0.75) type = "golden";

    return { p: newPos, type };
  }, []);

  // Game initialization
  const startGame = (overrideMode?: GameMode) => {
    const activeMode = overrideMode || mode;
    const size = BOARD_SIZES[activeMode];
    const initial = [{ x: Math.floor(size/2), y: Math.floor(size/2) }];
    setSnake(initial);
    setDirection("UP");
    setNextDirection("UP");
    setScore(0);
    setTimeAlive(0);
    setFoodEaten(0);
    setObstacles([]);
    setActivePowerUp({ type: null, expires: 0 });
    setHasShield(false);
    setStatus("playing");
    setHasStartedMoving(false);
    setFood(spawnFood(initial, [], activeMode));
  };

  const handleGameOver = () => {
    setStatus("gameover");
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem("snake_best", score.toString());
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }
  };

  // Main Loop
  useInterval(() => {
    if (status !== "playing" || !hasStartedMoving) return;

    setSnake(prevSnake => {
      const head = { ...prevSnake[0] };
      const currentDir = nextDirection;
      setDirection(currentDir); // Lock in the move

      // Move Head
      if (currentDir === "UP") head.y -= 1;
      if (currentDir === "DOWN") head.y += 1;
      if (currentDir === "LEFT") head.x -= 1;
      if (currentDir === "RIGHT") head.x += 1;

      // Wrap or collide walls
      if (mode === "nowalls") {
        if (head.x < 0) head.x = gridSize - 1;
        if (head.x >= gridSize) head.x = 0;
        if (head.y < 0) head.y = gridSize - 1;
        if (head.y >= gridSize) head.y = 0;
      } else {
        if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
          if (hasShield) {
            setHasShield(false);
            // Revert head, don't move this tick to save them
            return prevSnake; 
          }
          handleGameOver();
          return prevSnake;
        }
      }

      // Check self collision
      const isGhost = activePowerUp.type === "ghost" && activePowerUp.expires > Date.now();
      if (!isGhost) {
        if (prevSnake.some(seg => seg.x === head.x && seg.y === head.y)) {
          if (hasShield) {
            setHasShield(false);
            return prevSnake;
          }
          handleGameOver();
          return prevSnake;
        }
      }

      // Check obstacle collision
      if (obstacles.some(obs => obs.x === head.x && obs.y === head.y)) {
         if (hasShield) {
            setHasShield(false);
            return prevSnake;
         }
         handleGameOver();
         return prevSnake;
      }

      const newSnake = [head, ...prevSnake];

      // Eat Food
      if (head.x === food.p.x && head.y === food.p.y) {
        let scoreAdd = 1;
        if (food.type === "golden") scoreAdd = 5;
        if (food.type === "rainbow") scoreAdd = Math.floor(Math.random() * 10) + 2;
        
        const isDouble = activePowerUp.type === "double" && activePowerUp.expires > Date.now();
        if (isDouble) scoreAdd *= 2;

        setScore(s => s + scoreAdd);
        setFoodEaten(f => f + 1);

        if (food.type === "mystery") {
           const powers: PowerUpType[] = ["slowmo", "double", "shield", "ghost"];
           const randPower = powers[Math.floor(Math.random() * powers.length)];
           if (randPower === "shield") setHasShield(true);
           else setActivePowerUp({ type: randPower, expires: Date.now() + 8000 });
        }

        // Survival mode: spawn obstacle every 5 foods
        if (mode === "survival" && (foodEaten + 1) % 5 === 0) {
           let obsPos: Point;
           while(true) {
             obsPos = { x: Math.floor(Math.random() * gridSize), y: Math.floor(Math.random() * gridSize) };
             const onSnake = newSnake.some(seg => seg.x === obsPos.x && seg.y === obsPos.y);
             const onFood = obsPos.x === food.p.x && obsPos.y === food.p.y;
             if (!onSnake && !onFood) break;
           }
           setObstacles(prev => [...prev, obsPos]);
        }

        setFood(spawnFood(newSnake, obstacles, mode));
      } else {
        newSnake.pop(); // Remove tail if no food eaten
      }

      return newSnake;
    });

  }, status === "playing" && hasStartedMoving ? (() => {
     let speed = BASE_SPEEDS[difficulty];
     if (mode === "impossible") speed = 40;
     if (mode === "speedrun") speed = Math.max(30, speed - Math.floor(timeAlive / 10) * 10);
     if (activePowerUp.type === "slowmo" && activePowerUp.expires > Date.now()) speed += 100;
     return speed;
  })() : null);


  // Render Helpers
  const getSkinStyles = (index: number, isGhost: boolean) => {
    const isHead = index === 0;
    const base: React.CSSProperties = { opacity: isGhost ? 0.4 : 1 };
    
    if (skin === "classic") {
       base.background = "repeating-linear-gradient(45deg, #059669, #059669 4px, #047857 4px, #047857 8px)";
       if (isHead) base.background = "#059669";
    } else if (skin === "neon") {
       base.background = "repeating-linear-gradient(90deg, #22d3ee, #22d3ee 2px, #06b6d4 2px, #06b6d4 6px)";
       base.boxShadow = isHead ? "0 0 10px #22d3ee" : "none";
    } else if (skin === "cyber") {
       base.background = "repeating-linear-gradient(-45deg, #f72585, #f72585 5px, #7209b7 5px, #7209b7 10px)";
       base.boxShadow = isHead ? "0 0 10px #f72585" : "none";
    } else if (skin === "plasma") {
       base.background = "radial-gradient(circle, #d946ef 20%, #a855f7 80%)";
       base.boxShadow = isHead ? "0 0 10px #a855f7" : "none";
    } else if (skin === "gold") {
       base.background = "linear-gradient(135deg, #facc15 0%, #ca8a04 50%, #facc15 100%)";
       base.boxShadow = isHead ? "0 0 15px #facc15" : "none";
    } else if (skin === "custom" && customImageUrl) {
       base.backgroundImage = `url(${customImageUrl})`;
       base.backgroundSize = "cover";
       base.backgroundPosition = "center";
       if (isHead) base.filter = "brightness(1.2)";
    } else if (skin === "custom") {
       base.background = "#94a3b8";
    }
    
    return base;
  };

  const getFoodRender = () => {
    if (food.type === "normal") return <div className="w-full h-full flex items-center justify-center text-xl sm:text-2xl animate-pulse drop-shadow-md">🍎</div>;
    if (food.type === "golden") return <div className="w-full h-full flex items-center justify-center text-xl sm:text-2xl animate-pulse drop-shadow-md">⭐</div>;
    if (food.type === "rainbow") return <div className="w-full h-full flex items-center justify-center text-xl sm:text-2xl animate-spin-slow drop-shadow-lg">🌈</div>;
    if (food.type === "mystery") return <div className="w-full h-full flex items-center justify-center text-xl sm:text-2xl animate-pulse drop-shadow-md">🎁</div>;
  };

  const currentSpeedText = (() => {
     let s = BASE_SPEEDS[difficulty];
     if (mode === "speedrun") s = Math.max(30, s - Math.floor(timeAlive / 10) * 10);
     if (s <= 40) return "EXTREME";
     if (s <= 70) return "Fast";
     if (s <= 100) return "Normal";
     return "Slow";
  })();

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <ToolLayout
      title="Snake Game"
      description="Play the classic arcade game with a modern twist. Enjoy multiple game modes, power-ups, difficulties, and custom cosmetics."
      slug="snake"
      howToUse={[
        "Select your desired Game Mode and Difficulty from the Settings.",
        "Use the Arrow Keys or WASD to control the snake's direction.",
        "Eat normal, golden, and rainbow foods to grow and score points.",
        "Watch out for Mystery boxes that grant powerful temporary abilities.",
        "Avoid hitting the walls or your own tail, and try to beat your high score!"
      ]}
      features={[
        "Multiple Game Modes: Play Classic, Speed Run, Survival, and Impossible grids.",
        "Unique Power-Ups: Unlock Slow Motion, Double Score, and temporary Invincibility.",
        "Extensive Cosmetics: Fully customize your Snake's color or choose preset neon skins.",
        "Local High Scores: Your best runs are automatically saved in the browser."
      ]}
      faqs={[
        {
          question: "How do power-ups work?",
          answer: "When you eat a Mystery Food box (the white dotted box with a question mark), you randomly gain a temporary power-up like a Shield, Slow Motion, Ghost Mode, or Double Score."
        },
        {
          question: "What is Impossible mode?",
          answer: "Impossible mode shrinks the game board to a tiny 12x12 grid and increases the speed to maximum right from the start."
        }
      ]}
    >
      <div className="w-full flex justify-center py-6 min-h-[800px] text-zinc-800 dark:text-zinc-200 font-sans selection:bg-none">
        
        <div className="w-full max-w-[1200px] flex flex-col lg:flex-row gap-6 px-4 items-start">
          
          {/* Left Column: Game Area */}
          <div className="flex-[1.4] w-full bg-white dark:bg-zinc-900 rounded-[24px] shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 flex flex-col relative overflow-hidden">
             
            {/* Top Bar inside Game Area */}
            <div className="w-full flex justify-between items-center mb-6">
               <div className="flex gap-4 sm:gap-8 items-center">
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Score</span>
                     <span className="text-3xl font-black leading-none text-emerald-600 dark:text-emerald-400">{score}</span>
                  </div>
                  <div className="flex flex-col">
                     <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Best</span>
                     <span className="text-xl font-bold leading-none text-zinc-400">{bestScore}</span>
                  </div>
                  <div className="flex flex-col hidden sm:flex">
                     <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Length</span>
                     <span className="text-xl font-bold leading-none text-zinc-400">{snake.length}</span>
                  </div>
               </div>
               
               <div className="flex gap-2">
                  <button 
                    onClick={() => setStatus(prev => prev === "playing" ? "paused" : prev === "paused" ? "playing" : prev)}
                    disabled={status === "idle" || status === "gameover"}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
                  >
                     {status === "paused" ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  </button>
                  <button 
                    onClick={() => startGame()}
                    className="h-10 px-4 flex items-center gap-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold hover:opacity-80 transition-opacity"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="hidden sm:inline">Restart</span>
                  </button>
               </div>
            </div>

            {/* Main Game Board (Grid) */}
            <div className={`w-full aspect-square relative bg-zinc-50 dark:bg-black overflow-hidden flex items-center justify-center transition-all duration-300 ${mode === "nowalls" ? 'border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl' : 'border-[16px] border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-[inset_0_0_20px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_20px_rgba(0,0,0,0.6)]'}`}>
               
               {/* Board Grid Implementation */}
               <div 
                 className="absolute inset-0 grid" 
                 style={{ 
                    gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`
                 }}
               >
                  {/* Render Food */}
                  <div 
                     style={{ gridColumnStart: food.p.x + 1, gridRowStart: food.p.y + 1 }}
                     className="w-full h-full p-[10%] z-10"
                  >
                     {getFoodRender()}
                  </div>

                  {/* Render Obstacles */}
                  {obstacles.map((obs, i) => (
                     <div 
                        key={`obs-${i}`}
                        style={{ gridColumnStart: obs.x + 1, gridRowStart: obs.y + 1 }}
                        className="w-full h-full bg-zinc-800 dark:bg-zinc-300 rounded-sm border-2 border-black/20"
                     />
                  ))}

                  {/* Render Snake */}
                  {snake.map((seg, i) => {
                     const isHead = i === 0;
                     const isGhost = activePowerUp.type === "ghost";
                     return (
                        <div 
                          key={`${seg.x}-${seg.y}-${i}`}
                          style={{ 
                             gridColumnStart: seg.x + 1, 
                             gridRowStart: seg.y + 1,
                             ...getSkinStyles(i, isGhost)
                          }}
                          className={`w-full h-full z-20 transition-all duration-75 ${isHead ? 'z-30 rounded-[10px] scale-[1.15] shadow-lg' : 'rounded-[6px] scale-[0.92]'}`}
                        >
                           {/* Eyes for head */}
                           {isHead && (
                             <div className={`relative w-full h-full flex items-center justify-center ${direction === 'UP' ? '-rotate-90' : direction === 'DOWN' ? 'rotate-90' : direction === 'LEFT' ? 'rotate-180' : ''}`}>
                               <div className="absolute right-1 top-1 w-[20%] h-[20%] bg-white rounded-full"><div className="w-1/2 h-1/2 bg-black rounded-full ml-auto mt-1" /></div>
                               <div className="absolute right-1 bottom-1 w-[20%] h-[20%] bg-white rounded-full"><div className="w-1/2 h-1/2 bg-black rounded-full ml-auto mb-1" /></div>
                             </div>
                           )}
                        </div>
                     )
                  })}
               </div>

               {/* Overlay states */}
               <AnimatePresence>
                  {status === "playing" && !hasStartedMoving && (
                     <motion.div initial={{opacity:0, y:-20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="absolute inset-0 z-40 flex flex-col items-center justify-start pt-[15%] pointer-events-none">
                        <div className="bg-white dark:bg-zinc-900 px-4 py-2 rounded-full shadow-xl flex items-center gap-2 border border-zinc-100 dark:border-zinc-800">
                           <Gamepad2 className="w-4 h-4 text-emerald-500 animate-pulse" />
                           <h2 className="text-xs font-bold tracking-wider uppercase text-zinc-900 dark:text-white">Press any arrow key</h2>
                        </div>
                     </motion.div>
                  )}
                  {status === "paused" && (
                     <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-white/60 dark:bg-black/60 backdrop-blur-sm z-40 flex flex-col items-center justify-center">
                        <Pause className="w-16 h-16 text-zinc-500 mb-4" />
                        <h2 className="text-3xl font-black text-zinc-900 dark:text-white mb-2">Paused</h2>
                        <button onClick={() => setStatus("playing")} className="mt-4 py-3 px-8 text-lg font-bold rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xl hover:scale-105 transition-all">Resume</button>
                     </motion.div>
                  )}
                  {status === "gameover" && (
                     <motion.div initial={{opacity:0, scale: 0.9}} animate={{opacity:1, scale: 1}} exit={{opacity:0}} className="absolute inset-0 bg-white/95 dark:bg-zinc-950/95 z-40 flex flex-col items-center justify-center p-6 text-center">
                        <div className="text-5xl mb-2">💀</div>
                        <h2 className="text-4xl font-black text-zinc-900 dark:text-white mb-6 uppercase tracking-widest">Game Over</h2>
                        
                        <div className="grid grid-cols-2 gap-4 w-full max-w-[300px] mb-8">
                           <div className="bg-zinc-100 dark:bg-zinc-900 p-3 rounded-xl flex flex-col items-center">
                              <span className="text-xs uppercase font-bold text-zinc-500">Score</span>
                              <span className="text-2xl font-black text-emerald-500">{score}</span>
                           </div>
                           <div className="bg-zinc-100 dark:bg-zinc-900 p-3 rounded-xl flex flex-col items-center">
                              <span className="text-xs uppercase font-bold text-zinc-500">Length</span>
                              <span className="text-2xl font-black">{snake.length}</span>
                           </div>
                           <div className="bg-zinc-100 dark:bg-zinc-900 p-3 rounded-xl flex flex-col items-center col-span-2">
                              <span className="text-xs uppercase font-bold text-zinc-500">Time Survived</span>
                              <span className="text-2xl font-black">{formatTime(timeAlive)}</span>
                           </div>
                        </div>

                        <button onClick={() => startGame()} className="py-4 px-10 w-full max-w-[300px] text-lg font-bold rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl hover:-translate-y-1 transition-all">Play Again</button>
                     </motion.div>
                  )}
               </AnimatePresence>
            </div>

            {/* Active Powerups UI row below board */}
            <div className="h-10 mt-6 flex justify-center items-center gap-3">
               <AnimatePresence>
                  {hasShield && (
                     <motion.div key="shield" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, scale:0.5}} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg text-xs font-bold border border-blue-200 dark:border-blue-800/50">
                        <Shield className="w-3.5 h-3.5" /> Shield Active
                     </motion.div>
                  )}
                  {activePowerUp.type && activePowerUp.expires > Date.now() && (
                     <motion.div key={activePowerUp.type} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, scale:0.5}} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded-lg text-xs font-bold border border-purple-200 dark:border-purple-800/50 capitalize">
                        <Sparkles className="w-3.5 h-3.5" /> {activePowerUp.type} Mode
                     </motion.div>
                  )}
               </AnimatePresence>
            </div>

          </div>


          {/* Right Column: Settings & Stats */}
          <div className="flex-1 w-full flex flex-col gap-5">
             
             {/* Stats Card */}
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-200 dark:border-zinc-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                   <Activity className="w-4 h-4 text-zinc-400" />
                   <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Game Stats</h2>
                </div>
                <div className="flex flex-col gap-3 text-sm">
                   <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800/50">
                      <span className="text-zinc-500 font-medium">Food Eaten</span>
                      <span className="font-bold">{foodEaten}</span>
                   </div>
                   <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800/50">
                      <span className="text-zinc-500 font-medium flex items-center gap-1.5"><Clock className="w-3.5 h-3.5"/> Time Survived</span>
                      <span className="font-bold">{formatTime(timeAlive)}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-zinc-500 font-medium flex items-center gap-1.5"><Zap className="w-3.5 h-3.5"/> Current Speed</span>
                      <span className={`font-bold ${currentSpeedText === 'EXTREME' ? 'text-rose-500 animate-pulse' : ''}`}>{currentSpeedText}</span>
                   </div>
                </div>
             </div>

             {/* Settings Card */}
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-200 dark:border-zinc-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                   <Settings className="w-4 h-4 text-zinc-400" />
                   <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Settings & Modes</h2>
                </div>
                
                <div className="flex flex-col gap-5">
                   {/* Mode Select */}
                   <div>
                     <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-zinc-500">Game Mode</label>
                     <select 
                       value={mode} 
                       onChange={(e) => { 
                          const newMode = e.target.value as GameMode;
                          setMode(newMode); 
                          startGame(newMode); 
                       }}
                       className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 outline-none font-semibold text-sm appearance-none cursor-pointer"
                     >
                       <option value="classic">Classic</option>
                       <option value="nowalls">No Walls (Wraparound)</option>
                       <option value="speedrun">Speed Run</option>
                       <option value="survival">Survival</option>
                       <option value="impossible">Impossible (Tiny Grid)</option>
                     </select>
                   </div>

                   {/* Difficulty Select */}
                   <div>
                     <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-zinc-500">Difficulty</label>
                     <div className="flex w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden p-1">
                        {(["easy", "medium", "hard", "nightmare"] as Difficulty[]).map(level => (
                           <button 
                             key={level}
                             onClick={() => { 
                                setDifficulty(level); 
                                startGame(); 
                             }}
                             className={`flex-1 py-1.5 text-[10px] sm:text-xs font-bold capitalize transition-all rounded-lg ${difficulty === level ? 'bg-white dark:bg-zinc-700 text-emerald-600 shadow-sm border border-zinc-200 dark:border-zinc-600' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'}`}
                           >
                             {level}
                           </button>
                        ))}
                     </div>
                   </div>
                </div>
             </div>

             {/* Cosmetics Card */}
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-200 dark:border-zinc-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                   <Palette className="w-4 h-4 text-zinc-400" />
                   <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Cosmetics</h2>
                </div>
                
                <label className="block text-[10px] font-bold uppercase tracking-wider mb-2 text-zinc-500">Snake Skin</label>
                <div className="flex flex-wrap gap-2 mb-4">
                   {(["classic", "neon", "cyber", "plasma", "gold", "custom"] as Skin[]).map(s => (
                     <button
                        key={s}
                        onClick={() => setSkin(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize border transition-all ${skin === s ? 'bg-zinc-900 text-white dark:bg-white dark:text-black border-transparent' : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400'}`}
                     >
                        {s}
                     </button>
                   ))}
                </div>

                 {skin === "custom" && (
                   <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="flex flex-col gap-2">
                      <label className="text-xs font-medium text-zinc-500">Image URL:</label>
                      <input 
                         type="text" 
                         placeholder="https://example.com/image.jpg"
                         value={customImageUrl} 
                         onChange={(e) => setCustomImageUrl(e.target.value)}
                         className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 outline-none font-semibold text-xs"
                      />
                   </motion.div>
                )}

                {/* Snake Preview Animation */}
                <div className="mt-5 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 overflow-hidden relative h-16 flex items-center shadow-inner">
                   <motion.div 
                      animate={{ x: [0, 80, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                      className="flex gap-1"
                   >
                     {[0, 1, 2, 3].map(i => (
                        <div 
                          key={`preview-${i}`} 
                          style={getSkinStyles(i, false)}
                          className={`w-6 h-6 rounded-sm ${i === 0 ? 'rounded-md scale-110 z-10' : ''}`}
                        >
                           {i === 0 && (
                             <div className="relative w-full h-full flex items-center justify-center rotate-90">
                               <div className="absolute right-0.5 top-0.5 w-[25%] h-[25%] bg-white rounded-full"><div className="w-1/2 h-1/2 bg-black rounded-full ml-auto mt-[1px]" /></div>
                               <div className="absolute right-0.5 bottom-0.5 w-[25%] h-[25%] bg-white rounded-full"><div className="w-1/2 h-1/2 bg-black rounded-full ml-auto mb-[1px]" /></div>
                             </div>
                           )}
                        </div>
                     ))}
                   </motion.div>
                </div>
             </div>

             {/* Mini Legend / Guide */}
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-200 dark:border-zinc-800 p-5">
                <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500 mb-3">Fruit Types</h2>
                <div className="grid grid-cols-2 gap-3">
                   <div className="flex items-center gap-2 text-xs font-medium">
                     <span className="text-lg">🍎</span> Normal (+1)
                   </div>
                   <div className="flex items-center gap-2 text-xs font-medium">
                     <span className="text-lg">⭐</span> Golden (+5)
                   </div>
                   <div className="flex items-center gap-2 text-xs font-medium">
                     <span className="text-lg">🌈</span> Rainbow (?)
                   </div>
                   <div className="flex items-center gap-2 text-xs font-medium">
                     <span className="text-lg">🎁</span> Mystery
                   </div>
                </div>
             </div>

          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
