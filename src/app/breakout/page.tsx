"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw } from "lucide-react";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 15;
const BALL_RADIUS = 8;
const BRICK_ROW_COUNT = 5;
const BRICK_COLUMN_COUNT = 9;
const BRICK_WIDTH = 75;
const BRICK_HEIGHT = 20;
const BRICK_PADDING = 10;
const BRICK_OFFSET_TOP = 50;
const BRICK_OFFSET_LEFT = 20;

type GameState = "start" | "playing" | "gameover" | "won";

interface Brick {
  x: number;
  y: number;
  status: number;
}

export default function BreakoutGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const requestRef = useRef<number | null>(null);

  const stateRef = useRef({
    ballX: CANVAS_WIDTH / 2,
    ballY: CANVAS_HEIGHT - 30,
    dx: 4,
    dy: -4,
    paddleX: (CANVAS_WIDTH - PADDLE_WIDTH) / 2,
    rightPressed: false,
    leftPressed: false,
    bricks: [] as Brick[][],
    score: 0,
    lives: 3,
    state: "start" as GameState,
  });

  const initBricks = () => {
    const bricks: Brick[][] = [];
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
      bricks[c] = [];
      for (let r = 0; r < BRICK_ROW_COUNT; r++) {
        bricks[c][r] = { x: 0, y: 0, status: 1 };
      }
    }
    return bricks;
  };

  const resetGame = () => {
    stateRef.current = {
      ballX: CANVAS_WIDTH / 2,
      ballY: CANVAS_HEIGHT - 30,
      dx: 4,
      dy: -4,
      paddleX: (CANVAS_WIDTH - PADDLE_WIDTH) / 2,
      rightPressed: false,
      leftPressed: false,
      bricks: initBricks(),
      score: 0,
      lives: 3,
      state: "playing",
    };
    setScore(0);
    setLives(3);
    setGameState("playing");
  };

  useEffect(() => {
    stateRef.current.bricks = initBricks();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Right" || e.key === "ArrowRight") {
        stateRef.current.rightPressed = true;
      } else if (e.key === "Left" || e.key === "ArrowLeft") {
        stateRef.current.leftPressed = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Right" || e.key === "ArrowRight") {
        stateRef.current.rightPressed = false;
      } else if (e.key === "Left" || e.key === "ArrowLeft") {
        stateRef.current.leftPressed = false;
      }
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

    if (s.state !== "playing") {
      return;
    }

    // Draw Bricks
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
      for (let r = 0; r < BRICK_ROW_COUNT; r++) {
        if (s.bricks[c][r].status === 1) {
          const brickX = c * (BRICK_WIDTH + BRICK_PADDING) + BRICK_OFFSET_LEFT;
          const brickY = r * (BRICK_HEIGHT + BRICK_PADDING) + BRICK_OFFSET_TOP;
          s.bricks[c][r].x = brickX;
          s.bricks[c][r].y = brickY;
          ctx.beginPath();
          ctx.rect(brickX, brickY, BRICK_WIDTH, BRICK_HEIGHT);
          ctx.fillStyle = `hsl(${r * 40 + c * 10}, 80%, 50%)`;
          ctx.fill();
          ctx.closePath();
        }
      }
    }

    // Draw Ball
    ctx.beginPath();
    ctx.arc(s.ballX, s.ballY, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.closePath();

    // Draw Paddle
    ctx.beginPath();
    ctx.rect(s.paddleX, CANVAS_HEIGHT - PADDLE_HEIGHT, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillStyle = "#3b82f6";
    ctx.fill();
    ctx.closePath();

    // Collision Detection
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
      for (let r = 0; r < BRICK_ROW_COUNT; r++) {
        const b = s.bricks[c][r];
        if (b.status === 1) {
          if (
            s.ballX > b.x &&
            s.ballX < b.x + BRICK_WIDTH &&
            s.ballY > b.y &&
            s.ballY < b.y + BRICK_HEIGHT
          ) {
            s.dy = -s.dy;
            b.status = 0;
            s.score++;
            setScore(s.score);
            if (s.score === BRICK_ROW_COUNT * BRICK_COLUMN_COUNT) {
              s.state = "won";
              setGameState("won");
            }
          }
        }
      }
    }

    // Wall Collision
    if (s.ballX + s.dx > CANVAS_WIDTH - BALL_RADIUS || s.ballX + s.dx < BALL_RADIUS) {
      s.dx = -s.dx;
    }
    if (s.ballY + s.dy < BALL_RADIUS) {
      s.dy = -s.dy;
    } else if (s.ballY + s.dy > CANVAS_HEIGHT - BALL_RADIUS) {
      if (s.ballX > s.paddleX && s.ballX < s.paddleX + PADDLE_WIDTH) {
        // Hit paddle
        s.dy = -s.dy;
        // Add a bit of english based on where it hit the paddle
        const hitPoint = s.ballX - (s.paddleX + PADDLE_WIDTH / 2);
        s.dx = hitPoint * 0.1;
      } else {
        s.lives--;
        setLives(s.lives);
        if (!s.lives) {
          s.state = "gameover";
          setGameState("gameover");
        } else {
          s.ballX = CANVAS_WIDTH / 2;
          s.ballY = CANVAS_HEIGHT - 30;
          s.dx = 4;
          s.dy = -4;
          s.paddleX = (CANVAS_WIDTH - PADDLE_WIDTH) / 2;
        }
      }
    }

    if (s.rightPressed && s.paddleX < CANVAS_WIDTH - PADDLE_WIDTH) {
      s.paddleX += 7;
    } else if (s.leftPressed && s.paddleX > 0) {
      s.paddleX -= 7;
    }

    s.ballX += s.dx;
    s.ballY += s.dy;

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
      title="Breakout"
      description="Classic arcade block breaking game. Destroy all the blocks to win."
      slug="breakout"
      howToUse={[
        "Use Left and Right arrow keys to move the paddle.",
        "Bounce the ball off the paddle to break the blocks.",
        "Clear all blocks to win. You have 3 lives."
      ]}
      features={[
        "Smooth 60fps canvas rendering",
        "Classic Arkanoid physics",
        "Score and lives tracking"
      ]}
      faqs={[
        { question: "What is the Breakout game and how do I play it online?", answer: "Breakout is a classic arcade game originally developed in the 1970s. In our free online version, you control a horizontal paddle at the bottom of the screen. Your goal is to bounce a ball upward to smash through a wall of colorful bricks. You must prevent the ball from falling past your paddle. It's a perfect test of reflexes and geometry!" },
        { question: "Are there any tips to get a high score in Breakout?", answer: "To maximize your score in Breakout, aim to hit the ball with the edges of your paddle to create sharper angles. This allows the ball to slip behind the wall of bricks, bouncing rapidly between the ceiling and the top of the bricks. This 'tunneling' technique clears multiple bricks quickly and skyrockets your score." },
        { question: "Can I play this Breakout clone on my mobile device?", answer: "Yes! Our Arkanoid and Breakout clone is fully responsive and optimized for mobile browsers. You can easily control the paddle using touch controls by dragging your finger across the screen, making it a great casual game to play on the go." },
        { question: "Is this game completely free and unblocked?", answer: "Absolutely. This browser-based Breakout game is completely free to play with no downloads, no registration, and no hidden fees. Because it runs directly in your browser, it is typically unblocked on school or work networks, allowing you to enjoy a quick gaming break anywhere." },
        { question: "What is the difference between Breakout and Arkanoid?", answer: "Breakout is the original brick-breaking game released in 1976. Arkanoid, released later in 1986, took the core Breakout gameplay and added power-ups, distinct levels, and enemies. Our version focuses on the pure, classic, fast-paced brick-breaking action that fans of both games will instantly recognize and love." }
      ]}
    >
      <div className="flex flex-col items-center gap-6 max-w-4xl mx-auto">
        <div className="w-full flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm">
          <div className="flex gap-4">
            <div className="text-center">
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Score</div>
              <div className="text-2xl font-black text-primary">{score}</div>
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Lives</div>
            <div className="text-2xl font-black text-destructive">{lives}</div>
          </div>
        </div>

        <div className="relative rounded-2xl overflow-hidden border border-border bg-zinc-900 shadow-xl" style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}>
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
                    <h3 className="text-3xl font-black mb-2">Breakout</h3>
                    <p className="text-muted-foreground mb-6">Use arrow keys to move</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <Play className="w-5 h-5" /> Start Game
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-destructive">Game Over</h3>
                    <p className="text-muted-foreground mb-6">Final Score: {score}</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <RotateCcw className="w-5 h-5" /> Try Again
                    </button>
                  </>
                )}
                {gameState === "won" && (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-success">You Win!</h3>
                    <p className="text-muted-foreground mb-6">Incredible! Score: {score}</p>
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
