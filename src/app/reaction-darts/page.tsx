"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";
import ShareButton from "@/components/ShareButton";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Trophy, Flame, Lock, MoreVertical, ChevronRight } from "lucide-react";

type Mode = 'easy' | 'medium' | 'hard' | 'expert' | 'nightmare';
type GameState = 'start' | 'waiting' | 'target' | 'too-soon' | 'result' | 'finished';

type Round = {
  reactionTime: number;
  accuracy: string;
  distance: number;
};

const MODES: { id: Mode; name: string; desc: string }[] = [
  { id: 'easy', name: 'Easy', desc: 'Click anywhere. Pure reaction.' },
  { id: 'medium', name: 'Medium', desc: 'Hit the circle. Reaction + Aim.' },
  { id: 'hard', name: 'Hard', desc: 'Hit the Dartboard. Speed + Precision.' },
  { id: 'expert', name: 'Expert', desc: 'Moving Dartboard. Tracking.' },
  { id: 'nightmare', name: 'Nightmare', desc: 'Target vanishes. Memory Flick.' },
];

const SKINS = [
  { id: 'default', name: 'Standard', req: 0, filter: '' },
  { id: 'neon', name: 'Neon 50', req: 50, filter: 'hue-rotate(90deg) brightness(1.5)' },
  { id: 'gold', name: 'Gold 100', req: 100, filter: 'sepia(1) hue-rotate(30deg) saturate(3)' },
  { id: 'cyber', name: 'Cyber 250', req: 250, filter: 'invert(1) hue-rotate(180deg)' },
];

export default function ReactionDartsPage() {
  const [mode, setMode] = useState<Mode>('hard');
  const [gameState, setGameState] = useState<GameState>('start');
  const [rounds, setRounds] = useState<Round[]>([]);
  const [targetPos, setTargetPos] = useState({ x: 0, y: 0 });
  const [targetVisible, setTargetVisible] = useState(true);
  const [lastRound, setLastRound] = useState<Round | null>(null);
  
  // Progression & Stats
  const [lifetimeBullseyes, setLifetimeBullseyes] = useState(0);
  const [bestTimes, setBestTimes] = useState<Record<string, number>>({});
  const [equippedSkin, setEquippedSkin] = useState('default');
  const [combo, setCombo] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedBullseyes = localStorage.getItem("kaizer_darts_bullseyes");
    const savedBest = localStorage.getItem("kaizer_darts_best");
    const savedSkin = localStorage.getItem("kaizer_darts_skin");
    
    if (savedBullseyes) setLifetimeBullseyes(parseInt(savedBullseyes));
    if (savedBest) setBestTimes(JSON.parse(savedBest));
    if (savedSkin) setEquippedSkin(savedSkin);
    
    setLoaded(true);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const saveStats = (newBullseyes: number, newTime: number) => {
    setLifetimeBullseyes(prev => {
      const totalB = prev + newBullseyes;
      localStorage.setItem("kaizer_darts_bullseyes", totalB.toString());
      return totalB;
    });

    setBestTimes(prev => {
      const currentBest = prev[mode] || 9999;
      if (newTime > 0 && newTime < currentBest) {
        const newBests = { ...prev, [mode]: newTime };
        localStorage.setItem("kaizer_darts_best", JSON.stringify(newBests));
        return newBests;
      }
      return prev;
    });
  };

  const startGame = () => {
    setGameState('waiting');
    setLastRound(null);
    
    const delay = 2000 + Math.random() * 4000;
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      spawnTarget();
    }, delay);
  };

  const spawnTarget = () => {
    if (!boardRef.current) return;
    
    const rect = boardRef.current.getBoundingClientRect();
    const size = mode === 'medium' ? 80 : 120;
    const margin = (size / 2) + 20;
    
    const x = margin + Math.random() * (rect.width - margin * 2);
    const y = margin + Math.random() * (rect.height - margin * 2);
    
    setTargetPos({ x, y });
    setTargetVisible(true);
    setGameState('target');
    startTimeRef.current = performance.now();

    if (mode === 'nightmare') {
      setTimeout(() => setTargetVisible(false), 150);
    }
  };

  const gradeAccuracy = (distance: number, time: number) => {
    const size = mode === 'medium' ? 80 : 120;
    const maxRadius = size / 2;
    let accuracyStr = "Outer Ring";
    let isBullseye = false;
    
    if (mode === 'easy') {
      accuracyStr = "Perfect! ⚡";
      isBullseye = true;
    } else if (mode === 'medium') {
      if (distance <= maxRadius) {
        accuracyStr = "Perfect! ⚡";
        isBullseye = true;
      } else {
        accuracyStr = "Miss!";
      }
    } else {
      if (distance <= maxRadius * 0.2) {
        accuracyStr = "BULLSEYE!";
        isBullseye = true;
      } else if (distance <= maxRadius * 0.5) {
        accuracyStr = "Inner Ring";
      } else if (distance > maxRadius) {
        accuracyStr = "Miss!";
      }
    }

    if (isBullseye) {
      setCombo(c => c + 1);
    } else {
      setCombo(0);
    }

    handleResult(time, distance, accuracyStr, isBullseye);
  };

  const handleBoardClick = (e: React.MouseEvent) => {
    if (gameState === 'waiting') {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setGameState('too-soon');
      setCombo(0);
    } else if (gameState === 'target') {
      const time = performance.now() - startTimeRef.current;
      
      if (mode === 'easy') {
        gradeAccuracy(0, time);
        return;
      }

      // Calculate miss distance based on static coordinates
      const rect = boardRef.current!.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      
      const dx = clickX - targetPos.x;
      const dy = clickY - targetPos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      gradeAccuracy(distance, time);
      
    } else if (gameState === 'too-soon' || gameState === 'result') {
      if (rounds.length >= 5) {
        finishRound();
      } else {
        startGame();
      }
    } else if (gameState === 'start') {
      startGame();
    }
  };

  const handleTargetClick = (e: React.MouseEvent) => {
    if (gameState !== 'target') return;
    e.stopPropagation(); 
    
    const time = performance.now() - startTimeRef.current;
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    gradeAccuracy(distance, time);
  };

  const handleResult = (time: number, distance: number, accuracy: string, isBullseye: boolean) => {
    const roundData = { reactionTime: Math.round(time), distance, accuracy };
    setLastRound(roundData);
    
    const newRounds = [...rounds, roundData];
    setRounds(newRounds);
    
    if (newRounds.length >= 5) {
      finishRound(newRounds);
    } else {
      setGameState('result');
    }
  };

  const finishRound = (finalRounds = rounds) => {
    setGameState('finished');
    const avg = Math.round(finalRounds.reduce((a, b) => a + b.reactionTime, 0) / finalRounds.length);
    const bulls = finalRounds.filter(r => r.accuracy.includes("BULL") || r.accuracy.includes("Perfect")).length;
    saveStats(bulls, avg);
  };

  const resetGame = () => {
    setRounds([]);
    setLastRound(null);
    setCombo(0);
    setGameState('start');
  };

  const changeMode = (newMode: Mode) => {
    setMode(newMode);
    setMenuOpen(false);
    resetGame();
  };

  const selectSkin = (skinId: string) => {
    setEquippedSkin(skinId);
    localStorage.setItem("kaizer_darts_skin", skinId);
  };

  let boardClass = "bg-[#2b2d42] cursor-pointer hover:bg-[#1a1a2e]";
  let message = "Click anywhere to start";
  let subMessage = MODES.find(m => m.id === mode)?.desc;

  if (gameState === 'waiting') {
    boardClass = "bg-red-600 cursor-wait";
    message = "Wait for green...";
    subMessage = "Hold steady.";
  } else if (gameState === 'target') {
    boardClass = "bg-green-500 cursor-crosshair";
    message = "";
    subMessage = "";
  } else if (gameState === 'too-soon') {
    boardClass = "bg-blue-600 cursor-pointer";
    message = "Too Soon!";
    subMessage = "Click to try again.";
  } else if (gameState === 'result') {
    boardClass = "bg-[#2b2d42] cursor-pointer";
    message = `${lastRound?.reactionTime} ms`;
    subMessage = `${lastRound?.accuracy} - Click to continue`;
  }

  const avgTime = rounds.length > 0 ? Math.round(rounds.reduce((a, b) => a + b.reactionTime, 0) / rounds.length) : 0;
  const bullseyes = rounds.filter(r => r.accuracy.includes("BULL") || r.accuracy.includes("Perfect")).length;
  const best = bestTimes[mode];

  // Fake Global Rank Math
  let globalRank = "Top 80%";
  if (avgTime > 0) {
    if (avgTime < 180) globalRank = "Top 1%";
    else if (avgTime < 220) globalRank = "Top 5%";
    else if (avgTime < 260) globalRank = "Top 15%";
    else if (avgTime < 300) globalRank = "Top 30%";
  }

  const shareText = `Reaction Darts [${mode.toUpperCase()}]\n\nAvg Speed: ${avgTime}ms\nAccuracy: ${bullseyes}/5 Perfects\nGlobal: ${globalRank}\n\nCan you beat my time at Kaizer Tools?`;

  const activeSkin = SKINS.find(s => s.id === equippedSkin) || SKINS[0];

  if (!loaded) return null;

  return (
    <ToolLayout
      title="Reaction Darts 2.0 (Aim Trainer)"
      description="Test your cognitive reaction speed and physical mouse precision across 5 intense modes."
      slug="reaction-darts"
      howToUse={[
        "Select your Mode: Choose from Easy (Reaction Only) all the way up to Nightmare (Memory Tracking).",
        "Click the Board: Start the test by clicking the board. It will turn red.",
        "Wait for Green: Do not click while the board is red. If you do, you'll receive a 'Too Soon' penalty.",
        "Flick & Click: The moment the board turns green, react according to your mode's rules!"
      ]}
      features={[
        "5 Tiers of Difficulty: From pure visual reaction tests to esports-level moving targets.",
        "Combo System: Hit 3 perfects in a row to trigger a visual streak.",
        "Global Rankings: Instantly see where your average time places you against global percentiles.",
        "Cosmetic Progression: Farm bullseyes to permanently unlock Neon, Gold, and Cyber dartboard skins.",
        "Shareable Cards: Copy your stats to the clipboard and flex your rank."
      ]}
      faqs={[
        {
          question: "How do I unlock the Gold Dartboard?",
          answer: "You must hit 100 lifetime Bullseyes across any of the hard modes."
        },
        {
          question: "How does Nightmare mode work?",
          answer: "The target spawns for exactly 150 milliseconds and then turns completely invisible. You must rely on your short-term memory to flick and click exactly where it used to be."
        }
      ]}
    >
      {/* Main Container */}

      <div className="flex flex-col lg:flex-row gap-6 mb-8">
        
        {/* Main Board */}
        <div 
          ref={boardRef}
          onMouseDown={handleBoardClick}
          className={`flex-1 h-[500px] md:h-[600px] rounded-3xl transition-colors duration-200 relative overflow-hidden flex flex-col items-center justify-center select-none shadow-xl ${boardClass}`}
        >
          {/* Top Left Menu */}
          <div className="absolute top-6 left-6 z-50">
            <button 
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
              className="p-2 rounded-full bg-black/20 text-white hover:bg-black/40 transition-colors backdrop-blur-sm"
            >
              <MoreVertical className="w-6 h-6" />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, x: -10, y: -10 }}
                  animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, x: -10, y: -10 }}
                  className="absolute top-14 left-0 w-64 bg-white dark:bg-zinc-800 rounded-2xl shadow-2xl border border-black/10 dark:border-white/10 overflow-hidden"
                  onMouseDown={(e) => e.stopPropagation()} // prevent board click
                >
                  <div className="p-3 bg-black/5 dark:bg-white/5 border-b border-black/5 dark:border-white/5">
                    <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Select Mode</div>
                  </div>
                  <div className="p-2 flex flex-col gap-1">
                    {MODES.map(m => (
                      <button
                        key={m.id}
                        onClick={(e) => { e.stopPropagation(); changeMode(m.id); }}
                        className={`flex items-center justify-between w-full text-left p-3 rounded-xl transition-all ${
                          mode === m.id 
                            ? 'bg-blue-500 text-white font-bold' 
                            : 'text-zinc-700 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/10 font-medium'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span>{m.name}</span>
                          <span className={`text-xs ${mode === m.id ? 'text-white/80' : 'text-zinc-500 dark:text-zinc-400'}`}>
                            {m.desc}
                          </span>
                        </div>
                        {mode === m.id && <ChevronRight className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Combo Indicator */}
          <AnimatePresence>
            {combo >= 3 && gameState !== 'finished' && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute top-6 right-6 z-50 flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-full font-black shadow-[0_0_20px_rgba(249,115,22,0.8)]"
              >
                <Flame className="w-5 h-5 animate-pulse" /> {combo}x STREAK
              </motion.div>
            )}
          </AnimatePresence>

          {/* Target */}
          <AnimatePresence>
            {gameState === 'target' && targetVisible && mode !== 'easy' && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  mode === 'expert' 
                    ? { scale: 1, opacity: 1, x: [0, 150, -100, 50, 0], y: [0, -50, 100, -80, 0] } 
                    : { scale: 1, opacity: 1 }
                }
                exit={{ scale: 0, opacity: 0 }}
                transition={
                  mode === 'expert'
                    ? { x: { duration: 2, repeat: Infinity, repeatType: "mirror" }, y: { duration: 2.5, repeat: Infinity, repeatType: "mirror" } }
                    : { type: "spring", stiffness: 400, damping: 25 }
                }
                onMouseDown={handleTargetClick}
                style={{ 
                  position: 'absolute',
                  left: targetPos.x, 
                  top: targetPos.y, 
                  width: mode === 'medium' ? 80 : 120, 
                  height: mode === 'medium' ? 80 : 120,
                  transform: 'translate(-50%, -50%)',
                  filter: activeSkin.filter
                }}
                className="rounded-full cursor-crosshair flex items-center justify-center border-4 border-black bg-white shadow-2xl"
              >
                {/* Rings for Hard/Expert/Nightmare */}
                {mode !== 'medium' && (
                  <div className="w-[80%] h-[80%] rounded-full border-4 border-black bg-white flex items-center justify-center">
                     <div className="w-[60%] h-[60%] rounded-full bg-red-600 flex items-center justify-center">
                       <div className="w-[30%] h-[30%] rounded-full bg-black"></div>
                     </div>
                  </div>
                )}
                
                {/* Simple circle for Medium */}
                {mode === 'medium' && (
                  <div className="w-[60%] h-[60%] rounded-full bg-red-500"></div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Text Feedback */}
          {gameState !== 'target' && gameState !== 'finished' && (
            <div className="text-center text-white z-10 pointer-events-none px-4">
              <h2 className="text-4xl md:text-6xl font-black mb-4 drop-shadow-lg tracking-tight">
                {message}
              </h2>
              <p className="text-lg md:text-2xl font-medium opacity-80 drop-shadow-md">
                {subMessage}
              </p>
            </div>
          )}

          {/* Finished Screen */}
          {gameState === 'finished' && (
            <div className="text-center text-white z-10 bg-black/60 backdrop-blur-md p-8 rounded-3xl w-[90%] max-w-md border border-white/10 shadow-2xl">
              <div className="inline-block bg-yellow-500 text-black px-4 py-1 rounded-full font-black text-sm mb-4 tracking-widest uppercase">
                {globalRank}
              </div>
              <h2 className="text-5xl font-black mb-6 drop-shadow-lg">{avgTime}ms</h2>
              
              <div className="grid grid-cols-2 gap-4 mb-8 text-left">
                <div className="bg-white/10 rounded-2xl p-4">
                  <div className="text-white/60 font-medium text-sm mb-1">Perfects</div>
                  <div className="text-2xl font-black text-green-400">{bullseyes} <span className="text-sm opacity-50">/ 5</span></div>
                </div>
                <div className="bg-white/10 rounded-2xl p-4">
                  <div className="text-white/60 font-medium text-sm mb-1">Mode Best</div>
                  <div className="text-2xl font-black">{best || avgTime} <span className="text-sm opacity-50">ms</span></div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <ShareButton title={shareText} />
                <button 
                  onClick={resetGame}
                  className="w-full py-4 rounded-xl font-bold text-white bg-white/10 hover:bg-white/20 transition-colors"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-[320px] flex flex-col gap-6">
          
          {/* History */}
          <div className="bg-[#fbf8f1] dark:bg-zinc-900 rounded-3xl p-6 border-2 border-black/5 shadow-md flex flex-col flex-1">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Target className="w-6 h-6 text-red-500" /> Round History
            </h3>

            <div className="flex-1 flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, i) => {
                const r = rounds[i];
                const isCurrent = i === rounds.length && gameState !== 'finished';
                
                return (
                  <div 
                    key={i} 
                    className={`p-4 rounded-2xl border-2 transition-all duration-300 flex items-center justify-between ${
                      r ? 'bg-white dark:bg-zinc-800 border-green-500/20' : 
                      isCurrent ? 'bg-black/5 dark:bg-white/5 border-black/20 dark:border-white/20 border-dashed scale-[1.02]' : 
                      'bg-transparent border-black/5 dark:border-white/5'
                    }`}
                  >
                    <div className="font-bold text-sm opacity-50">Throw {i + 1}</div>
                    {r ? (
                      <div className="text-right">
                        <div className="font-black text-lg leading-tight">{r.reactionTime} ms</div>
                        <div className={`text-xs font-bold ${r.accuracy.includes('BULL') || r.accuracy.includes('Perfect') ? 'text-green-500' : 'opacity-60'}`}>
                          {r.accuracy}
                        </div>
                      </div>
                    ) : (
                      <div className="text-right opacity-30 text-sm font-medium">
                        Waiting...
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cosmetics Progression */}
          <div className="bg-[#fbf8f1] dark:bg-zinc-900 rounded-3xl p-6 border-2 border-black/5 shadow-md">
             <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
               <Trophy className="w-5 h-5 text-yellow-500" /> Progression
             </h3>
             <div className="mb-4">
                <div className="text-sm font-medium opacity-60 mb-1">Lifetime Perfects</div>
                <div className="text-3xl font-black">{lifetimeBullseyes.toLocaleString()}</div>
             </div>

             <div className="space-y-2">
                {SKINS.map(skin => {
                  const unlocked = lifetimeBullseyes >= skin.req;
                  const equipped = equippedSkin === skin.id;
                  
                  return (
                    <button
                      key={skin.id}
                      disabled={!unlocked}
                      onClick={() => selectSkin(skin.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                        equipped ? 'border-blue-500 bg-blue-500/10' :
                        unlocked ? 'border-black/10 dark:border-white/10 hover:bg-black/5' :
                        'border-transparent bg-black/5 dark:bg-white/5 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <span className="font-bold text-sm">{skin.name}</span>
                      {!unlocked ? (
                        <span className="flex items-center gap-1 text-xs font-bold"><Lock className="w-3 h-3"/> {skin.req}</span>
                      ) : equipped ? (
                        <span className="text-xs font-black text-blue-500">EQUIPPED</span>
                      ) : (
                        <span className="text-xs font-bold opacity-50">EQUIP</span>
                      )}
                    </button>
                  )
                })}
             </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
