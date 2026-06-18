"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Play, RotateCcw, Trophy, Sparkles } from "lucide-react";

const COLORS: Record<string, string> = {
  red: "bg-[#ff2a5f] shadow-[inset_-3px_-3px_10px_rgba(0,0,0,0.3),_inset_3px_3px_10px_rgba(255,255,255,0.4)]",
  blue: "bg-[#00d0ff] shadow-[inset_-3px_-3px_10px_rgba(0,0,0,0.3),_inset_3px_3px_10px_rgba(255,255,255,0.4)]",
  green: "bg-[#00ff66] shadow-[inset_-3px_-3px_10px_rgba(0,0,0,0.3),_inset_3px_3px_10px_rgba(255,255,255,0.4)]",
  yellow: "bg-[#ffdd00] shadow-[inset_-3px_-3px_10px_rgba(0,0,0,0.3),_inset_3px_3px_10px_rgba(255,255,255,0.4)]",
  purple: "bg-[#bb00ff] shadow-[inset_-3px_-3px_10px_rgba(0,0,0,0.3),_inset_3px_3px_10px_rgba(255,255,255,0.4)]",
  orange: "bg-[#ff8800] shadow-[inset_-3px_-3px_10px_rgba(0,0,0,0.3),_inset_3px_3px_10px_rgba(255,255,255,0.4)]"
};

type Ball = {
  id: string;
  color: keyof typeof COLORS;
};

type Tube = Ball[];

function generateLevel(numColors: number): Tube[] {
  const colorKeys = Object.keys(COLORS).slice(0, numColors);
  
  let idCounter = 0;
  const tubes: Tube[] = colorKeys.map(c => [
    { id: `ball-${idCounter++}`, color: c },
    { id: `ball-${idCounter++}`, color: c },
    { id: `ball-${idCounter++}`, color: c },
    { id: `ball-${idCounter++}`, color: c }
  ]);
  tubes.push([], []); // 2 empty tubes
  
  // Scramble backwards
  const numScrambles = numColors * 50;
  for (let i = 0; i < numScrambles; i++) {
    const nonEmpty = tubes.map((t, idx) => ({t, idx})).filter(x => x.t.length > 0);
    const notFull = tubes.map((t, idx) => ({t, idx})).filter(x => x.t.length < 4);
    if (!nonEmpty.length || !notFull.length) continue;
    
    const src = nonEmpty[Math.floor(Math.random() * nonEmpty.length)];
    const validDests = notFull.filter(x => x.idx !== src.idx);
    if (!validDests.length) continue;
    const dest = validDests[Math.floor(Math.random() * validDests.length)];
    
    dest.t.push(src.t.pop()!);
  }
  return tubes;
}

export default function ColorSortPage() {
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [levelNumber, setLevelNumber] = useState(1);
  const [tubes, setTubes] = useState<Tube[]>([]);
  const [initialTubes, setInitialTubes] = useState<Tube[]>([]);
  const [selectedTubeIdx, setSelectedTubeIdx] = useState<number | null>(null);
  const [isWon, setIsWon] = useState(false);
  const [moves, setMoves] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  // Initialize Level
  useEffect(() => {
    let numColors = 4;
    if (difficulty === "Medium") numColors = 5;
    if (difficulty === "Hard") numColors = 7; // Max colors before UI wraps terribly

    const newTubes = generateLevel(numColors);
    
    // Deep copy for restart
    const copy = newTubes.map(t => [...t]);
    
    setTubes(newTubes);
    setInitialTubes(copy);
    setIsWon(false);
    setSelectedTubeIdx(null);
    setMoves(0);
  }, [levelNumber, difficulty]);

  // Check Win Condition
  useEffect(() => {
    if (tubes.length === 0) return;
    
    let completeTubes = 0;
    for (const t of tubes) {
      if (t.length === 0) {
        completeTubes++;
      } else if (t.length === 4) {
        // Check if all same color
        const firstColor = t[0].color;
        const allSame = t.every(b => b.color === firstColor);
        if (allSame) completeTubes++;
      }
    }
    
    if (completeTubes === tubes.length) {
      setIsWon(true);
    }
  }, [tubes]);

  const handleTubeClick = (idx: number) => {
    if (isWon) return;

    if (selectedTubeIdx === null) {
      // Select tube if it has balls
      if (tubes[idx].length > 0) {
        setSelectedTubeIdx(idx);
      }
    } else {
      if (selectedTubeIdx === idx) {
        // Deselect
        setSelectedTubeIdx(null);
        return;
      }

      const srcTube = tubes[selectedTubeIdx];
      const destTube = tubes[idx];

      const movingBall = srcTube[srcTube.length - 1];

      // Valid move?
      const isDestNotFull = destTube.length < 4;
      const isDestEmptyOrMatches = destTube.length === 0 || destTube[destTube.length - 1].color === movingBall.color;

      if (isDestNotFull && isDestEmptyOrMatches) {
        // Execute move
        const newTubes = [...tubes];
        newTubes[selectedTubeIdx] = [...srcTube.slice(0, -1)];
        newTubes[idx] = [...destTube, movingBall];
        
        setTubes(newTubes);
        setMoves(m => m + 1);
        setSelectedTubeIdx(null);
        setErrorMessage("");
      } else {
        // Invalid move
        if (!isDestNotFull) {
          setErrorMessage("Tube is full!");
        } else if (!isDestEmptyOrMatches) {
          setErrorMessage("Colors must match!");
        }
        
        setSelectedTubeIdx(null);
        
        // Clear error message after 2 seconds
        setTimeout(() => setErrorMessage(""), 2000);
      }
    }
  };

  const handleRestart = () => {
    setTubes(initialTubes.map(t => [...t]));
    setSelectedTubeIdx(null);
    setMoves(0);
    setIsWon(false);
  };

  const handleNextLevel = () => {
    setLevelNumber(l => l + 1);
  };

  return (
    <ToolLayout
      title="Color Sort Puzzle"
      description="Sort the vibrant neon balls so each glass tube contains only one color."
      slug="color-sort"
      howToUse={[
        "Tap a tube to pop up its top ball.",
        "Tap another tube to drop the ball into it.",
        "A ball can only be moved into an empty tube, or on top of a ball of the SAME color.",
        "Sort all balls by color to beat the level!"
      ]}
      features={[
        "Infinite Levels: Our algorithm generates endless unique puzzles.",
        "Progressive Difficulty: The game gets harder as you advance, introducing more colors and tubes.",
        "Physics Animations: Fluid, real-time physics when moving balls."
      ]}
      faqs={[]}
    >
      <div className="max-w-3xl mx-auto pb-20 flex flex-col items-center select-none">
        
        <div className="flex flex-col md:flex-row items-center justify-between w-full mb-8 px-4 gap-4 relative">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-widest text-zinc-800 dark:text-white">Puzzle #{levelNumber}</h2>
            <p className="text-sm font-bold text-zinc-400">Moves: {moves}</p>
          </div>

          <AnimatePresence>
            {errorMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute top-14 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg z-50"
              >
                {errorMessage}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 p-1.5 rounded-full border border-zinc-200 dark:border-zinc-700">
            {(["Easy", "Medium", "Hard"] as const).map(d => (
              <button 
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-5 py-1.5 rounded-full text-sm font-black uppercase tracking-wide transition-colors ${difficulty === d ? 'bg-white dark:bg-zinc-700 shadow-sm text-pink-500' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'}`}
              >
                {d}
              </button>
            ))}
          </div>

          <button 
            onClick={handleRestart}
            className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            title="Restart Level"
          >
            <RotateCcw className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
          </button>
        </div>

        {/* Game Board */}
        <div className="relative w-full min-h-[400px] flex items-center justify-start sm:justify-center overflow-x-auto pb-8 px-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <div className="flex flex-nowrap items-end gap-4 sm:gap-6 min-w-max mx-auto">
            {tubes.map((tube, tubeIdx) => (
              <div 
                key={tubeIdx}
                onClick={() => handleTubeClick(tubeIdx)}
                className="relative cursor-pointer group"
              >
                <div className="h-12 w-full" />

                {/* The Tube Glass */}
                <div className="relative w-16 h-56 rounded-b-full border-4 border-t-0 border-white/50 dark:border-white/20 bg-white/10 dark:bg-black/20 backdrop-blur-md shadow-xl flex flex-col-reverse items-center justify-start p-1.5 gap-1 transition-all duration-300">
                  
                  {/* Subtle rim highlight */}
                  <div className="absolute top-0 w-full h-1 bg-white/40 dark:bg-white/10" />

                  {/* The Balls */}
                  {tube.map((ball, ballIdx) => {
                    const isSelected = selectedTubeIdx === tubeIdx && ballIdx === tube.length - 1;
                    
                    return (
                      <motion.div 
                        layout
                        layoutId={ball.id}
                        key={ball.id}
                        initial={false}
                        animate={{ y: isSelected ? -70 : 0 }}
                        className={`w-12 h-12 rounded-full flex-shrink-0 ${COLORS[ball.color]} relative z-10`}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Win Overlay */}
          <AnimatePresence>
            {isWon && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/60 dark:bg-black/60 backdrop-blur-md rounded-3xl"
              >
                <motion.div 
                  initial={{ y: 50, scale: 0.9 }}
                  animate={{ y: 0, scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                  className="bg-white dark:bg-zinc-900 p-10 rounded-[3rem] text-center shadow-2xl border border-zinc-200 dark:border-zinc-800 max-w-sm w-full relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-pink-500/20 to-transparent pointer-events-none" />
                  
                  <div className="w-20 h-20 bg-pink-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(236,72,153,0.5)]">
                    <Trophy className="w-10 h-10 text-white" />
                  </div>

                  <h2 className="text-3xl font-black text-zinc-800 dark:text-white mb-2 uppercase tracking-widest">Victory!</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 font-medium mb-8">You sorted {difficulty} Mode in <span className="text-pink-500 font-black">{moves}</span> moves.</p>
                  
                  <button 
                    onClick={handleNextLevel}
                    className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 w-full py-4 rounded-full font-black text-lg uppercase tracking-wider shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center justify-center gap-3 group"
                  >
                    Next Puzzle 
                    <Sparkles className="w-5 h-5 text-pink-500 group-hover:rotate-12 transition-transform" />
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </ToolLayout>
  );
}
