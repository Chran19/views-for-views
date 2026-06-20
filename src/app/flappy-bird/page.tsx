"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw, Skull } from "lucide-react";

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 600;
const GRAVITY = 0.6;
const JUMP = -8;
const PIPE_WIDTH = 60;
const PIPE_GAP = 150;
const PIPE_SPEED = 3;
const GROUND_HEIGHT = 50;

type GameState = "start" | "playing" | "gameover";
type LogicState = "start" | "playing" | "falling" | "gameover";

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

  const audioCtxRef = useRef<AudioContext | null>(null);
  const buffersRef = useRef<Record<string, AudioBuffer>>({});

  const stateRef = useRef({
    birdY: CANVAS_HEIGHT / 2,
    birdVelocity: 0,
    birdRotation: 0,
    pipes: [] as Pipe[],
    score: 0,
    frames: 0,
    state: "start" as LogicState,
    bgOffsetX: 0,
    showGameOver: false,
  });

  useEffect(() => {
    // Initialize Web Audio API for zero-latency game sounds
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    const loadSound = async (key: string, url: string) => {
      try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        buffersRef.current[key] = audioBuffer;
      } catch (err) {
        console.error("Failed to load sound:", key, err);
      }
    };

    loadSound("flap", "/sounds/flappy-bird/flap.mp3");
    loadSound("point", "/sounds/flappy-bird/point.mp3");
    loadSound("hit", "/sounds/flappy-bird/hit.mp3");
    loadSound("die", "/sounds/flappy-bird/die.mp3");

    return () => {
      ctx.close();
    };
  }, []);

  const playSound = (sound: string, volume: number = 1.0) => {
    const ctx = audioCtxRef.current;
    const buffer = buffersRef.current[sound];
    
    if (ctx && buffer) {
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      
      const gainNode = ctx.createGain();
      gainNode.gain.value = volume;
      
      source.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      // If the flap sound STILL feels delayed, it's likely because the mp3 file itself 
      // has a few milliseconds of pure silence before the sound actually starts.
      // We can skip the first 30ms of the file just in case by doing: source.start(0, 0.03)
      const skipTime = sound === "flap" ? 0.04 : 0; 
      source.start(0, skipTime);
    }
  };

  const resetGame = () => {
    stateRef.current = {
      ...stateRef.current,
      birdY: CANVAS_HEIGHT / 2,
      birdVelocity: 0,
      birdRotation: 0,
      pipes: [],
      score: 0,
      frames: 0,
      state: "playing",
      bgOffsetX: 0,
      showGameOver: false,
    };
    setScore(0);
    setGameState("playing");
  };

  const jump = (e?: React.PointerEvent | KeyboardEvent) => {
    if (stateRef.current.state === "playing") {
      stateRef.current.birdVelocity = JUMP;
      playSound("flap", 0.8);
    } else if (stateRef.current.state === "start") {
      resetGame();
      stateRef.current.birdVelocity = JUMP; // Instantly jump when starting
      playSound("flap", 0.8);
    } else if (stateRef.current.state === "gameover" && stateRef.current.showGameOver) {
      resetGame();
      stateRef.current.birdVelocity = JUMP; // Instantly jump when starting
      playSound("flap", 0.8);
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
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const drawPipe = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, isTop: boolean) => {
    const capHeight = 25;
    const capWidth = width + 10;
    const capX = x - 5;
    const capY = isTop ? y + height - capHeight : y;
    
    ctx.fillStyle = "#73bf2e"; // Light green
    ctx.fillRect(x, y, width, height);
    
    ctx.strokeStyle = "#543847"; // Dark border
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);
    
    ctx.fillStyle = "#9de858";
    ctx.fillRect(x + 5, y, 10, height);
    
    ctx.fillStyle = "#73bf2e";
    ctx.fillRect(capX, capY, capWidth, capHeight);
    
    ctx.strokeRect(capX, capY, capWidth, capHeight);
    
    ctx.fillStyle = "#9de858";
    ctx.fillRect(capX + 5, capY, 10, capHeight);
  };

  const drawBird = (ctx: CanvasRenderingContext2D, x: number, y: number, rotation: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.fillStyle = "#f3c70f";
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#543847";
    ctx.stroke();
    
    ctx.fillStyle = "#fcf9eb";
    ctx.beginPath();
    ctx.ellipse(-5, 2, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e86101";
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(20, -2);
    ctx.lineTo(20, 6);
    ctx.lineTo(8, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(6, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(8, -6, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const triggerFall = () => {
    if (stateRef.current.state === "falling" || stateRef.current.state === "gameover") return;
    playSound("hit", 0.7);
    setTimeout(() => playSound("die", 0.7), 300);
    stateRef.current.state = "falling";
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const s = stateRef.current;

    ctx.fillStyle = "#71c5cf";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = "#d0f4f7";
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT - 100, CANVAS_WIDTH, 100);
    ctx.fillStyle = "#a8e5ea";
    ctx.fillRect(50, CANVAS_HEIGHT - GROUND_HEIGHT - 150, 60, 150);
    ctx.fillRect(150, CANVAS_HEIGHT - GROUND_HEIGHT - 120, 80, 120);
    ctx.fillRect(300, CANVAS_HEIGHT - GROUND_HEIGHT - 180, 70, 180);

    if (s.state === "playing") {
      s.birdVelocity += GRAVITY;
      s.birdY += s.birdVelocity;
      s.bgOffsetX = (s.bgOffsetX + PIPE_SPEED) % 40;

      if (s.birdVelocity < 0) {
        s.birdRotation = -Math.PI / 6;
      } else {
        s.birdRotation = Math.min(Math.PI / 2, (s.birdVelocity / 15) * (Math.PI / 2));
      }

      if (s.frames % 90 === 0) {
        const minHeight = 50;
        const maxHeight = CANVAS_HEIGHT - GROUND_HEIGHT - PIPE_GAP - 50;
        const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
        s.pipes.push({ x: CANVAS_WIDTH, topHeight, passed: false });
      }

      for (let i = 0; i < s.pipes.length; i++) {
        const p = s.pipes[i];
        p.x -= PIPE_SPEED;

        if (p.x + PIPE_WIDTH < CANVAS_WIDTH / 2 && !p.passed) {
          s.score++;
          setScore(s.score);
          p.passed = true;
          playSound("point", 0.1); // Reduced from 0.3
        }

        const birdLeft = CANVAS_WIDTH / 2 - 12;
        const birdRight = CANVAS_WIDTH / 2 + 12;
        const birdTop = s.birdY - 12;
        const birdBottom = s.birdY + 12;

        if (
          birdRight > p.x && 
          birdLeft < p.x + PIPE_WIDTH && 
          (birdTop < p.topHeight || birdBottom > p.topHeight + PIPE_GAP)
        ) {
          triggerFall();
        }
      }

      if (s.pipes.length > 0 && s.pipes[0].x < -PIPE_WIDTH - 20) {
        s.pipes.shift();
      }

      if (s.birdY > CANVAS_HEIGHT - GROUND_HEIGHT - 15) {
        s.birdY = CANVAS_HEIGHT - GROUND_HEIGHT - 15;
        triggerFall();
      }
      
      if (s.birdY < -15) {
        s.birdY = -15;
        triggerFall();
      }

      s.frames++;
    } else if (s.state === "falling") {
      // Bird falls at normal gravity (slower)
      if (s.birdY < CANVAS_HEIGHT - GROUND_HEIGHT - 15) {
        s.birdVelocity += GRAVITY; 
        s.birdY += s.birdVelocity;
        s.birdRotation = Math.PI / 2;
        if (s.birdY > CANVAS_HEIGHT - GROUND_HEIGHT - 15) {
            s.birdY = CANVAS_HEIGHT - GROUND_HEIGHT - 15;
        }
      }

      // Once it hits the ground, trigger the actual Game Over UI
      if (s.birdY >= CANVAS_HEIGHT - GROUND_HEIGHT - 15) {
        s.state = "gameover";
        
        // Wait 800ms after hitting the floor before showing the modal
        setTimeout(() => {
          s.showGameOver = true;
          setGameState("gameover");
          setBestScore(prev => Math.max(prev, s.score));
        }, 800);
      }
    }

    for (let i = 0; i < s.pipes.length; i++) {
      const p = s.pipes[i];
      drawPipe(ctx, p.x, 0, PIPE_WIDTH, p.topHeight, true);
      drawPipe(ctx, p.x, p.topHeight + PIPE_GAP, PIPE_WIDTH, CANVAS_HEIGHT - GROUND_HEIGHT - p.topHeight - PIPE_GAP, false);
    }

    ctx.fillStyle = "#ded895";
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT, CANVAS_WIDTH, GROUND_HEIGHT);
    ctx.fillStyle = "#543847";
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT, CANVAS_WIDTH, 4);
    ctx.fillStyle = "#73bf2e";
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT + 4, CANVAS_WIDTH, 12);
    ctx.fillStyle = "#9de858";
    for(let i = 0; i < CANVAS_WIDTH + 40; i+= 40) {
      ctx.beginPath();
      ctx.moveTo(i - s.bgOffsetX, CANVAS_HEIGHT - GROUND_HEIGHT + 4);
      ctx.lineTo(i + 20 - s.bgOffsetX, CANVAS_HEIGHT - GROUND_HEIGHT + 4);
      ctx.lineTo(i + 10 - s.bgOffsetX, CANVAS_HEIGHT - GROUND_HEIGHT + 16);
      ctx.lineTo(i - 10 - s.bgOffsetX, CANVAS_HEIGHT - GROUND_HEIGHT + 16);
      ctx.fill();
    }
    ctx.fillStyle = "#543847";
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT + 16, CANVAS_WIDTH, 4);

    drawBird(ctx, CANVAS_WIDTH / 2, s.birdY, s.birdRotation);
  };

  useEffect(() => {
    let rafId: number;
    let lastTime = performance.now();
    const interval = 1000 / 60; // Target 60 FPS

    const loop = (currentTime: number) => {
      rafId = requestAnimationFrame(loop);
      const deltaTime = currentTime - lastTime;

      if (deltaTime >= interval) {
        lastTime = currentTime - (deltaTime % interval);
        draw();
      }
    };
    
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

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
      faqs={[
        { question: "How do I play this free Flappy Bird clone?", answer: "Playing is incredibly simple but challenging to master. Click your mouse or tap the screen to make the bird flap its wings and jump upward. Gravity constantly pulls the bird down. Your goal is to carefully time your flaps to navigate the bird through the gaps between the green pipes." },
        { question: "What is the highest possible score?", answer: "The game features infinite, randomly generated pipes, meaning there is theoretically no maximum score. The game ends only when you make a mistake and hit a pipe or the ground. Challenge your friends to see who can achieve the ultimate high score!" },
        { question: "Why is Flappy Bird so notoriously difficult?", answer: "The difficulty comes from the game's physics. The bird drops quickly, and the gaps between the pipes require precise timing. A single millimeter of miscalculation results in an instant 'Game Over', making it a highly addictive test of patience and muscle memory." },
        { question: "Is this game unblocked for school or work?", answer: "Yes! Because this Flappy Bird alternative runs entirely via HTML5 in your web browser, it doesn't require any downloads, flash players, or app store installations. It is typically unblocked on restricted networks, making it the perfect casual browser game." },
        { question: "Does the game save my progress?", answer: "While the game does not feature saved levels (as it is an endless runner), your 'Best Score' is actively tracked during your session. Keep playing to beat your personal best!" }
      ]}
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
          className="relative rounded-2xl overflow-hidden border-4 border-border bg-sky-300 shadow-xl cursor-pointer select-none touch-none" 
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
            <div className={`absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center pointer-events-none transition-opacity duration-700 ${gameState === 'start' ? '' : 'animate-in fade-in'}`}>
              <div 
                className="bg-surface p-8 rounded-3xl text-center border border-border shadow-2xl max-w-xs w-full pointer-events-none animate-in slide-in-from-bottom-10 fade-in duration-500"
              >
                {gameState === "start" && (
                  <>
                    <h3 className="text-4xl font-black mb-2" style={{ fontFamily: "monospace", color: "#f3c70f", WebkitTextStroke: "2px #543847" }}>Flappy Bird</h3>
                    <p className="text-muted-foreground mb-6 font-bold">Click here to jump</p>
                    <button className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary transition-colors pointer-events-none">
                      <Play className="w-5 h-5" /> Start Game
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <div className="flex flex-col items-center">
                    <div className="animate-in zoom-in fade-in duration-500" style={{ animationDelay: "400ms", animationFillMode: "both" }}>
                      <Skull className="w-16 h-16 text-destructive mb-4 mx-auto drop-shadow-md" />
                      <h3 className="text-4xl font-black mb-2 text-destructive">Game Over</h3>
                    </div>
                    
                    <div className="animate-in slide-in-from-bottom-4 fade-in duration-500 w-full" style={{ animationDelay: "1000ms", animationFillMode: "both" }}>
                      <div className="bg-muted/50 rounded-xl p-4 mb-6 mt-4">
                        <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Score</p>
                        <p className="text-4xl font-black text-primary">{score}</p>
                      </div>
                      <button className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary transition-colors pointer-events-none shadow-lg">
                        <RotateCcw className="w-5 h-5" /> Play Again
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
