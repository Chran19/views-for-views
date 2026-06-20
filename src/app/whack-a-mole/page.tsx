"use client";

import React, { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw } from "lucide-react";

type GameState = "start" | "playing" | "gameover";
type Difficulty = "easy" | "medium" | "hard";

const GAME_DURATION = 30; // seconds
const GRID_SIZE = 9;

export default function WhackAMoleGame() {
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [activeMole, setActiveMole] = useState<number | null>(null);
  const [whackedMole, setWhackedMole] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const moleTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setGameState("playing");
    setWhackedMole(null);
    spawnMole();
  };

  const spawnMole = () => {
    if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
    
    // Choose random hole that is not the current one
    let newMole;
    do {
      newMole = Math.floor(Math.random() * GRID_SIZE);
    } while (newMole === activeMole);
    
    setActiveMole(newMole);

    let minTime = 400;
    let varTime = 800;
    if (difficulty === "easy") {
      minTime = 800;
      varTime = 700;
    } else if (difficulty === "hard") {
      minTime = 250;
      varTime = 350;
    }
    const duration = Math.random() * varTime + minTime;
    
    moleTimerRef.current = setTimeout(() => {
      spawnMole();
    }, duration);
  };

  const whack = (index: number) => {
    if (gameState !== "playing") return;
    if (index === activeMole) {
      setScore(s => s + 1);
      setActiveMole(null);
      setWhackedMole(index);
      if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
      // Spawn next shortly after whack animation
      setTimeout(() => {
        setWhackedMole(null);
        spawnMole();
      }, 250);
    }
  };

  useEffect(() => {
    if (gameState === "playing") {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            setGameState("gameover");
            clearInterval(timerRef.current as NodeJS.Timeout);
            if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
            setActiveMole(null);
            setWhackedMole(null);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
    };
  }, [gameState]);

  return (
    <ToolLayout
      title="Whack-a-Mole"
      description="Test your reaction speed. Whack as many moles as you can before the time runs out!"
      slug="whack-a-mole"
      howToUse={[
        "Click or tap the 'Start Game' button.",
        "When a mole appears in a hole, click it quickly to score a point.",
        "You have 30 seconds to get the highest score possible."
      ]}
      features={[
        "Responsive grid",
        "Randomized appearance timings",
        "Score tracking"
      ]}
      faqs={[
        { question: "How do you play Whack-a-Mole online?", answer: "Our digital Whack-a-Mole game brings the classic arcade redemption game to your browser. Moles will randomly pop out of the grid of holes. You must click or tap on the moles as quickly as possible to 'whack' them and earn points before they disappear." },
        { question: "Is this game good for improving reaction time?", answer: "Absolutely! Whack-a-Mole is an excellent tool for training hand-eye coordination and reflex speed. The moles only stay above ground for a fraction of a second, forcing you to react instantly to visual stimuli." },
        { question: "How long does a single game last?", answer: "Each round of Whack-a-Mole is exactly 30 seconds long. This creates a fast-paced, high-intensity gaming experience where you must stay focused for the entire duration to maximize your score." },
        { question: "Are there any tricks to getting a higher score?", answer: "Keep your cursor (or your finger, if on a mobile device) near the center of the grid to minimize the distance you have to travel when a mole appears. Stay relaxed and rely on your peripheral vision to spot popping moles rather than staring at just one hole." },
        { question: "Can I play this on my phone?", answer: "Yes, this HTML5 game is fully responsive and optimized for mobile devices. In fact, many players find tapping with their fingers on a touchscreen to be even faster and more intuitive than using a mouse!" }
      ]}
    >
      <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto">
        <div className="w-full flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm">
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Score</div>
            <div className="text-3xl font-black text-primary">{score}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Time</div>
            <div className={`text-3xl font-black ${timeLeft <= 5 ? 'text-destructive' : 'text-foreground'}`}>{timeLeft}s</div>
          </div>
        </div>

        <div 
          className="relative w-full aspect-square max-w-[500px] bg-green-700 rounded-3xl p-4 sm:p-8 border-8 border-green-900 shadow-inner overflow-hidden"
          style={{ cursor: gameState === 'playing' ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M15 12l-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9' fill='%238B4513' stroke='%235C4033' /%3E%3Cpath d='M17.64 15 22 10.64' /%3E%3Cpath d='m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H11.2a1 1 0 0 0-1.04.83l-1.6 8.35c-.13.72.15 1.45.71 1.9L10 14.8c.86.86 2.05 1.34 3.28 1.34h.87c.85 0 1.65.33 2.25.93l1.25 1.25a2.22 2.22 0 0 0 3.26-3.32Z' fill='%239CA3AF' stroke='%234B5563' /%3E%3C/svg%3E") 16 16, crosshair` : "default" }}
        >
          
          <div className="grid grid-cols-3 grid-rows-3 gap-4 h-full w-full">
            {Array.from({ length: GRID_SIZE }).map((_, i) => (
              <div key={i} className="relative w-full h-full">
                {/* Hole */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-2/5 bg-black/40 rounded-[100%] shadow-inner"></div>
                
                {/* Mole */}
                <div 
                  className={`absolute left-1/2 -translate-x-1/2 w-3/5 h-4/5 bg-amber-700 rounded-t-full transition-transform duration-100 ease-out shadow-lg
                    ${activeMole === i ? 'translate-y-[10%]' : 'translate-y-[100%] opacity-0'}`}
                  style={{ bottom: '15%' }}
                  onPointerDown={() => whack(i)}
                >
                  {/* Face */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-2">
                    <div className="w-2 h-2 bg-black rounded-full"></div>
                    <div className="w-2 h-2 bg-black rounded-full"></div>
                  </div>
                  <div className="absolute top-8 left-1/2 -translate-x-1/2 w-4 h-3 bg-pink-300 rounded-full"></div>
                </div>

                {/* Whacked Effect (Pow) */}
                {whackedMole === i && (
                  <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                     <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-ping text-yellow-400">
                        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" stroke="#EA580C" strokeWidth="2" strokeLinejoin="round"/>
                     </svg>
                  </div>
                )}

                {/* Grass Overlap for illusion */}
                <div className="absolute bottom-[-10%] left-1/2 -translate-x-1/2 w-full h-1/3 bg-green-700 rounded-[100%] z-10"></div>
              </div>
            ))}
          </div>

          {gameState !== "playing" && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center rounded-[16px] z-20">
              <div className="bg-surface p-8 rounded-3xl text-center border border-border shadow-2xl max-w-xs w-full">
                {gameState === "start" && (
                  <>
                    <h3 className="text-3xl font-black mb-2">Whack-a-Mole</h3>
                    <p className="text-muted-foreground mb-4">30 seconds on the clock</p>
                    <div className="flex justify-center gap-2 mb-6">
                      {(["easy", "medium", "hard"] as Difficulty[]).map(d => (
                        <button key={d} onClick={() => setDifficulty(d)} className={`px-4 py-2 rounded-lg font-bold text-sm capitalize ${difficulty === d ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>{d}</button>
                      ))}
                    </div>
                    <button onClick={startGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <Play className="w-5 h-5" /> Start Game
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-destructive">Time's Up!</h3>
                    <p className="text-muted-foreground mb-4">Final Score: {score}</p>
                    <div className="flex justify-center gap-2 mb-6">
                      {(["easy", "medium", "hard"] as Difficulty[]).map(d => (
                        <button key={d} onClick={() => setDifficulty(d)} className={`px-4 py-2 rounded-lg font-bold text-sm capitalize ${difficulty === d ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>{d}</button>
                      ))}
                    </div>
                    <button onClick={startGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <RotateCcw className="w-5 h-5" /> Play Again
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
