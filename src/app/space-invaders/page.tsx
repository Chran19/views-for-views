"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw } from "lucide-react";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 20;
const ALIEN_WIDTH = 30;
const ALIEN_HEIGHT = 20;
const BULLET_WIDTH = 4;
const BULLET_HEIGHT = 10;

type GameState = "start" | "playing" | "gameover" | "won";

interface Alien {
  x: number;
  y: number;
  alive: boolean;
}

interface Bullet {
  x: number;
  y: number;
  active: boolean;
}

export default function SpaceInvadersGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const requestRef = useRef<number | null>(null);

  const stateRef = useRef({
    playerX: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
    leftPressed: false,
    rightPressed: false,
    spacePressed: false,
    bullets: [] as Bullet[],
    aliens: [] as Alien[],
    alienDirection: 1, // 1 for right, -1 for left
    alienSpeed: 1,
    lastShotTime: 0,
    score: 0,
    state: "start" as GameState,
  });

  const initAliens = () => {
    const aliens: Alien[] = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 11; col++) {
        aliens.push({
          x: 50 + col * (ALIEN_WIDTH + 15),
          y: 50 + row * (ALIEN_HEIGHT + 15),
          alive: true,
        });
      }
    }
    return aliens;
  };

  const resetGame = () => {
    stateRef.current = {
      playerX: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
      leftPressed: false,
      rightPressed: false,
      spacePressed: false,
      bullets: [],
      aliens: initAliens(),
      alienDirection: 1,
      alienSpeed: 1,
      lastShotTime: 0,
      score: 0,
      state: "playing",
    };
    setScore(0);
    setGameState("playing");
  };

  useEffect(() => {
    stateRef.current.aliens = initAliens();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Left" || e.key === "ArrowLeft") stateRef.current.leftPressed = true;
      if (e.key === "Right" || e.key === "ArrowRight") stateRef.current.rightPressed = true;
      if (e.key === " ") {
        e.preventDefault();
        stateRef.current.spacePressed = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Left" || e.key === "ArrowLeft") stateRef.current.leftPressed = false;
      if (e.key === "Right" || e.key === "ArrowRight") stateRef.current.rightPressed = false;
      if (e.key === " ") stateRef.current.spacePressed = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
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

    // Move Player
    if (s.leftPressed && s.playerX > 0) s.playerX -= 5;
    if (s.rightPressed && s.playerX < CANVAS_WIDTH - PLAYER_WIDTH) s.playerX += 5;

    // Shoot
    const now = Date.now();
    if (s.spacePressed && now - s.lastShotTime > 300) {
      s.bullets.push({
        x: s.playerX + PLAYER_WIDTH / 2 - BULLET_WIDTH / 2,
        y: CANVAS_HEIGHT - PLAYER_HEIGHT - 10,
        active: true,
      });
      s.lastShotTime = now;
    }

    // Draw Player
    ctx.fillStyle = "#22c55e"; // Green ship
    ctx.fillRect(s.playerX, CANVAS_HEIGHT - PLAYER_HEIGHT - 10, PLAYER_WIDTH, PLAYER_HEIGHT);
    ctx.fillRect(s.playerX + 15, CANVAS_HEIGHT - PLAYER_HEIGHT - 20, 10, 10); // Turret

    // Move and Draw Bullets
    ctx.fillStyle = "#ffffff";
    s.bullets = s.bullets.filter(b => b.active);
    s.bullets.forEach(b => {
      b.y -= 7;
      ctx.fillRect(b.x, b.y, BULLET_WIDTH, BULLET_HEIGHT);
      if (b.y < 0) b.active = false;
    });

    // Move Aliens
    let moveDown = false;
    let anyAlive = false;
    
    // Check walls
    for (let i = 0; i < s.aliens.length; i++) {
      const a = s.aliens[i];
      if (a.alive) {
        anyAlive = true;
        if (a.x + ALIEN_WIDTH > CANVAS_WIDTH - 10 && s.alienDirection === 1) {
          s.alienDirection = -1;
          moveDown = true;
        } else if (a.x < 10 && s.alienDirection === -1) {
          s.alienDirection = 1;
          moveDown = true;
        }
      }
    }

    if (!anyAlive) {
      s.state = "won";
      setGameState("won");
      return;
    }

    ctx.fillStyle = "#fbbf24"; // Yellow aliens
    for (let i = 0; i < s.aliens.length; i++) {
      const a = s.aliens[i];
      if (a.alive) {
        a.x += s.alienSpeed * s.alienDirection;
        if (moveDown) {
          a.y += 20;
          s.alienSpeed += 0.1; // Speed up
        }

        ctx.fillRect(a.x, a.y, ALIEN_WIDTH, ALIEN_HEIGHT);

        // Check if alien reached bottom
        if (a.y + ALIEN_HEIGHT >= CANVAS_HEIGHT - PLAYER_HEIGHT - 10) {
          s.state = "gameover";
          setGameState("gameover");
          return;
        }

        // Check collision with bullets
        for (let j = 0; j < s.bullets.length; j++) {
          const b = s.bullets[j];
          if (b.active &&
              b.x < a.x + ALIEN_WIDTH &&
              b.x + BULLET_WIDTH > a.x &&
              b.y < a.y + ALIEN_HEIGHT &&
              b.y + BULLET_HEIGHT > a.y) {
            a.alive = false;
            b.active = false;
            s.score += 10;
            setScore(s.score);
          }
        }
      }
    }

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
      title="Space Invaders"
      description="Classic alien shooter. Defend the earth from the descending invasion!"
      slug="space-invaders"
      howToUse={[
        "Use Left and Right arrow keys to move your ship.",
        "Press Spacebar to shoot.",
        "Destroy all aliens before they reach the bottom of the screen."
      ]}
      features={[
        "Smooth 60fps canvas rendering",
        "Progressive difficulty (aliens speed up)",
        "Score tracking"
      ]}
      faqs={[]}
    >
      <div className="flex flex-col items-center gap-6 max-w-4xl mx-auto">
        <div className="w-full max-w-[800px] flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm">
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Score</div>
            <div className="text-3xl font-black text-primary">{score}</div>
          </div>
        </div>

        <div className="relative rounded-2xl overflow-hidden border border-border bg-black shadow-xl" style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}>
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
                    <h3 className="text-3xl font-black mb-2 text-white">Space Invaders</h3>
                    <p className="text-muted-foreground mb-6">Use arrow keys to move, Space to shoot</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <Play className="w-5 h-5" /> Start Game
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-destructive">Game Over</h3>
                    <p className="text-muted-foreground mb-6">The aliens invaded! Score: {score}</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <RotateCcw className="w-5 h-5" /> Try Again
                    </button>
                  </>
                )}
                {gameState === "won" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-success">Earth Saved!</h3>
                    <p className="text-muted-foreground mb-6">You destroyed them all! Score: {score}</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-success hover:bg-success/90 transition-colors">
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
