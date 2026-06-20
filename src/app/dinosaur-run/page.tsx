"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw } from "lucide-react";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 300;
const GRAVITY = 0.8;
const JUMP = -12;
const GROUND_Y = CANVAS_HEIGHT - 40;

type GameState = "start" | "playing" | "gameover";

interface Obstacle {
  x: number;
  width: number;
  height: number;
  passed: boolean;
}

export default function DinosaurRunGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const requestRef = useRef<number | null>(null);

  const stateRef = useRef({
    dinoY: GROUND_Y,
    dinoVelocityY: 0,
    dinoWidth: 40,
    dinoHeight: 40,
    obstacles: [] as Obstacle[],
    score: 0,
    frames: 0,
    gameSpeed: 6,
    state: "start" as GameState,
  });

  const resetGame = () => {
    stateRef.current = {
      dinoY: GROUND_Y,
      dinoVelocityY: 0,
      dinoWidth: 40,
      dinoHeight: 40,
      obstacles: [],
      score: 0,
      frames: 0,
      gameSpeed: 6,
      state: "playing",
    };
    setScore(0);
    setGameState("playing");
  };

  const jump = () => {
    if (stateRef.current.state === "playing" && stateRef.current.dinoY === GROUND_Y) {
      stateRef.current.dinoVelocityY = JUMP;
    } else if (stateRef.current.state === "start" || stateRef.current.state === "gameover") {
      resetGame();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const s = stateRef.current;

    if (s.state !== "playing") return;

    // Background (Ground Line)
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + s.dinoHeight);
    ctx.lineTo(CANVAS_WIDTH, GROUND_Y + s.dinoHeight);
    ctx.strokeStyle = "#52525b"; // zinc-600
    ctx.lineWidth = 2;
    ctx.stroke();

    // Physics
    s.dinoVelocityY += GRAVITY;
    s.dinoY += s.dinoVelocityY;

    if (s.dinoY > GROUND_Y) {
      s.dinoY = GROUND_Y;
      s.dinoVelocityY = 0;
    }

    // Spawn Obstacles
    if (s.frames % Math.floor(Math.random() * 60 + 60) === 0) {
      const type = Math.random();
      let width = 20;
      let height = 40;
      
      if (type > 0.7) {
        width = 40; // Wide cactus
      } else if (type > 0.4) {
        height = 60; // Tall cactus
      }

      s.obstacles.push({
        x: CANVAS_WIDTH,
        width,
        height,
        passed: false,
      });
    }

    // Move & Draw Obstacles
    ctx.fillStyle = "#10b981"; // emerald-500
    for (let i = 0; i < s.obstacles.length; i++) {
      const obs = s.obstacles[i];
      obs.x -= s.gameSpeed;

      ctx.fillRect(obs.x, GROUND_Y + s.dinoHeight - obs.height, obs.width, obs.height);

      // Score update
      if (obs.x + obs.width < 50 && !obs.passed) {
        obs.passed = true;
      }

      // Collision Detection
      const dinoLeft = 50;
      const dinoRight = 50 + s.dinoWidth;
      const dinoTop = s.dinoY;
      const dinoBottom = s.dinoY + s.dinoHeight;

      const obsLeft = obs.x;
      const obsRight = obs.x + obs.width;
      const obsTop = GROUND_Y + s.dinoHeight - obs.height;
      const obsBottom = GROUND_Y + s.dinoHeight;

      if (
        dinoRight - 5 > obsLeft && 
        dinoLeft + 5 < obsRight && 
        dinoBottom - 5 > obsTop && 
        dinoTop + 5 < obsBottom
      ) {
        s.state = "gameover";
        setGameState("gameover");
        setHighScore(prev => Math.max(prev, Math.floor(s.score)));
        return;
      }
    }

    // Remove old obstacles
    if (s.obstacles.length > 0 && s.obstacles[0].x < -100) {
      s.obstacles.shift();
    }

    // Draw Dino
    ctx.fillStyle = "#a1a1aa"; // zinc-400
    ctx.fillRect(50, s.dinoY, s.dinoWidth, s.dinoHeight);
    
    // Dino Eye
    ctx.fillStyle = "#18181b"; // zinc-900
    ctx.fillRect(50 + 25, s.dinoY + 5, 5, 5);

    // Update Game State
    s.score += 0.1;
    setScore(Math.floor(s.score));

    // Increase difficulty
    if (s.frames % 500 === 0) {
      s.gameSpeed += 0.5;
    }

    s.frames++;
    requestRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    if (gameState === "playing") {
      requestRef.current = requestAnimationFrame(draw);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState]);

  return (
    <ToolLayout
      title="Dinosaur Run"
      description="Endless runner game. Jump over obstacles and see how far you can go!"
      slug="dinosaur-run"
      howToUse={[
        "Click the game area or press Space/Up to jump.",
        "Avoid hitting the obstacles.",
        "The game speeds up the longer you survive."
      ]}
      features={[
        "Smooth physics and collision",
        "Progressive difficulty",
        "High score tracking"
      ]}
      faqs={[
        { question: "What is Dinosaur Run and how do I play?", answer: "Dinosaur Run is a highly addictive, endless runner game inspired by the famous 'No Internet' offline game found in browsers. You control a running T-Rex and must jump over approaching cacti and obstacles to survive as long as possible." },
        { question: "How do I control the dinosaur?", answer: "Controls are incredibly simple. If you are on a desktop, simply press the Spacebar or the Up Arrow key to jump. If you are playing on a mobile device or tablet, tap anywhere on the game screen to make the dinosaur jump." },
        { question: "Does the game get harder over time?", answer: "Yes! As your score increases, the ground speed of the game gradually accelerates. What starts as a slow jog quickly becomes a frantic sprint, requiring lightning-fast reflexes and perfect timing to clear the obstacles." },
        { question: "What is the highest score possible?", answer: "Because it is an endless runner, there is no technical 'end' or maximum score. The game tracks your current score and your all-time high score for the session. Compete against yourself to see how far you can run!" },
        { question: "Can I play this game while online?", answer: "Absolutely! Unlike the original browser easter egg that only appears when you lose your internet connection, our Dinosaur Run clone is available 24/7 directly on this page, regardless of your connection status." }
      ]}
    >
      <div className="flex flex-col items-center gap-6 max-w-4xl mx-auto">
        <div className="w-full max-w-[800px] flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm">
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Score</div>
            <div className="text-3xl font-black text-primary">{Math.floor(score)}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">High Score</div>
            <div className="text-3xl font-black text-amber-500">{highScore}</div>
          </div>
        </div>

        <div 
          className="relative rounded-2xl overflow-hidden border border-border bg-zinc-900 shadow-xl cursor-pointer" 
          style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
          onPointerDown={jump}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block"
          />

          {gameState !== "playing" && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-surface p-8 rounded-3xl text-center border border-border shadow-2xl max-w-sm w-full">
                {gameState === "start" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-white">Dinosaur Run</h3>
                    <p className="text-muted-foreground mb-6">Press Space to jump</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <Play className="w-5 h-5" /> Start Game
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-destructive">Game Over</h3>
                    <p className="text-muted-foreground mb-6">Score: {Math.floor(score)}</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <RotateCcw className="w-5 h-5" /> Try Again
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
