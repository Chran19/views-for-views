"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw } from "lucide-react";

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 600;
const GRAVITY = 0.6;
const JUMP = -8;
const PIPE_WIDTH = 60;
const PIPE_GAP = 150;
const PIPE_SPEED = 3;

type GameState = "start" | "playing" | "gameover";

interface Pipe {
  x: number;
  topHeight: number;
  passed: boolean;
}

export default function FlappyBirdGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const requestRef = useRef<number | null>(null);

  const stateRef = useRef({
    birdY: CANVAS_HEIGHT / 2,
    birdVelocity: 0,
    pipes: [] as Pipe[],
    score: 0,
    frames: 0,
    state: "start" as GameState,
  });

  const resetGame = () => {
    stateRef.current = {
      birdY: CANVAS_HEIGHT / 2,
      birdVelocity: 0,
      pipes: [],
      score: 0,
      frames: 0,
      state: "playing",
    };
    setScore(0);
    setGameState("playing");
  };

  const jump = () => {
    if (stateRef.current.state === "playing") {
      stateRef.current.birdVelocity = JUMP;
    } else if (stateRef.current.state === "start" || stateRef.current.state === "gameover") {
      resetGame();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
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

    // Background (Sky)
    ctx.fillStyle = "#87CEEB";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Update Physics
    s.birdVelocity += GRAVITY;
    s.birdY += s.birdVelocity;

    // Spawn Pipes
    if (s.frames % 90 === 0) {
      const minHeight = 50;
      const maxHeight = CANVAS_HEIGHT - PIPE_GAP - 50;
      const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
      s.pipes.push({ x: CANVAS_WIDTH, topHeight, passed: false });
    }

    // Draw & Update Pipes
    ctx.fillStyle = "#22c55e"; // Green pipes
    for (let i = 0; i < s.pipes.length; i++) {
      const p = s.pipes[i];
      p.x -= PIPE_SPEED;

      // Top pipe
      ctx.fillRect(p.x, 0, PIPE_WIDTH, p.topHeight);
      // Bottom pipe
      ctx.fillRect(p.x, p.topHeight + PIPE_GAP, PIPE_WIDTH, CANVAS_HEIGHT - p.topHeight - PIPE_GAP);

      // Score logic
      if (p.x + PIPE_WIDTH < CANVAS_WIDTH / 2 && !p.passed) {
        s.score++;
        setScore(s.score);
        p.passed = true;
      }

      // Collision logic
      const birdSize = 20; // Radius approx 10
      const birdLeft = CANVAS_WIDTH / 2 - 10;
      const birdRight = CANVAS_WIDTH / 2 + 10;
      const birdTop = s.birdY - 10;
      const birdBottom = s.birdY + 10;

      if (
        birdRight > p.x && 
        birdLeft < p.x + PIPE_WIDTH && 
        (birdTop < p.topHeight || birdBottom > p.topHeight + PIPE_GAP)
      ) {
        gameOver();
      }
    }

    // Remove off-screen pipes
    if (s.pipes.length > 0 && s.pipes[0].x < -PIPE_WIDTH) {
      s.pipes.shift();
    }

    // Floor/Ceiling collision
    if (s.birdY > CANVAS_HEIGHT - 10 || s.birdY < -10) {
      gameOver();
    }

    // Draw Bird
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH / 2, s.birdY, 15, 0, Math.PI * 2);
    ctx.fillStyle = "#fbbf24"; // Yellow bird
    ctx.fill();
    ctx.closePath();
    
    // Bird eye
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH / 2 + 5, s.birdY - 5, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#000";
    ctx.fill();
    ctx.closePath();

    s.frames++;
    requestRef.current = requestAnimationFrame(draw);
  };

  const gameOver = () => {
    stateRef.current.state = "gameover";
    setGameState("gameover");
    setBestScore(prev => Math.max(prev, stateRef.current.score));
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
      title="Flappy Bird Clone"
      description="Navigate the bird through the endless pipes."
      slug="flappy-bird"
      howToUse={[
        "Click the game area or press the Spacebar to jump.",
        "Avoid touching the green pipes or the ground.",
        "Try to survive as long as possible to get a high score."
      ]}
      features={[
        "Physics-based gravity and jumping",
        "Infinite random pipe generation",
        "High score tracking"
      ]}
      faqs={[]}
    >
      <div className="flex flex-col items-center gap-6 max-w-4xl mx-auto">
        <div className="w-full max-w-[400px] flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm">
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Score</div>
            <div className="text-3xl font-black text-primary">{score}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Best</div>
            <div className="text-3xl font-black text-amber-500">{bestScore}</div>
          </div>
        </div>

        <div 
          className="relative rounded-2xl overflow-hidden border-4 border-border bg-sky-300 shadow-xl cursor-pointer" 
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
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-surface p-8 rounded-3xl text-center border border-border shadow-2xl max-w-xs w-full">
                {gameState === "start" && (
                  <>
                    <h3 className="text-3xl font-black mb-2">Flappy Bird</h3>
                    <p className="text-muted-foreground mb-6">Press Space to jump</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <Play className="w-5 h-5" /> Start Game
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-destructive">Game Over</h3>
                    <p className="text-muted-foreground mb-6">Score: {score}</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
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
