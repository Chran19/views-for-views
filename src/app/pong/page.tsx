"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw } from "lucide-react";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 100;
const BALL_SIZE = 12;
const WINNING_SCORE = 5;

type GameState = "start" | "playing" | "gameover";

export default function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("start");
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const requestRef = useRef<number | null>(null);

  const stateRef = useRef({
    ballX: CANVAS_WIDTH / 2,
    ballY: CANVAS_HEIGHT / 2,
    ballVelocityX: 5,
    ballVelocityY: 5,
    playerY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    aiY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    upPressed: false,
    downPressed: false,
    playerScore: 0,
    aiScore: 0,
    state: "start" as GameState,
  });

  const resetGame = () => {
    stateRef.current = {
      ballX: CANVAS_WIDTH / 2,
      ballY: CANVAS_HEIGHT / 2,
      ballVelocityX: 5 * (Math.random() > 0.5 ? 1 : -1),
      ballVelocityY: 5 * (Math.random() > 0.5 ? 1 : -1),
      playerY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      aiY: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      upPressed: false,
      downPressed: false,
      playerScore: 0,
      aiScore: 0,
      state: "playing",
    };
    setPlayerScore(0);
    setAiScore(0);
    setGameState("playing");
  };

  const resetBall = () => {
    stateRef.current.ballX = CANVAS_WIDTH / 2;
    stateRef.current.ballY = CANVAS_HEIGHT / 2;
    stateRef.current.ballVelocityX = -stateRef.current.ballVelocityX;
    stateRef.current.ballVelocityY = 5 * (Math.random() > 0.5 ? 1 : -1);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Up" || e.key === "ArrowUp" || e.key === "w") {
        stateRef.current.upPressed = true;
      } else if (e.key === "Down" || e.key === "ArrowDown" || e.key === "s") {
        stateRef.current.downPressed = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Up" || e.key === "ArrowUp" || e.key === "w") {
        stateRef.current.upPressed = false;
      } else if (e.key === "Down" || e.key === "ArrowDown" || e.key === "s") {
        stateRef.current.downPressed = false;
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

    if (s.state !== "playing") return;

    // Draw center dashed line
    ctx.beginPath();
    ctx.setLineDash([10, 15]);
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.closePath();

    // Draw Player Paddle
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(20, s.playerY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw AI Paddle
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(CANVAS_WIDTH - 20 - PADDLE_WIDTH, s.aiY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw Ball
    ctx.beginPath();
    ctx.arc(s.ballX, s.ballY, BALL_SIZE, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.closePath();

    // Move Player
    if (s.upPressed && s.playerY > 0) {
      s.playerY -= 7;
    } else if (s.downPressed && s.playerY < CANVAS_HEIGHT - PADDLE_HEIGHT) {
      s.playerY += 7;
    }

    // Move AI (Simple tracking)
    const aiCenter = s.aiY + PADDLE_HEIGHT / 2;
    // Delay AI slightly so it's beatable
    if (aiCenter < s.ballY - 10) {
      s.aiY += 4.5;
    } else if (aiCenter > s.ballY + 10) {
      s.aiY -= 4.5;
    }
    // Clamp AI
    s.aiY = Math.max(0, Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, s.aiY));

    // Move Ball
    s.ballX += s.ballVelocityX;
    s.ballY += s.ballVelocityY;

    // Ball Collision with top/bottom walls
    if (s.ballY - BALL_SIZE < 0 || s.ballY + BALL_SIZE > CANVAS_HEIGHT) {
      s.ballVelocityY = -s.ballVelocityY;
    }

    // Ball Collision with Player Paddle
    if (s.ballX - BALL_SIZE < 20 + PADDLE_WIDTH && s.ballX > 20) {
      if (s.ballY > s.playerY && s.ballY < s.playerY + PADDLE_HEIGHT) {
        s.ballVelocityX = -s.ballVelocityX;
        s.ballX = 20 + PADDLE_WIDTH + BALL_SIZE; // Prevent sticking
        
        // Add spin based on where it hit
        const hitPoint = s.ballY - (s.playerY + PADDLE_HEIGHT / 2);
        s.ballVelocityY = hitPoint * 0.15;
      }
    }

    // Ball Collision with AI Paddle
    if (s.ballX + BALL_SIZE > CANVAS_WIDTH - 20 - PADDLE_WIDTH && s.ballX < CANVAS_WIDTH - 20) {
      if (s.ballY > s.aiY && s.ballY < s.aiY + PADDLE_HEIGHT) {
        s.ballVelocityX = -s.ballVelocityX;
        s.ballX = CANVAS_WIDTH - 20 - PADDLE_WIDTH - BALL_SIZE; // Prevent sticking
        
        const hitPoint = s.ballY - (s.aiY + PADDLE_HEIGHT / 2);
        s.ballVelocityY = hitPoint * 0.15;
      }
    }

    // Score points
    if (s.ballX < 0) {
      s.aiScore++;
      setAiScore(s.aiScore);
      if (s.aiScore >= WINNING_SCORE) {
        s.state = "gameover";
        setGameState("gameover");
      } else {
        resetBall();
      }
    } else if (s.ballX > CANVAS_WIDTH) {
      s.playerScore++;
      setPlayerScore(s.playerScore);
      if (s.playerScore >= WINNING_SCORE) {
        s.state = "gameover";
        setGameState("gameover");
      } else {
        resetBall();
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
      title="Pong"
      description="Classic 2D retro table tennis game. First to 5 points wins!"
      slug="pong"
      howToUse={[
        "Use Up and Down arrow keys or W/S to move your paddle (left side).",
        "Block the ball from passing your paddle.",
        "Try to hit the ball past the AI opponent (right side)."
      ]}
      features={[
        "Smooth 60fps canvas physics",
        "Adaptive AI opponent",
        "Score tracking"
      ]}
      faqs={[]}
    >
      <div className="flex flex-col items-center gap-6 max-w-4xl mx-auto">
        <div className="w-full flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm">
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Player</div>
            <div className="text-3xl font-black text-primary">{playerScore}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">AI CPU</div>
            <div className="text-3xl font-black text-destructive">{aiScore}</div>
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
                    <h3 className="text-3xl font-black mb-2">Pong</h3>
                    <p className="text-muted-foreground mb-6">First to 5 points wins</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors">
                      <Play className="w-5 h-5" /> Start Game
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <>
                    <h3 className={`text-3xl font-black mb-2 ${playerScore >= WINNING_SCORE ? 'text-success' : 'text-destructive'}`}>
                      {playerScore >= WINNING_SCORE ? 'You Win!' : 'You Lose!'}
                    </h3>
                    <p className="text-muted-foreground mb-6">Final Score: {playerScore} - {aiScore}</p>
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
