"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

type Tile = {
  id: string;
  value: number;
  row: number;
  col: number;
};

type Powerups = {
  undo: number;
  swap: number;
  delete: number;
};

type GameState = {
  tiles: Tile[];
  score: number;
  powerups: Powerups;
};

const getEmptyCells = (tiles: Tile[]) => {
  const cells: { row: number; col: number }[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!tiles.find((t) => t.row === r && t.col === c)) {
        cells.push({ row: r, col: c });
      }
    }
  }
  return cells;
};

const TILE_COLORS: Record<number, { bg: string; text: string }> = {
  2: { bg: "#eee4da", text: "#776e65" },
  4: { bg: "#ede0c8", text: "#776e65" },
  8: { bg: "#f2b179", text: "#f9f6f2" },
  16: { bg: "#f59563", text: "#f9f6f2" },
  32: { bg: "#f67c5f", text: "#f9f6f2" },
  64: { bg: "#f65e3b", text: "#f9f6f2" },
  128: { bg: "#edcf72", text: "#f9f6f2" },
  256: { bg: "#edcc61", text: "#f9f6f2" },
  512: { bg: "#edc850", text: "#f9f6f2" },
  1024: { bg: "#edc53f", text: "#f9f6f2" },
  2048: { bg: "#edc22e", text: "#f9f6f2" },
};

const PLUS_TILE_COLORS: Record<number, { bg: string; text: string }> = {
  2: { bg: "#4a4e69", text: "#f2e9e4" },
  4: { bg: "#22223b", text: "#f2e9e4" },
  8: { bg: "#c9184a", text: "#fff" },
  16: { bg: "#ff4d6d", text: "#fff" },
  32: { bg: "#ff758f", text: "#fff" },
  64: { bg: "#ff8fa3", text: "#fff" },
  128: { bg: "#b5179e", text: "#fff" },
  256: { bg: "#7209b7", text: "#fff" },
  512: { bg: "#560bad", text: "#fff" },
  1024: { bg: "#4361ee", text: "#fff" },
  2048: { bg: "#4cc9f0", text: "#fff" },
};

type GameMode = 'standard' | 'classic' | 'plus';

export default function Game2048Page() {
  const [mode, setMode] = useState<GameMode>('standard');
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [score, setScore] = useState(0);
  const [bestScores, setBestScores] = useState<Record<GameMode, number>>({ standard: 0, classic: 0, plus: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [hasContinued, setHasContinued] = useState(false);

  // Power-ups state
  const [powerups, setPowerups] = useState<Powerups>({ undo: 2, swap: 1, delete: 0 });
  const [unlocked128, setUnlocked128] = useState(false);
  const [unlocked256, setUnlocked256] = useState(false);
  const [unlocked512, setUnlocked512] = useState(false);
  
  const [history, setHistory] = useState<GameState[]>([]);

  // Action states
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapFirstTileId, setSwapFirstTileId] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  
  // UI states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    const savedBest = localStorage.getItem("kaizer_2048_bests_v3");
    if (savedBest) {
      try {
        setBestScores(JSON.parse(savedBest));
      } catch (e) {}
    }
    
    const hasSeenTutorial = localStorage.getItem("kaizer_2048_tutorial_v3");
    if (!hasSeenTutorial) {
       setShowTutorial(true);
    }

    resetGame(mode);
  }, []);

  const spawnTile = (currentTiles: Tile[]): Tile[] => {
    const emptyCells = getEmptyCells(currentTiles);
    if (emptyCells.length === 0) return currentTiles;
    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const value = Math.random() < 0.9 ? 2 : 4;
    return [
      ...currentTiles,
      {
        id: Math.random().toString(36).substring(2, 9),
        value,
        row: randomCell.row,
        col: randomCell.col,
      },
    ];
  };

  const resetGame = (newMode: GameMode = mode) => {
    setMode(newMode);
    let initialTiles = spawnTile([]);
    initialTiles = spawnTile(initialTiles);
    setTiles(initialTiles);
    setScore(0);
    setGameOver(false);
    setWon(false);
    setHasContinued(false);
    
    setPowerups({ undo: 2, swap: 1, delete: 0 });
    setUnlocked128(false);
    setUnlocked256(false);
    setUnlocked512(false);
    
    setIsSwapping(false);
    setSwapFirstTileId(null);
    setDeleteModalOpen(false);
    setHistory([]);
  };

  const handleMove = useCallback((direction: "up" | "down" | "left" | "right") => {
    if (gameOver || (won && !hasContinued) || isSwapping || deleteModalOpen) return;

    setTiles((prevTiles) => {
      let moved = false;
      let newScore = score;
      let highestVal = 0;
      
      const grid: (Tile | null)[][] = Array(4).fill(null).map(() => Array(4).fill(null));
      prevTiles.forEach(t => { 
        grid[t.row][t.col] = t; 
        if (t.value > highestVal) highestVal = t.value;
      });

      const newTiles: Tile[] = [];
      const mergedIds = new Set<string>();

      const traverse = (r: number, c: number, dr: number, dc: number) => {
        let currR = r;
        let currC = c;
        const tile = grid[r][c];
        if (!tile) return;

        let nextR = currR + dr;
        let nextC = currC + dc;
        
        while (nextR >= 0 && nextR < 4 && nextC >= 0 && nextC < 4) {
          const nextTile = grid[nextR][nextC];
          
          if (!nextTile) {
            grid[nextR][nextC] = grid[currR][currC];
            grid[currR][currC] = null;
            currR = nextR;
            currC = nextC;
            moved = true;
          } else if (nextTile.value === tile.value && !mergedIds.has(nextTile.id) && !mergedIds.has(tile.id)) {
            grid[currR][currC] = null;
            const mergedTile = {
              id: nextTile.id,
              value: tile.value * 2,
              row: nextR,
              col: nextC
            };
            grid[nextR][nextC] = mergedTile;
            mergedIds.add(mergedTile.id);
            newScore += mergedTile.value;
            moved = true;
            
            if (mergedTile.value > highestVal) highestVal = mergedTile.value;
            
            if (mergedTile.value === 2048 && !won) {
              setWon(true);
              confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 } });
            }
            break;
          } else {
             break;
          }
          
          nextR = currR + dr;
          nextC = currC + dc;
        }
      };

      if (direction === "left") {
        for (let c = 1; c < 4; c++) {
          for (let r = 0; r < 4; r++) traverse(r, c, 0, -1);
        }
      } else if (direction === "right") {
        for (let c = 2; c >= 0; c--) {
          for (let r = 0; r < 4; r++) traverse(r, c, 0, 1);
        }
      } else if (direction === "up") {
        for (let r = 1; r < 4; r++) {
          for (let c = 0; c < 4; c++) traverse(r, c, -1, 0);
        }
      } else if (direction === "down") {
        for (let r = 2; r >= 0; r--) {
          for (let c = 0; c < 4; c++) traverse(r, c, 1, 0);
        }
      }

      if (!moved) return prevTiles;

      // Save history BEFORE updating if not classic mode
      if (mode !== 'classic') {
         setHistory(prev => {
            const newHistory = [...prev, { tiles: JSON.parse(JSON.stringify(prevTiles)), score, powerups: { ...powerups } }];
            // keep a long history just in case, or cap at 20
            if (newHistory.length > 20) newHistory.shift();
            return newHistory;
         });
      }

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c]) {
             newTiles.push({ ...grid[r][c]!, row: r, col: c });
          }
        }
      }

      let newPowerups = { ...powerups };
      
      if (mode !== 'classic') {
         if (highestVal >= 128 && !unlocked128) {
            setUnlocked128(true);
            newPowerups.undo = Math.min(newPowerups.undo + 1, 2);
         }
         if (highestVal >= 256 && !unlocked256) {
            setUnlocked256(true);
            newPowerups.swap = Math.min(newPowerups.swap + 1, 2);
         }
         if (highestVal >= 512 && !unlocked512) {
            setUnlocked512(true);
            newPowerups.delete = Math.min(newPowerups.delete + 1, 2);
         }
         setPowerups(newPowerups);
      }

      setScore(newScore);
      setBestScores(prev => {
        if (newScore > prev[mode]) {
           const newBests = { ...prev, [mode]: newScore };
           localStorage.setItem("kaizer_2048_bests_v3", JSON.stringify(newBests));
           return newBests;
        }
        return prev;
      });

      const updatedTiles = spawnTile(newTiles);
      
      if (getEmptyCells(updatedTiles).length === 0) {
         let canMove = false;
         for (let r = 0; r < 4; r++) {
           for (let c = 0; c < 4; c++) {
             const t = updatedTiles.find(x => x.row === r && x.col === c);
             if (!t) continue;
             if (
               (r < 3 && updatedTiles.find(x => x.row === r + 1 && x.col === c)?.value === t.value) ||
               (c < 3 && updatedTiles.find(x => x.row === r && x.col === c + 1)?.value === t.value)
             ) {
               canMove = true;
               break;
             }
           }
         }
         if (!canMove) {
            // Give them a chance if they have powerups in standard/plus
            if (mode === 'classic' || (newPowerups.undo === 0 && newPowerups.swap === 0 && newPowerups.delete === 0)) {
               setGameOver(true);
            }
         }
      }

      return updatedTiles;
    });
  }, [score, mode, gameOver, won, hasContinued, isSwapping, deleteModalOpen, powerups, unlocked128, unlocked256, unlocked512]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }
      if (showTutorial || isDrawerOpen || deleteModalOpen) return;
      
      switch (e.key) {
        case "ArrowUp": handleMove("up"); break;
        case "ArrowDown": handleMove("down"); break;
        case "ArrowLeft": handleMove("left"); break;
        case "ArrowRight": handleMove("right"); break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleMove, showTutorial, isDrawerOpen, deleteModalOpen]);

  const [touchStart, setTouchStart] = useState<{ x: number, y: number } | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart || showTutorial || isSwapping || deleteModalOpen || isDrawerOpen) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
       handleMove(dx > 0 ? "right" : "left");
    } else if (Math.abs(dy) > 30) {
       handleMove(dy > 0 ? "down" : "up");
    }
    setTouchStart(null);
  };

  // ---------------------------------
  // Powerup Mechanics
  // ---------------------------------

  const handleUndo = () => {
     if (powerups.undo <= 0 || history.length === 0 || isSwapping || mode === 'classic') return;
     const lastState = history[history.length - 1];
     setTiles(lastState.tiles);
     setScore(lastState.score);
     setPowerups({ ...lastState.powerups, undo: powerups.undo - 1 }); // consume 1 undo
     setHistory(prev => prev.slice(0, -1));
     setGameOver(false);
  };

  const handleSwapClick = () => {
     if (powerups.swap <= 0 || mode === 'classic') return;
     setIsSwapping(!isSwapping);
     setSwapFirstTileId(null);
  };

  const handleDeleteClick = () => {
     if (powerups.delete <= 0 || mode === 'classic') return;
     setDeleteModalOpen(true);
  };

  const onTileClick = (id: string) => {
     if (!isSwapping) return;
     
     if (!swapFirstTileId) {
        setSwapFirstTileId(id);
     } else {
        if (swapFirstTileId === id) {
           setSwapFirstTileId(null); // deselect
           return;
        }
        
        // Execute Swap
        setTiles(prev => {
           const newTiles = prev.map(t => ({ ...t }));
           const tile1Idx = newTiles.findIndex(t => t.id === swapFirstTileId);
           const tile2Idx = newTiles.findIndex(t => t.id === id);
           
           if (tile1Idx !== -1 && tile2Idx !== -1) {
              const tempRow = newTiles[tile1Idx].row;
              const tempCol = newTiles[tile1Idx].col;
              newTiles[tile1Idx].row = newTiles[tile2Idx].row;
              newTiles[tile1Idx].col = newTiles[tile2Idx].col;
              newTiles[tile2Idx].row = tempRow;
              newTiles[tile2Idx].col = tempCol;
           }
           return newTiles;
        });
        
        setPowerups(prev => ({ ...prev, swap: prev.swap - 1 }));
        setIsSwapping(false);
        setSwapFirstTileId(null);
        setGameOver(false);
     }
  };

  const executeDeleteByNumber = (value: number) => {
     setTiles(prev => prev.filter(t => t.value !== value));
     setPowerups(prev => ({ ...prev, delete: prev.delete - 1 }));
     setDeleteModalOpen(false);
     setGameOver(false);
  };

  const closeTutorial = () => {
     setShowTutorial(false);
     localStorage.setItem("kaizer_2048_tutorial_v3", "true");
  };

  const getTileStyle = (value: number) => {
    if (mode === 'plus') {
       if (value > 2048) return { bg: "#f72585", text: "#fff" };
       return PLUS_TILE_COLORS[value] || { bg: "#4a4e69", text: "#f2e9e4" };
    } else {
       if (value > 2048) return { bg: "#3c3a32", text: "#f9f6f2" };
       return TILE_COLORS[value] || { bg: "#eee4da", text: "#776e65" };
    }
  };

  // Get unique values currently on board for the delete modal
  const uniqueValuesOnBoard = useMemo(() => {
     const vals = new Set(tiles.map(t => t.value));
     return Array.from(vals).sort((a, b) => a - b);
  }, [tiles]);

  const isDark = mode === 'plus';

  return (
    <ToolLayout
      title="2048 Premium"
      description="Play the sleekest, most beautiful version of the classic 2048 puzzle game online."
      slug="2048-game"
      howToUse={[
        "Select Your Mode: Use the hamburger menu in the top left to switch between Standard (with power-ups), Classic (the pure original game), and Plus (a sleek dark theme).",
        "Move the Tiles: Use your Arrow Keys (Up, Down, Left, Right) on a keyboard, or swipe your screen on mobile devices, to slide all tiles in that direction.",
        "Merge Numbers: When two tiles bearing the same number touch while sliding, they merge into a single tile with double the value (e.g., two '2' tiles become one '4' tile).",
        "Unlock Power-ups: In Standard or Plus mode, merging larger tiles unlocks powerful abilities. A 128 tile gives you an Undo. A 256 tile gives you a Swap. A 512 tile allows you to Delete all tiles of a certain number.",
        "Use Power-ups: Click the Undo button to revert a fatal mistake. Click the Swap button, then click two different tiles to instantly trade their positions. Click the Delete button, then select a number to wipe all matching tiles off the board.",
        "Win the Game: Keep merging tiles until you create the mythical 2048 tile! Once you achieve this, you can choose to 'Keep Going' to chase an endless high score."
      ]}
      features={[
        "Multiple Game Modes: Enjoy Classic 2048, or try our modern Standard and Plus modes which introduce strategic power-ups to help you survive longer.",
        "Stunning Premium UI: A flawless, distraction-free interface matching the original game's beloved aesthetic, completely optimized for both desktop and mobile.",
        "Fluid Animations: Every tile slide, merge pop, and power-up action is fully animated at 60fps using Framer Motion.",
        "Strategic Power-up System: Don't just rely on luck. Earn and strategically deploy Undo, Swap, and Delete charges to save yourself when the board is nearly full.",
        "Persistent High Scores: Your best score is saved locally per game mode, so you can always come back and try to beat your personal record.",
        "100% Client-Side & Offline: The game runs entirely in your browser. Once loaded, you can play it endlessly without an internet connection."
      ]}
      faqs={[
        {
          question: "How do I win 2048?",
          answer: "You win by strategically sliding and combining tiles until you merge two 1024 tiles to create a single 2048 tile. The best strategy is to keep your highest value tile trapped in one of the corners of the board."
        },
        {
          question: "How do the Power-ups recharge?",
          answer: "In Standard and Plus modes, reaching specific tile milestones in a single session grants you more power-up uses. Merging a 128 tile adds an Undo. A 256 tile adds a Swap. A 512 tile adds a Delete Number charge. You can hold a maximum of 2 charges per power-up."
        },
        {
          question: "What does the Swap power-up do?",
          answer: "The Swap power-up allows you to trade the physical positions of any two tiles on the board. This is incredibly useful if a small tile gets stuck between two large tiles, preventing them from merging."
        },
        {
          question: "What does the Delete power-up do?",
          answer: "The Delete power-up is the ultimate board-clearer. When activated, you select a specific number (like 2 or 4), and EVERY single tile on the board with that number is instantly destroyed, freeing up massive amounts of space."
        },
        {
          question: "Can I use power-ups in Classic Mode?",
          answer: "No. Classic mode strictly adheres to the original 2048 rules. There are no power-ups, no undos, and no second chances. It relies entirely on your raw skill and strategy."
        },
        {
          question: "Is there a limit to how high I can score?",
          answer: "Theoretically, no! Even after you 'win' by creating the 2048 tile, you can click 'Keep Going' to continue merging tiles into 4096, 8192, and beyond, until the board is completely gridlocked."
        }
      ]}
    >
      <div className={`w-full flex justify-center py-10 min-h-[700px] overflow-hidden relative font-sans transition-colors duration-500 rounded-3xl shadow-xl ${isDark ? 'bg-[#202020] text-[#f2e9e4]' : 'bg-[#fbf8f1] text-[#776e65]'}`}>
        
        {/* Hamburger Drawer */}
        <div 
          className={`absolute inset-y-0 left-0 w-[280px] z-50 transform transition-transform duration-300 ease-in-out flex flex-col p-6 shadow-2xl ${isDrawerOpen ? 'translate-x-0' : '-translate-x-full'} ${isDark ? 'bg-[#333333]' : 'bg-[#eee4da]'}`}
        >
           <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-extrabold tracking-tight">Menu</h2>
              <button onClick={() => setIsDrawerOpen(false)} className="hover:opacity-70">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
           </div>
           
           <div className="flex flex-col gap-4">
              <button 
                 onClick={() => { resetGame('standard'); setIsDrawerOpen(false); }}
                 className={`text-left px-5 py-4 rounded-xl font-bold text-lg transition-colors shadow-sm ${mode === 'standard' ? (isDark ? 'bg-[#f72585] text-white' : 'bg-[#8f7a66] text-white') : (isDark ? 'bg-[#222222] hover:bg-[#444]' : 'bg-[#fbf8f1] hover:bg-white')}`}
              >
                 Standard<br/>
                 <span className="text-xs font-normal opacity-80">Main mode with powerups</span>
              </button>
              
              <button 
                 onClick={() => { resetGame('classic'); setIsDrawerOpen(false); }}
                 className={`text-left px-5 py-4 rounded-xl font-bold text-lg transition-colors shadow-sm ${mode === 'classic' ? (isDark ? 'bg-[#f72585] text-white' : 'bg-[#8f7a66] text-white') : (isDark ? 'bg-[#222222] hover:bg-[#444]' : 'bg-[#fbf8f1] hover:bg-white')}`}
              >
                 Classic<br/>
                 <span className="text-xs font-normal opacity-80">Original rules. No powerups.</span>
              </button>
              
              <button 
                 onClick={() => { resetGame('plus'); setIsDrawerOpen(false); }}
                 className={`text-left px-5 py-4 rounded-xl font-bold text-lg transition-colors shadow-sm ${mode === 'plus' ? (isDark ? 'bg-[#f72585] text-white' : 'bg-[#8f7a66] text-white') : (isDark ? 'bg-[#222222] hover:bg-[#444]' : 'bg-[#fbf8f1] hover:bg-white')}`}
              >
                 Plus<br/>
                 <span className="text-xs font-normal opacity-80">Dark board & neon theme</span>
              </button>

              <button 
                 onClick={() => { setShowTutorial(true); setIsDrawerOpen(false); }}
                 className={`text-left px-5 py-4 rounded-xl font-bold text-lg transition-colors shadow-sm mt-8 ${isDark ? 'bg-[#222222] hover:bg-[#444]' : 'bg-[#fbf8f1] hover:bg-white'}`}
              >
                 Tutorial<br/>
                 <span className="text-xs font-normal opacity-80">Learn swiping and merging</span>
              </button>
           </div>
        </div>

        {/* Drawer Backdrop */}
        {isDrawerOpen && (
           <div 
             onClick={() => setIsDrawerOpen(false)}
             className="absolute inset-0 bg-black/40 z-40 backdrop-blur-sm"
           />
        )}


        <div className={`flex flex-col items-center w-full max-w-[500px] px-4 transition-opacity duration-300 ${isDrawerOpen ? 'opacity-30' : 'opacity-100'}`}>
          
          {/* Header Row */}
          <div className="w-full flex justify-between items-start mb-10">
             
             {/* Left: Icon & Title */}
             <div className="flex items-center gap-3 pt-1">
               <button onClick={() => setIsDrawerOpen(true)} className="hover:opacity-70 transition-opacity">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
               </button>
               <h1 className="text-5xl sm:text-[56px] font-extrabold tracking-tight leading-none select-none">
                 2048
               </h1>
             </div>
             
             {/* Right: Scores & Actions */}
             <div className="flex flex-col items-end gap-3">
               {/* Score Pills */}
               <div className="flex gap-2">
                 <div className={`rounded-xl px-4 py-1.5 flex flex-col items-center min-w-[70px] ${isDark ? 'bg-[#333]' : 'bg-[#eee4da]'}`}>
                   <span className={`text-[10px] font-bold uppercase tracking-widest leading-tight ${isDark ? 'text-[#888]' : 'text-[#8f7a66]'}`}>Score</span>
                   <span className="font-bold text-xl leading-tight">{score}</span>
                 </div>
                 <div className={`border-[2.5px] rounded-xl px-4 py-1.5 flex flex-col items-center min-w-[70px] ${isDark ? 'border-[#333]' : 'border-[#eee4da]'}`}>
                   <span className={`text-[10px] font-bold uppercase tracking-widest leading-tight ${isDark ? 'text-[#888]' : 'text-[#8f7a66]'}`}>Best</span>
                   <span className="font-bold text-xl leading-tight">{bestScores[mode]}</span>
                 </div>
               </div>
               
               {/* Actions */}
               <div className="flex items-center gap-4 mt-1">
                 <button className={`text-sm font-semibold hover:opacity-70 transition-opacity ${isDark ? 'text-[#aaa]' : 'text-[#8f7a66]'}`}>
                   Give Feedback
                 </button>
                 <button 
                   onClick={() => resetGame()}
                   className={`font-bold py-2.5 px-5 rounded-[10px] transition-colors shadow-sm text-[15px] ${isDark ? 'bg-[#4cc9f0] text-[#1a1a1a] hover:bg-[#3baac9]' : 'bg-[#8f7a66] hover:bg-[#9f8b77] text-[#f9f6f2]'}`}
                 >
                   New Game
                 </button>
               </div>
             </div>

          </div>

          {/* Game Board container */}
          <div 
             className={`w-full aspect-square rounded-[20px] p-3 sm:p-4 relative touch-none shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] transition-colors duration-500 ${isDark ? 'bg-[#2b2b2b]' : 'bg-[#bbada0]'} ${isSwapping ? 'ring-4 ring-warning ring-offset-4 ring-offset-background' : ''}`}
             onTouchStart={handleTouchStart}
             onTouchEnd={handleTouchEnd}
          >
            {/* Background Grid Cells */}
            <div className="grid grid-cols-4 grid-rows-4 gap-3 sm:gap-4 w-full h-full">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={`bg-${i}`} className={`rounded-[14px] w-full h-full transition-colors duration-500 ${isDark ? 'bg-[#3b3b3b]' : 'bg-[#cdc1b4]'}`}></div>
              ))}
            </div>

            {/* Foreground Tiles */}
            <div className="absolute top-0 left-0 w-full h-full p-3 sm:p-4 pointer-events-none">
              {tiles.map((tile) => {
                const style = getTileStyle(tile.value);
                const isLarge = tile.value > 100;
                const isHuge = tile.value > 1000;
                
                const left = `${tile.col * 25}%`;
                const top = `${tile.row * 25}%`;
                const isSwapSelected = isSwapping && swapFirstTileId === tile.id;

                return (
                  <motion.div
                    key={tile.id}
                    layout
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className={`absolute w-[25%] h-[25%] p-1.5 sm:p-2 ${isSwapping ? 'pointer-events-auto cursor-pointer z-20' : 'pointer-events-none'}`}
                    style={{ top, left }}
                    onClick={() => onTileClick(tile.id)}
                  >
                    <div 
                      className={`w-full h-full rounded-[14px] flex items-center justify-center font-bold transition-all duration-200 ${isSwapSelected ? 'scale-110 shadow-xl ring-4 ring-white' : isSwapping ? 'hover:scale-105 shadow-md' : ''}`}
                      style={{ backgroundColor: style.bg, color: style.text }}
                    >
                      <span className={`${isHuge ? 'text-3xl sm:text-[40px]' : isLarge ? 'text-4xl sm:text-[48px]' : 'text-[44px] sm:text-[54px]'} tracking-tighter`}>
                        {tile.value}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Overlays */}
            <AnimatePresence>
              {gameOver && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`absolute inset-0 z-30 rounded-[20px] flex flex-col items-center justify-center backdrop-blur-[2px] ${isDark ? 'bg-[#1a1a1a]/80' : 'bg-[#eee4da]/70'}`}
                >
                  <h3 className="text-[56px] font-extrabold mb-4">Game Over!</h3>
                  <button 
                     onClick={() => resetGame()}
                     className={`font-bold py-3.5 px-10 rounded-[10px] shadow-md pointer-events-auto transition-colors text-lg ${isDark ? 'bg-[#4cc9f0] text-[#1a1a1a]' : 'bg-[#8f7a66] text-[#f9f6f2] hover:bg-[#9f8b77]'}`}
                  >
                    Try Again
                  </button>
                </motion.div>
              )}
              
              {won && !hasContinued && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`absolute inset-0 z-30 rounded-[20px] flex flex-col items-center justify-center backdrop-blur-sm ${isDark ? 'bg-[#4cc9f0]/40' : 'bg-[#edc22e]/40'}`}
                >
                  <h3 className="text-white drop-shadow-md text-[64px] font-extrabold mb-4 tracking-tighter">You Win!</h3>
                  <div className="flex gap-4 pointer-events-auto">
                     <button 
                       onClick={() => setHasContinued(true)}
                       className="bg-transparent border-[3px] border-white text-white font-bold py-3.5 px-8 rounded-[10px] hover:bg-white/20 transition-colors shadow-sm text-lg"
                     >
                       Keep Going
                     </button>
                     <button 
                       onClick={() => resetGame()}
                       className={`font-bold py-3.5 px-10 rounded-[10px] shadow-md transition-colors text-lg ${isDark ? 'bg-white text-[#4cc9f0]' : 'bg-[#8f7a66] text-[#f9f6f2] hover:bg-[#9f8b77]'}`}
                    >
                      New Game
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Tutorial Overlay */}
              {showTutorial && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/80 backdrop-blur-sm z-40 rounded-[20px] flex flex-col items-center justify-center p-8 text-center text-white"
                >
                  <h3 className="text-3xl font-bold mb-4 text-[#edc22e]">How to Play</h3>
                  <p className="mb-8 opacity-90 text-lg leading-relaxed">
                    Swipe <span className="font-bold text-[#edc22e]">Up, Down, Left, or Right</span> (or use arrow keys) to move tiles. 
                    <br/><br/>
                    Tiles with the same number merge into one! Reach 2048 to win.
                  </p>
                  <button 
                     onClick={closeTutorial}
                     className="bg-[#edc22e] text-[#776e65] font-extrabold py-4 px-10 rounded-[10px] shadow-xl pointer-events-auto hover:opacity-90 transition-opacity text-xl"
                  >
                    Got it!
                  </button>
                </motion.div>
              )}
              
              {/* Delete By Number Modal Overlay inside board */}
              {deleteModalOpen && (
                 <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`absolute inset-0 z-40 rounded-[20px] flex flex-col items-center justify-center backdrop-blur-md p-6 ${isDark ? 'bg-black/60' : 'bg-white/60'}`}
                >
                  <h3 className="text-2xl font-extrabold mb-2">Delete Tiles by Number</h3>
                  <p className="mb-6 opacity-80 text-center font-medium">Select a number to permanently delete ALL matching tiles from the board.</p>
                  
                  <div className="flex flex-wrap justify-center gap-3 mb-6">
                     {uniqueValuesOnBoard.length === 0 ? (
                        <p>No tiles to delete!</p>
                     ) : (
                        uniqueValuesOnBoard.map(val => {
                           const style = getTileStyle(val);
                           return (
                              <button 
                                key={`del-${val}`}
                                onClick={() => executeDeleteByNumber(val)}
                                className="w-16 h-16 rounded-[10px] flex items-center justify-center font-bold text-2xl shadow-md hover:scale-110 transition-transform"
                                style={{ backgroundColor: style.bg, color: style.text }}
                              >
                                {val}
                              </button>
                           );
                        })
                     )}
                  </div>
                  
                  <button 
                     onClick={() => setDeleteModalOpen(false)}
                     className={`font-bold py-2.5 px-8 rounded-[10px] transition-colors ${isDark ? 'bg-[#444] text-white hover:bg-[#555]' : 'bg-[#a69788] text-white hover:bg-[#8f7a66]'}`}
                  >
                    Cancel
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Power-ups Pill */}
          {mode !== 'classic' && (
             <div className={`mt-10 rounded-[24px] p-3 flex gap-4 items-center shadow-sm transition-colors duration-500 ${isDark ? 'bg-[#333]' : 'bg-[#e4dacb] bg-opacity-60'}`}>
                
                {/* Undo Button */}
                <div className="flex flex-col items-center gap-2 relative group cursor-pointer">
                  <button 
                    onClick={handleUndo}
                    disabled={powerups.undo <= 0 || history.length === 0 || isSwapping}
                    className={`w-14 h-14 rounded-[14px] flex items-center justify-center transition-colors ${powerups.undo > 0 && history.length > 0 && !isSwapping ? (isDark ? 'bg-[#4cc9f0] text-[#1a1a1a] hover:opacity-80' : 'bg-[#bbada0] text-[#f9f6f2] hover:bg-[#a69788]') : (isDark ? 'bg-[#444] text-[#666] cursor-not-allowed' : 'bg-[#d8cfc4] text-[#a69788] cursor-not-allowed')}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>
                  </button>
                  <div className="flex gap-1.5">
                    <div className={`w-3.5 h-1.5 rounded-full ${powerups.undo >= 1 ? (isDark ? 'bg-[#4cc9f0]' : 'bg-[#a69788]') : (isDark ? 'bg-[#444]' : 'bg-[#d8cfc4]')}`}></div>
                    <div className={`w-3.5 h-1.5 rounded-full ${powerups.undo >= 2 ? (isDark ? 'bg-[#4cc9f0]' : 'bg-[#a69788]') : (isDark ? 'bg-[#444]' : 'bg-[#d8cfc4]')}`}></div>
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-3 hidden group-hover:flex flex-col items-center pointer-events-none w-[200px] z-50">
                     <div className={`text-xs p-2 rounded-lg text-center shadow-xl ${isDark ? 'bg-[#222] text-white border border-[#444]' : 'bg-white text-[#776e65] border border-[#eee4da]'}`}>
                        <div className="font-bold mb-1">UNDO – {powerups.undo} uses left</div>
                        <div className="opacity-80">Make a 128 tile to get more uses</div>
                     </div>
                     <div className={`w-3 h-3 rotate-45 -mt-1.5 ${isDark ? 'bg-[#222] border-r border-b border-[#444]' : 'bg-white border-r border-b border-[#eee4da]'}`}></div>
                  </div>
                </div>

                {/* Swap Two Tiles Button */}
                <div className="flex flex-col items-center gap-2 relative group cursor-pointer">
                  <button 
                    onClick={handleSwapClick}
                    disabled={powerups.swap <= 0}
                    className={`w-14 h-14 rounded-[14px] flex items-center justify-center transition-all ${isSwapping ? (isDark ? 'bg-[#f72585] text-white shadow-lg animate-pulse scale-105' : 'bg-[#ca4754] text-white shadow-lg animate-pulse scale-105') : powerups.swap > 0 ? (isDark ? 'bg-[#560bad] text-white hover:opacity-80' : 'bg-[#bbada0] text-[#f9f6f2] hover:bg-[#a69788]') : (isDark ? 'bg-[#444] text-[#666] cursor-not-allowed' : 'bg-[#d8cfc4] text-[#a69788] cursor-not-allowed')}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>
                  </button>
                  <div className="flex gap-1.5">
                    <div className={`w-3.5 h-1.5 rounded-full ${powerups.swap >= 1 ? (isDark ? 'bg-[#560bad]' : 'bg-[#a69788]') : (isDark ? 'bg-[#444]' : 'bg-[#d8cfc4]')}`}></div>
                    <div className={`w-3.5 h-1.5 rounded-full ${powerups.swap >= 2 ? (isDark ? 'bg-[#560bad]' : 'bg-[#a69788]') : (isDark ? 'bg-[#444]' : 'bg-[#d8cfc4]')}`}></div>
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-3 hidden group-hover:flex flex-col items-center pointer-events-none w-[200px] z-50">
                     <div className={`text-xs p-2 rounded-lg text-center shadow-xl ${isDark ? 'bg-[#222] text-white border border-[#444]' : 'bg-white text-[#776e65] border border-[#eee4da]'}`}>
                        <div className="font-bold mb-1">SWAP TWO TILES – {powerups.swap} uses left</div>
                        <div className="opacity-80">Make a 256 tile to get more uses</div>
                     </div>
                     <div className={`w-3 h-3 rotate-45 -mt-1.5 ${isDark ? 'bg-[#222] border-r border-b border-[#444]' : 'bg-white border-r border-b border-[#eee4da]'}`}></div>
                  </div>
                </div>

                {/* Delete By Number Button */}
                <div className="flex flex-col items-center gap-2 relative group cursor-pointer">
                  <button 
                    onClick={handleDeleteClick}
                    disabled={powerups.delete <= 0}
                    className={`w-14 h-14 rounded-[14px] flex items-center justify-center transition-all ${powerups.delete > 0 ? (isDark ? 'bg-[#f72585] text-white hover:opacity-80' : 'bg-[#bbada0] text-[#f9f6f2] hover:bg-[#a69788]') : (isDark ? 'bg-[#444] text-[#666] cursor-not-allowed' : 'bg-[#d8cfc4] text-[#a69788] cursor-not-allowed')}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
                  </button>
                  <div className="flex gap-1.5">
                    <div className={`w-3.5 h-1.5 rounded-full ${powerups.delete >= 1 ? (isDark ? 'bg-[#f72585]' : 'bg-[#a69788]') : (isDark ? 'bg-[#444]' : 'bg-[#d8cfc4]')}`}></div>
                    <div className={`w-3.5 h-1.5 rounded-full ${powerups.delete >= 2 ? (isDark ? 'bg-[#f72585]' : 'bg-[#a69788]') : (isDark ? 'bg-[#444]' : 'bg-[#d8cfc4]')}`}></div>
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-3 hidden group-hover:flex flex-col items-center pointer-events-none w-[200px] z-50">
                     <div className={`text-xs p-2 rounded-lg text-center shadow-xl ${isDark ? 'bg-[#222] text-white border border-[#444]' : 'bg-white text-[#776e65] border border-[#eee4da]'}`}>
                        <div className="font-bold mb-1">DELETE TILES BY NUMBER – {powerups.delete} uses left</div>
                        <div className="opacity-80">Make a 512 tile to get more uses</div>
                     </div>
                     <div className={`w-3 h-3 rotate-45 -mt-1.5 ${isDark ? 'bg-[#222] border-r border-b border-[#444]' : 'bg-white border-r border-b border-[#eee4da]'}`}></div>
                  </div>
                </div>

             </div>
          )}

        </div>
      </div>
    </ToolLayout>
  );
}
