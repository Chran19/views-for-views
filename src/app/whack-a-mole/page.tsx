"use client";

import React, { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw } from "lucide-react";

type GameState = "start" | "playing" | "gameover";

const GAME_DURATION = 30; // seconds
const GRID_SIZE = 9;

export default function WhackAMoleGame() {
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [activeMole, setActiveMole] = useState<number | null>(null);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const moleTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setGameState("playing");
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

    // Random duration for mole to stay up
    const duration = Math.random() * 800 + 400; // 400ms to 1200ms
    moleTimerRef.current = setTimeout(() => {
      spawnMole();
    }, duration);
  };

  const whack = (index: number) => {
    if (gameState !== "playing") return;
    if (index === activeMole) {
      setScore(s => s + 1);
      setActiveMole(null);
      if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
      // Spawn next immediately or wait a beat?
      setTimeout(spawnMole, 200);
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
      faqs={[]}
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

        <div className="relative w-full aspect-square max-w-[500px] bg-green-700 rounded-3xl p-4 sm:p-8 border-8 border-green-900 shadow-inner">
          
          <div className="grid grid-cols-3 grid-rows-3 gap-4 h-full w-full">
            {Array.from({ length: GRID_SIZE }).map((_, i) => (
              <div key={i} className="relative w-full h-full">
                {/* Hole */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-2/5 bg-black/40 rounded-[100%] shadow-inner"></div>
                
                {/* Mole */}
                <div 
                  className={`absolute left-1/2 -translate-x-1/2 w-3/5 h-4/5 bg-amber-700 rounded-t-full transition-transform duration-100 ease-out cursor-pointer shadow-lg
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
                    <p className="text-muted-foreground mb-6">30 seconds on the clock</p>
                    <button onClick={startGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <Play className="w-5 h-5" /> Start Game
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-destructive">Time's Up!</h3>
                    <p className="text-muted-foreground mb-6">Final Score: {score}</p>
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
