"use client";

import { useState, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

type Disk = {
  id: string;
  size: number;
  color: string;
};

// Vibrant premium colors for disks
const DISK_COLORS = [
  "#f72585", "#7209b7", "#3a0ca3", "#4361ee", 
  "#4cc9f0", "#06d6a0", "#ffd166", "#ef476f"
];

export default function TowerOfHanoiPage() {
  const [diskCount, setDiskCount] = useState<number>(4);
  const [pegs, setPegs] = useState<Disk[][]>([[], [], []]);
  const [moves, setMoves] = useState<number>(0);
  const [selectedPeg, setSelectedPeg] = useState<number | null>(null);
  const [isWinner, setIsWinner] = useState(false);
  
  const minMoves = Math.pow(2, diskCount) - 1;

  // Initialize the game
  const initGame = useCallback((count: number) => {
    const initialDisks: Disk[] = [];
    for (let i = count; i > 0; i--) {
      initialDisks.push({
        id: `disk-${i}`,
        size: i,
        color: DISK_COLORS[(i - 1) % DISK_COLORS.length]
      });
    }
    setPegs([initialDisks, [], []]);
    setMoves(0);
    setSelectedPeg(null);
    setIsWinner(false);
  }, []);

  useEffect(() => {
    initGame(diskCount);
  }, [diskCount, initGame]);

  const handlePegClick = (pegIndex: number) => {
    if (isWinner) return;

    if (selectedPeg === null) {
      // Select a peg if it has disks
      if (pegs[pegIndex].length > 0) {
        setSelectedPeg(pegIndex);
      }
    } else {
      if (selectedPeg === pegIndex) {
        // Deselect
        setSelectedPeg(null);
      } else {
        // Try to move
        const sourcePeg = pegs[selectedPeg];
        const destPeg = pegs[pegIndex];
        
        const diskToMove = sourcePeg[sourcePeg.length - 1];
        const topDestDisk = destPeg[destPeg.length - 1];

        if (!topDestDisk || topDestDisk.size > diskToMove.size) {
          // Valid move
          const newPegs = [...pegs];
          newPegs[selectedPeg] = sourcePeg.slice(0, -1);
          newPegs[pegIndex] = [...destPeg, diskToMove];
          
          setPegs(newPegs);
          setMoves(m => m + 1);
          setSelectedPeg(null);

          // Check win condition
          if (pegIndex === 2 && newPegs[2].length === diskCount) {
            setIsWinner(true);
            confetti({ particleCount: 250, spread: 120, origin: { y: 0.5 } });
          }
        } else {
          // Invalid move - just deselect
          setSelectedPeg(null);
        }
      }
    }
  };

  return (
    <ToolLayout
      title="Tower of Hanoi"
      description="Solve the classic mathematical puzzle. Move the entire stack of disks to the last peg without ever placing a larger disk on a smaller one."
      slug="tower-of-hanoi"
      howToUse={[
        "The puzzle starts with disks stacked in order of size on the first peg, smallest at the top.",
        "Your objective is to move the entire stack to the last peg (the third peg).",
        "Click a peg to select its top disk (it will lift up slightly).",
        "Click another peg to move the selected disk to it.",
        "RULE 1: You can only move one disk at a time.",
        "RULE 2: You cannot place a larger disk on top of a smaller disk.",
        "Use the difficulty buttons above the board to change the number of disks!"
      ]}
      features={[
        "Adjustable Difficulty: Choose anywhere from 3 to 8 disks instantly.",
        "Fluid Animations: Disks slide smoothly from peg to peg using framer-motion.",
        "Move Counter: Tracks your total moves against the mathematical minimum required.",
        "Premium Visuals: Neon aesthetic paired with smooth interaction dynamics.",
        "Smart Interaction: Disks you select will levitate, showing you what you're holding."
      ]}
      faqs={[
        {
          question: "What is the minimum number of moves required?",
          answer: "The minimum number of moves required to solve a Tower of Hanoi puzzle is (2^n) - 1, where 'n' is the number of disks. For example, 3 disks take 7 moves, while 8 disks take 255 moves!"
        },
        {
          question: "Who invented the Tower of Hanoi?",
          answer: "The puzzle was invented by the French mathematician Édouard Lucas in 1883. It is often accompanied by a myth about a Hindu temple where priests are moving 64 golden disks. According to the legend, when they finish their work, the world will end (which would take about 585 billion years at one move per second)."
        }
      ]}
    >
      <div className="w-full flex justify-center py-10 min-h-[700px] overflow-hidden relative font-sans transition-colors duration-500 rounded-3xl shadow-xl bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
        
        <div className="flex flex-col items-center w-full max-w-[800px] px-4">
          
          {/* Header Row */}
          <div className="w-full flex flex-col md:flex-row justify-between items-center mb-8 gap-6 md:gap-0">
             
             <div className="flex flex-col items-center md:items-start gap-1">
               <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none select-none">
                 Tower of Hanoi
               </h1>
               <div className="text-sm font-semibold opacity-60">
                 Move all disks to the final peg
               </div>
             </div>
             
             <div className="flex items-center gap-6">
                <div className="flex flex-col items-end">
                   <span className="text-xs uppercase font-bold opacity-60 tracking-wider">Moves</span>
                   <div className="text-3xl font-black leading-none">
                      {moves} <span className="text-base font-bold opacity-40">/ {minMoves}</span>
                   </div>
                </div>
                
                <button 
                  onClick={() => initGame(diskCount)} 
                  className="font-bold p-3 sm:py-3 sm:px-5 rounded-[12px] transition-colors shadow-sm text-sm bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-80"
                >
                  <span className="hidden sm:inline">Restart</span>
                  <svg className="sm:hidden" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                </button>
             </div>
          </div>

          {/* Settings / Difficulty Row */}
          <div className="w-full max-w-[600px] bg-white dark:bg-zinc-800 p-2 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-2 mb-10">
             <span className="text-xs font-bold uppercase tracking-wider opacity-60 px-4 pt-2 sm:pt-0 sm:pr-0 shrink-0">Number of Disks</span>
             <div className="flex gap-1.5 p-1 w-full sm:w-auto overflow-x-auto no-scrollbar">
                {[3, 4, 5, 6, 7, 8].map(num => (
                  <button
                    key={`disk-btn-${num}`}
                    onClick={() => { if (diskCount !== num) setDiskCount(num); }}
                    className={`flex-1 sm:w-12 py-2 sm:py-2.5 rounded-xl font-bold transition-all text-sm
                      ${diskCount === num 
                        ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-md' 
                        : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600 dark:bg-zinc-900 dark:hover:bg-zinc-950 dark:text-zinc-400'
                      }`}
                  >
                    {num}
                  </button>
                ))}
             </div>
          </div>

          {/* Game Area */}
          <div className="w-full relative mt-4">
             <div className="flex justify-between items-end h-[350px] sm:h-[400px] w-full max-w-[700px] mx-auto px-2 relative">
                
                {pegs.map((peg, pegIndex) => (
                   <div 
                     key={`peg-${pegIndex}`}
                     onClick={() => handlePegClick(pegIndex)}
                     className={`flex flex-col-reverse items-center w-[30%] h-full relative cursor-pointer group`}
                   >
                      {/* Visual Peg (Pole) */}
                      <div className={`absolute bottom-0 w-3 sm:w-4 h-[80%] rounded-t-full transition-colors z-0 bg-zinc-300 group-hover:bg-zinc-400 dark:bg-zinc-700 dark:group-hover:bg-zinc-600 ${selectedPeg === pegIndex ? 'ring-4 ring-blue-500/50 ring-offset-2 ring-offset-transparent' : ''}`}></div>
                      
                      {/* Base platform for each peg */}
                      <div className={`absolute bottom-0 w-full h-4 sm:h-6 rounded-md z-0 transition-colors bg-zinc-400 dark:bg-zinc-600`}></div>

                      {/* Disks container */}
                      <div className="flex flex-col-reverse items-center w-full pb-4 sm:pb-6 z-10">
                         {peg.map((disk, diskIndex) => {
                            const isTopDisk = diskIndex === peg.length - 1;
                            const isSelected = selectedPeg === pegIndex && isTopDisk;
                            
                            // Width calculation based on disk size (min 35%, max 100%)
                            const widthPercent = 35 + (disk.size / diskCount) * 65;

                            return (
                               <motion.div
                                 key={disk.id}
                                 layoutId={disk.id}
                                 initial={{ opacity: 0, scale: 0.8 }}
                                 animate={{ 
                                    opacity: 1, 
                                    scale: 1,
                                    y: isSelected ? -30 : 0, // Levitate if selected
                                    transition: { type: "spring", stiffness: 400, damping: 25 }
                                 }}
                                 className={`h-6 sm:h-8 rounded-full shadow-md border-2 border-white/20 flex items-center justify-center mb-1`}
                                 style={{ 
                                    width: `${widthPercent}%`,
                                    backgroundColor: disk.color,
                                    zIndex: 20 + diskIndex
                                 }}
                               >
                                  {/* Optional: Show disk size number */}
                                  <span className="text-white font-bold text-xs opacity-80 select-none drop-shadow-md">
                                     {disk.size}
                                  </span>
                               </motion.div>
                            );
                         })}
                      </div>
                   </div>
                ))}
             </div>
          </div>

          {/* Win Overlay */}
          <AnimatePresence>
             {isWinner && (
                <motion.div 
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, y: -20 }}
                   className="absolute bottom-10 px-8 py-6 rounded-3xl shadow-2xl flex flex-col items-center gap-4 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 z-50"
                >
                   <div className="text-3xl font-black bg-gradient-to-r from-[#f72585] to-[#7209b7] bg-clip-text text-transparent">
                      Puzzle Solved!
                   </div>
                   <div className="font-medium opacity-80 text-center">
                      You completed it in {moves} moves.<br/>
                      {moves === minMoves ? 'Perfect score! Mathematical minimum.' : `You can do it in ${minMoves} moves.`}
                   </div>
                   <button 
                      onClick={() => initGame(diskCount)} 
                      className="mt-2 font-bold py-3 px-8 rounded-xl transition-transform hover:scale-105 shadow-md text-white bg-gradient-to-r from-[#f72585] to-[#7209b7]"
                   >
                      Play Again
                   </button>
                </motion.div>
             )}
          </AnimatePresence>

        </div>
      </div>
    </ToolLayout>
  );
}
