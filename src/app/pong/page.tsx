"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw, Volume2, VolumeX, Keyboard, MousePointer, Shield, Flame, Zap, Award, Sparkles, Music } from "lucide-react";

// Dimensions
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const PADDLE_WIDTH = 15;
const PADDLE_HEIGHT = 90;
const BALL_RADIUS = 8;
const WINNING_SCORE = 7;

type GameState = "start" | "playing" | "paused" | "gameover";
type Difficulty = "easy" | "medium" | "hard" | "impossible";
type ControlScheme = "keyboard" | "mouse";
type PowerUpType =
  | "GROW_PADDLE"
  | "SHRINK_PADDLE"
  | "MULTI_BALL"
  | "STICKY_PADDLE"
  | "SLOW_BALL"
  | "SAFETY_NET"
  | "FIREBALL";

const POWERUP_DURATIONS: Record<PowerUpType, number> = {
  GROW_PADDLE: 10,
  SHRINK_PADDLE: 10,
  MULTI_BALL: 0,
  STICKY_PADDLE: 8,
  SLOW_BALL: 8,
  SAFETY_NET: 12,
  FIREBALL: 6,
};

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
  radius: number;
  isFireball: boolean;
  speedMultiplier: number;
  isStuck: boolean;
  paddleOffset: number;
  lastHitBy: "player" | "ai" | null;
}

interface PowerUp {
  x: number;
  y: number;
  vy: number;
  type: PowerUpType;
  radius: number;
  pulse: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
}

interface ActivePowerUp {
  type: PowerUpType;
  timeLeft: number;
  duration: number;
}

interface Theme {
  name: string;
  bgClass: string;
  canvasBg: string;
  playerColor: string;
  aiColor: string;
  ballColor: string;
  shieldColor: string;
  gridColor: string;
  accentColor: string;
}

const THEMES: Record<string, Theme> = {
  cyberpunk: {
    name: "Cyberpunk Neon",
    bgClass: "bg-zinc-950 text-zinc-100",
    canvasBg: "#09090b",
    playerColor: "#06b6d4", // Cyan
    aiColor: "#ec4899", // Pink
    ballColor: "#ffffff",
    shieldColor: "rgba(6, 182, 212, 0.4)",
    gridColor: "rgba(6, 182, 212, 0.03)",
    accentColor: "#06b6d4",
  },
  vaporwave: {
    name: "Vaporwave Sunset",
    bgClass: "bg-slate-900 text-pink-100",
    canvasBg: "#1e1b4b", // Indigo
    playerColor: "#ff71ce",
    aiColor: "#01cdfe",
    ballColor: "#fffb96",
    shieldColor: "rgba(255, 113, 206, 0.4)",
    gridColor: "rgba(255, 113, 206, 0.04)",
    accentColor: "#ff71ce",
  },
  casino: {
    name: "Casino Emerald",
    bgClass: "bg-emerald-950 text-emerald-50",
    canvasBg: "#022c22",
    playerColor: "#fbbf24", // Gold
    aiColor: "#ef4444", // Red
    ballColor: "#ffffff",
    shieldColor: "rgba(251, 191, 36, 0.35)",
    gridColor: "rgba(251, 191, 36, 0.03)",
    accentColor: "#fbbf24",
  },
  midnight: {
    name: "Midnight Mono",
    bgClass: "bg-zinc-950 text-zinc-100",
    canvasBg: "#020202",
    playerColor: "#06b6d4",
    aiColor: "#94a3b8",
    ballColor: "#06b6d4",
    shieldColor: "rgba(6, 182, 212, 0.25)",
    gridColor: "rgba(255, 255, 255, 0.02)",
    accentColor: "#06b6d4",
  },
};

// Procedural audio synth
class AudioEngine {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;

  init() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playOscillator(freqStart: number, freqEnd: number, duration: number, type: OscillatorType = "sine", gainStart: number = 0.1) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }

      gainNode.gain.setValueAtTime(gainStart, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (err) {
      console.warn("Audio error:", err);
    }
  }

  playWallBounce() {
    this.playOscillator(330, 330, 0.06, "triangle", 0.12);
  }

  playPaddleHit() {
    this.playOscillator(200, 150, 0.1, "triangle", 0.25);
  }

  playSteelHit() {
    this.playOscillator(880, 580, 0.1, "sine", 0.1);
  }

  playGoalScored() {
    this.playOscillator(440, 880, 0.3, "sine", 0.12);
  }

  playGoalLost() {
    this.playOscillator(220, 110, 0.4, "sawtooth", 0.15);
  }

  playPowerup() {
    try {
      this.init();
      if (this.muted || !this.ctx) return;
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playOscillator(freq, freq, 0.12, "sine", 0.08);
        }, idx * 60);
      });
    } catch (_) {}
  }

  playPowerdown() {
    try {
      this.init();
      if (this.muted || !this.ctx) return;
      const notes = [523.25, 392.00, 329.63, 261.63]; // C5, G4, E4, C4
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playOscillator(freq, freq, 0.12, "sine", 0.08);
        }, idx * 60);
      });
    } catch (_) {}
  }

  playGameOver() {
    this.playOscillator(180, 60, 0.8, "sawtooth", 0.2);
  }

  playWin() {
    try {
      this.init();
      if (this.muted || !this.ctx) return;
      const chord = [261.63, 329.63, 392.00, 523.25];
      chord.forEach((freq) => {
        this.playOscillator(freq, freq * 1.5, 0.5, "sine", 0.05);
      });
    } catch (_) {}
  }
}

// Procedural music player
class MusicPlayer {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  public isPlaying: boolean = false;
  private timerId: any = null;
  private step: number = 0;

  // Bassline progression in G minor
  private melody = [
    { note: 98.0, len: 0.25 },  // G2
    { note: 116.54, len: 0.25 }, // Bb2
    { note: 146.83, len: 0.25 }, // D3
    { note: 116.54, len: 0.25 }, // Bb2
    { note: 110.0, len: 0.25 },  // A2
    { note: 130.81, len: 0.25 }, // C3
    { note: 146.83, len: 0.25 }, // D3
    { note: 130.81, len: 0.25 }, // C3
    { note: 87.31, len: 0.25 },  // F2
    { note: 103.83, len: 0.25 }, // Ab2
    { note: 130.81, len: 0.25 }, // C3
    { note: 103.83, len: 0.25 }, // Ab2
    { note: 98.0, len: 0.25 },   // G2
    { note: 146.83, len: 0.25 }, // D3
    { note: 196.0, len: 0.25 },  // G3
    { note: 146.83, len: 0.25 }, // D3
  ];

  start(audioCtx: AudioContext) {
    if (this.isPlaying) return;
    this.ctx = audioCtx;
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(0.012, this.ctx.currentTime);
    this.gainNode.connect(this.ctx.destination);
    this.isPlaying = true;
    this.step = 0;
    this.playNext();
  }

  private playNext() {
    if (!this.isPlaying || !this.ctx || !this.gainNode) return;

    try {
      const now = this.ctx.currentTime;
      const current = this.melody[this.step % this.melody.length];

      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(current.note, now);

      oscGain.gain.setValueAtTime(0.008, now);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + current.len * 0.95);

      osc.connect(oscGain);
      oscGain.connect(this.gainNode);

      osc.start(now);
      osc.stop(now + current.len);

      this.step++;
      this.timerId = setTimeout(() => {
        this.playNext();
      }, current.len * 1000);
    } catch (_) {}
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}

export default function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  // States
  const [gameState, setGameState] = useState<GameState>("start");
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [longestRally, setLongestRally] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [controlScheme, setControlScheme] = useState<ControlScheme>("keyboard");
  const [activeThemeName, setActiveThemeName] = useState<keyof typeof THEMES>("cyberpunk");
  const [sfxMuted, setSfxMuted] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Active power-ups list for UI
  const [playerActivePowerUps, setPlayerActivePowerUps] = useState<
    { type: PowerUpType; timeLeft: number; duration: number }[]
  >([]);
  const [aiActivePowerUps, setAiActivePowerUps] = useState<
    { type: PowerUpType; timeLeft: number; duration: number }[]
  >([]);

  // Sound Engine Refs
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const musicPlayerRef = useRef<MusicPlayer | null>(null);

  if (!audioEngineRef.current || !audioEngineRef.current.playSteelHit) {
    audioEngineRef.current = new AudioEngine();
  }
  if (!musicPlayerRef.current) {
    musicPlayerRef.current = new MusicPlayer();
  }

  // Ref tracking game physics frame updates at 60 FPS
  const stateRef = useRef({
    balls: [] as Ball[],
    powerups: [] as PowerUp[],
    particles: [] as Particle[],
    playerPowerUps: {
      GROW_PADDLE: 0,
      SHRINK_PADDLE: 0,
      MULTI_BALL: 0,
      STICKY_PADDLE: 0,
      SLOW_BALL: 0,
      SAFETY_NET: 0,
      FIREBALL: 0,
    } as Record<PowerUpType, number>,
    aiPowerUps: {
      GROW_PADDLE: 0,
      SHRINK_PADDLE: 0,
      MULTI_BALL: 0,
      STICKY_PADDLE: 0,
      SLOW_BALL: 0,
      SAFETY_NET: 0,
      FIREBALL: 0,
    } as Record<PowerUpType, number>,
    playerY: (CANVAS_HEIGHT - PADDLE_HEIGHT) / 2,
    aiY: (CANVAS_HEIGHT - PADDLE_HEIGHT) / 2,
    upPressed: false,
    downPressed: false,
    playerScore: 0,
    aiScore: 0,
    state: "start" as GameState,
    difficulty: "medium" as Difficulty,
    powerupTimer: 0,
    shakeTime: 0,
    shakeIntensity: 0,
    frameCount: 0,
    rallyCount: 0,
    longestRally: 0,
  });

  useEffect(() => {
    // Read High Score
    const saved = localStorage.getItem("pong_longest_rally");
    if (saved) {
      setLongestRally(parseInt(saved, 10));
    }
  }, []);

  const triggerShake = (intensity = 6, frames = 8) => {
    const s = stateRef.current;
    s.shakeIntensity = intensity;
    s.shakeTime = frames;
  };

  const getVelocity = (d: Difficulty) => {
    if (d === "easy") return 4.5;
    if (d === "hard") return 6.5;
    if (d === "impossible") return 8.0;
    return 5.2; // Medium
  };

  const getPaddleHeight = (owner: "player" | "ai") => {
    const s = stateRef.current;
    const powerups = owner === "player" ? s.playerPowerUps : s.aiPowerUps;
    if (powerups.GROW_PADDLE > 0) return Math.round(PADDLE_HEIGHT * 1.45);
    if (powerups.SHRINK_PADDLE > 0) return Math.round(PADDLE_HEIGHT * 0.7);
    return PADDLE_HEIGHT;
  };

  const resetGame = () => {
    audioEngineRef.current?.init();
    if (musicPlaying && audioEngineRef.current?.init) {
      const ctx = (audioEngineRef.current as any).ctx;
      if (ctx) musicPlayerRef.current?.start(ctx);
    }

    const s = stateRef.current;
    const speed = getVelocity(difficulty);

    s.balls = [
      {
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT / 2,
        dx: speed * (Math.random() > 0.5 ? 1 : -1),
        dy: (Math.random() - 0.5) * 4,
        radius: BALL_RADIUS,
        isFireball: false,
        speedMultiplier: 1,
        isStuck: false,
        paddleOffset: 0,
        lastHitBy: null,
      },
    ];

    s.powerups = [];
    s.particles = [];
    s.playerPowerUps = {
      GROW_PADDLE: 0,
      SHRINK_PADDLE: 0,
      MULTI_BALL: 0,
      STICKY_PADDLE: 0,
      SLOW_BALL: 0,
      SAFETY_NET: 0,
      FIREBALL: 0,
    };
    s.aiPowerUps = {
      GROW_PADDLE: 0,
      SHRINK_PADDLE: 0,
      MULTI_BALL: 0,
      STICKY_PADDLE: 0,
      SLOW_BALL: 0,
      SAFETY_NET: 0,
      FIREBALL: 0,
    };

    s.playerY = (CANVAS_HEIGHT - PADDLE_HEIGHT) / 2;
    s.aiY = (CANVAS_HEIGHT - PADDLE_HEIGHT) / 2;
    s.upPressed = false;
    s.downPressed = false;
    s.playerScore = 0;
    s.aiScore = 0;
    s.state = "playing";
    s.difficulty = difficulty;
    s.powerupTimer = 0;
    s.rallyCount = 0;

    setPlayerScore(0);
    setAiScore(0);
    setGameState("playing");
  };

  const resetBall = (direction: -1 | 1) => {
    const s = stateRef.current;
    const speed = getVelocity(s.difficulty);
    s.balls.push({
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      dx: direction * speed,
      dy: (Math.random() - 0.5) * 5,
      radius: BALL_RADIUS,
      isFireball: false,
      speedMultiplier: 1,
      isStuck: false,
      paddleOffset: 0,
      lastHitBy: null,
    });
  };

  const changeDifficulty = (d: Difficulty) => {
    setDifficulty(d);
    stateRef.current.difficulty = d;
  };

  const handleMuteToggle = () => {
    const muted = !sfxMuted;
    setSfxMuted(muted);
    if (audioEngineRef.current) {
      audioEngineRef.current.muted = muted;
    }
  };

  const handleMusicToggle = () => {
    const play = !musicPlaying;
    setMusicPlaying(play);
    if (play && stateRef.current.state === "playing") {
      audioEngineRef.current?.init();
      const ctx = (audioEngineRef.current as any).ctx;
      if (ctx) {
        musicPlayerRef.current?.start(ctx);
      }
    } else {
      musicPlayerRef.current?.stop();
    }
  };

  const togglePause = () => {
    const s = stateRef.current;
    if (s.state === "playing") {
      s.state = "paused";
      setGameState("paused");
      musicPlayerRef.current?.stop();
    } else if (s.state === "paused") {
      s.state = "playing";
      setGameState("playing");
      if (musicPlaying) {
        audioEngineRef.current?.init();
        const ctx = (audioEngineRef.current as any).ctx;
        if (ctx) musicPlayerRef.current?.start(ctx);
      }
    }
  };

  // Keyboard Event Bindings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === "Up" || e.key === "ArrowUp" || e.key === "w") {
        s.upPressed = true;
        if (e.key === "Up" || e.key === "ArrowUp") e.preventDefault();
      } else if (e.key === "Down" || e.key === "ArrowDown" || e.key === "s") {
        s.downPressed = true;
        if (e.key === "Down" || e.key === "ArrowDown") e.preventDefault();
      } else if (e.key === "Escape") {
        togglePause();
        e.preventDefault();
      } else if (e.key === " " || e.code === "Space") {
        if (s.state === "paused") {
          togglePause();
        } else {
          const anyStuck = s.balls.some((b) => b.isStuck && b.lastHitBy === "player");
          if (anyStuck) {
            s.balls.forEach((ball) => {
              if (ball.isStuck && ball.lastHitBy === "player") {
                ball.isStuck = false;
                ball.dx = 6;
                ball.dy = (Math.random() - 0.5) * 6;
                audioEngineRef.current?.playPaddleHit();
              }
            });
          } else {
            togglePause();
          }
        }
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === "Up" || e.key === "ArrowUp" || e.key === "w") {
        s.upPressed = false;
      } else if (e.key === "Down" || e.key === "ArrowDown" || e.key === "s") {
        s.downPressed = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      musicPlayerRef.current?.stop();
    };
  }, [musicPlaying, gameState]);

  const applyPowerUp = (owner: "player" | "ai", type: PowerUpType) => {
    const s = stateRef.current;
    audioEngineRef.current?.playPowerup();
    triggerShake(5, 6);

    const buffs = owner === "player" ? s.playerPowerUps : s.aiPowerUps;

    if (type === "MULTI_BALL") {
      // Spawn extra balls
      const speed = getVelocity(s.difficulty);
      const angleMultiplier = owner === "player" ? 1 : -1;
      s.balls.push({
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT / 2 - 30,
        dx: angleMultiplier * speed,
        dy: -3.5,
        radius: BALL_RADIUS,
        isFireball: false,
        speedMultiplier: 1,
        isStuck: false,
        paddleOffset: 0,
        lastHitBy: null,
      });
      s.balls.push({
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT / 2 + 30,
        dx: angleMultiplier * speed,
        dy: 3.5,
        radius: BALL_RADIUS,
        isFireball: false,
        speedMultiplier: 1,
        isStuck: false,
        paddleOffset: 0,
        lastHitBy: null,
      });
    } else {
      buffs[type] = POWERUP_DURATIONS[type];
      // Mutual exclusion for Grow and Shrink
      if (type === "GROW_PADDLE") buffs.SHRINK_PADDLE = 0;
      if (type === "SHRINK_PADDLE") buffs.GROW_PADDLE = 0;
    }
  };

  const spawnParticles = (x: number, y: number, color: string, count = 12) => {
    const s = stateRef.current;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      s.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3,
        color,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.02,
      });
    }
  };

  // Main rendering & physics update loop
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const s = stateRef.current;
    const activeTheme = THEMES[activeThemeName];
    s.frameCount++;

    // Screen Shake translations
    let shakeX = 0;
    let shakeY = 0;
    if (s.shakeTime > 0) {
      shakeX = (Math.random() - 0.5) * s.shakeIntensity;
      shakeY = (Math.random() - 0.5) * s.shakeIntensity;
      s.shakeTime--;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Render Background
    ctx.fillStyle = activeTheme.canvasBg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw center neon dashed split line
    ctx.beginPath();
    ctx.setLineDash([12, 16]);
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.strokeStyle = activeTheme.accentColor + "33"; // Hex opacity
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.closePath();

    // Render neon grid overlays
    ctx.strokeStyle = activeTheme.gridColor;
    ctx.lineWidth = 0.8;
    for (let i = 0; i < CANVAS_WIDTH; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let j = 0; j < CANVAS_HEIGHT; j += 50) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(CANVAS_WIDTH, j);
      ctx.stroke();
    }

    // --- TIMERS TICK ---
    const tickTimers = (buffs: Record<PowerUpType, number>) => {
      Object.keys(buffs).forEach((key) => {
        const type = key as PowerUpType;
        if (buffs[type] > 0) {
          buffs[type] -= 1 / 60;
          if (buffs[type] <= 0) {
            buffs[type] = 0;
            audioEngineRef.current?.playPowerdown();
          }
        }
      });
    };
    tickTimers(s.playerPowerUps);
    tickTimers(s.aiPowerUps);

    // Sync state counters with React UI periodically
    if (s.frameCount % 10 === 0) {
      setPlayerScore(s.playerScore);
      setAiScore(s.aiScore);

      const getActiveList = (buffs: Record<PowerUpType, number>) => {
        const list: { type: PowerUpType; timeLeft: number; duration: number }[] = [];
        Object.entries(buffs).forEach(([tStr, val]) => {
          if (val > 0) {
            list.push({
              type: tStr as PowerUpType,
              timeLeft: val,
              duration: POWERUP_DURATIONS[tStr as PowerUpType],
            });
          }
        });
        return list;
      };
      setPlayerActivePowerUps(getActiveList(s.playerPowerUps));
      setAiActivePowerUps(getActiveList(s.aiPowerUps));
    }

    // --- DRAW SAFETY GOAL NETS ---
    const drawGoalNet = (x: number) => {
      ctx.beginPath();
      ctx.strokeStyle = activeTheme.shieldColor;
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 8]);
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.closePath();
    };
    if (s.playerPowerUps.SAFETY_NET > 0) drawGoalNet(4);
    if (s.aiPowerUps.SAFETY_NET > 0) drawGoalNet(CANVAS_WIDTH - 4);

    // --- PADDLES RENDER & PHYS ---
    const playerHeight = getPaddleHeight("player");
    const aiHeight = getPaddleHeight("ai");

    // Move Player Paddle
    if (controlScheme === "keyboard") {
      if (s.upPressed && s.playerY > 0) {
        s.playerY -= 7.5;
      } else if (s.downPressed && s.playerY < CANVAS_HEIGHT - playerHeight) {
        s.playerY += 7.5;
      }
    }
    // Clamp Player
    s.playerY = Math.max(0, Math.min(CANVAS_HEIGHT - playerHeight, s.playerY));

    // Move AI Paddle with delay tracking ball center
    let aiSpeed = 4.2;
    if (s.difficulty === "easy") aiSpeed = 3.0;
    else if (s.difficulty === "hard") aiSpeed = 6.2;
    else if (s.difficulty === "impossible") aiSpeed = 9.5;

    // Track closest ball traveling towards AI
    let targetBall = s.balls[0];
    let maxBallX = -1;
    s.balls.forEach((ball) => {
      if (ball.dx > 0 && ball.x > maxBallX) {
        maxBallX = ball.x;
        targetBall = ball;
      }
    });

    if (targetBall) {
      // Apply slow ball speed modifiers
      let currentAiSpeed = aiSpeed;
      if (s.aiPowerUps.SLOW_BALL > 0) currentAiSpeed *= 0.6;

      const aiCenter = s.aiY + aiHeight / 2;
      const ballCenter = targetBall.y;
      if (aiCenter < ballCenter - 14) {
        s.aiY += currentAiSpeed;
      } else if (aiCenter > ballCenter + 14) {
        s.aiY -= currentAiSpeed;
      }
    }
    s.aiY = Math.max(0, Math.min(CANVAS_HEIGHT - aiHeight, s.aiY));

    // Draw Player
    ctx.beginPath();
    ctx.fillStyle = activeTheme.playerColor;
    ctx.shadowColor = activeTheme.playerColor;
    ctx.shadowBlur = 10;
    ctx.roundRect
      ? ctx.roundRect(20, s.playerY, PADDLE_WIDTH, playerHeight, 6)
      : ctx.rect(20, s.playerY, PADDLE_WIDTH, playerHeight);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.closePath();

    // Draw AI
    ctx.beginPath();
    ctx.fillStyle = activeTheme.aiColor;
    ctx.shadowColor = activeTheme.aiColor;
    ctx.shadowBlur = 10;
    ctx.roundRect
      ? ctx.roundRect(CANVAS_WIDTH - 20 - PADDLE_WIDTH, s.aiY, PADDLE_WIDTH, aiHeight, 6)
      : ctx.rect(CANVAS_WIDTH - 20 - PADDLE_WIDTH, s.aiY, PADDLE_WIDTH, aiHeight);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.closePath();

    // --- POWERUP TOKENS TICK ---
    // Spawn token periodically
    s.powerupTimer += 1 / 60;
    if (s.powerupTimer >= 14) {
      s.powerupTimer = 0;
      if (s.powerups.length < 2) {
        const types: PowerUpType[] = [
          "GROW_PADDLE",
          "SHRINK_PADDLE",
          "MULTI_BALL",
          "STICKY_PADDLE",
          "SLOW_BALL",
          "SAFETY_NET",
          "FIREBALL",
        ];
        s.powerups.push({
          x: CANVAS_WIDTH / 2 + (Math.random() - 0.5) * 100,
          y: 60 + Math.random() * (CANVAS_HEIGHT - 120),
          vy: 0.6 * (Math.random() > 0.5 ? 1 : -1),
          type: types[Math.floor(Math.random() * types.length)],
          radius: 13,
          pulse: 0,
        });
      }
    }

    const getPowerupColor = (type: PowerUpType) => {
      switch (type) {
        case "GROW_PADDLE": return "#10b981";
        case "SHRINK_PADDLE": return "#ef4444";
        case "MULTI_BALL": return "#06b6d4";
        case "STICKY_PADDLE": return "#d946ef";
        case "SLOW_BALL": return "#3b82f6";
        case "SAFETY_NET": return "#14b8a6";
        case "FIREBALL": return "#eab308";
      }
    };

    const getPowerupLabel = (type: PowerUpType) => {
      switch (type) {
        case "GROW_PADDLE": return "+P";
        case "SHRINK_PADDLE": return "-P";
        case "MULTI_BALL": return "x3";
        case "STICKY_PADDLE": return "MAG";
        case "SLOW_BALL": return "SLW";
        case "SAFETY_NET": return "NET";
        case "FIREBALL": return "FIR";
      }
    };

    for (let i = s.powerups.length - 1; i >= 0; i--) {
      const p = s.powerups[i];
      p.y += p.vy;
      if (p.y < 30 || p.y > CANVAS_HEIGHT - 30) {
        p.vy = -p.vy;
      }
      p.pulse += 0.05;

      const dynamicRadius = p.radius + Math.sin(p.pulse) * 1.5;
      const color = getPowerupColor(p.type);

      // Render
      ctx.beginPath();
      ctx.arc(p.x, p.y, dynamicRadius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.closePath();

      // Label
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(getPowerupLabel(p.type), p.x, p.y);

      // Collection checks
      let collected = false;
      let recipient: "player" | "ai" = "player";

      // Player paddle
      if (
        p.x - p.radius <= 20 + PADDLE_WIDTH &&
        p.x + p.radius >= 20 &&
        p.y >= s.playerY &&
        p.y <= s.playerY + playerHeight
      ) {
        collected = true;
        recipient = "player";
      }

      // AI paddle
      if (
        p.x + p.radius >= CANVAS_WIDTH - 20 - PADDLE_WIDTH &&
        p.x - p.radius <= CANVAS_WIDTH - 20 &&
        p.y >= s.aiY &&
        p.y <= s.aiY + aiHeight
      ) {
        collected = true;
        recipient = "ai";
      }

      // Ball capture checking
      s.balls.forEach((ball) => {
        const dx = ball.x - p.x;
        const dy = ball.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < ball.radius + dynamicRadius) {
          collected = true;
          recipient = ball.lastHitBy || "player";
        }
      });

      if (collected) {
        applyPowerUp(recipient, p.type);
        s.powerups.splice(i, 1);
      }
    }

    // --- BALL UPDATES & COLLISIONS ---
    s.balls.forEach((ball, idx) => {
      // Stuck handling
      if (ball.isStuck) {
        if (ball.lastHitBy === "player") {
          ball.x = 20 + PADDLE_WIDTH + ball.radius;
          ball.y = s.playerY + ball.paddleOffset;
          // Sync with player height change
          ball.paddleOffset = Math.max(
            ball.radius,
            Math.min(playerHeight - ball.radius, ball.paddleOffset)
          );
        } else {
          ball.x = CANVAS_WIDTH - 20 - PADDLE_WIDTH - ball.radius;
          ball.y = s.aiY + ball.paddleOffset;
          ball.paddleOffset = Math.max(
            ball.radius,
            Math.min(aiHeight - ball.radius, ball.paddleOffset)
          );
        }
      } else {
        // Move Ball
        let speedMult = ball.speedMultiplier;
        const lastOwner = ball.lastHitBy;

        if (lastOwner === "player") {
          if (s.playerPowerUps.FIREBALL > 0) ball.isFireball = true;
          else ball.isFireball = false;
        } else if (lastOwner === "ai") {
          if (s.aiPowerUps.FIREBALL > 0) ball.isFireball = true;
          else ball.isFireball = false;
        }

        if (ball.isFireball) speedMult *= 1.5;
        if (s.playerPowerUps.SLOW_BALL > 0 || s.aiPowerUps.SLOW_BALL > 0) speedMult *= 0.7;

        ball.x += ball.dx * speedMult;
        ball.y += ball.dy * speedMult;
      }

      // Fireball smoke trails
      if (ball.isFireball && !ball.isStuck) {
        s.particles.push({
          x: ball.x,
          y: ball.y,
          vx: -ball.dx * 0.15 + (Math.random() - 0.5) * 1.5,
          vy: -ball.dy * 0.15 + (Math.random() - 0.5) * 1.5,
          radius: 2 + Math.random() * 3,
          color: Math.random() > 0.4 ? "#f97316" : "#ef4444",
          alpha: 0.7,
          decay: 0.03,
        });
      }

      // Draw ball neon trail
      if (!ball.isStuck) {
        ctx.beginPath();
        ctx.arc(ball.x - ball.dx * 0.8, ball.y - ball.dy * 0.8, ball.radius * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = ball.isFireball ? "rgba(249,115,22,0.3)" : "rgba(255,255,255,0.15)";
        ctx.fill();
        ctx.closePath();
      }

      // Wall bounce top/bottom
      if (ball.y - ball.radius < 0) {
        ball.dy = Math.abs(ball.dy);
        ball.y = ball.radius;
        audioEngineRef.current?.playWallBounce();
      } else if (ball.y + ball.radius > CANVAS_HEIGHT) {
        ball.dy = -Math.abs(ball.dy);
        ball.y = CANVAS_HEIGHT - ball.radius;
        audioEngineRef.current?.playWallBounce();
      }

      // Ball / Player Paddle collision
      if (
        ball.dx < 0 &&
        ball.x - ball.radius <= 20 + PADDLE_WIDTH &&
        ball.x - ball.radius >= 20
      ) {
        if (ball.y >= s.playerY && ball.y <= s.playerY + playerHeight) {
          ball.dx = Math.abs(ball.dx);
          ball.x = 20 + PADDLE_WIDTH + ball.radius;
          ball.lastHitBy = "player";
          s.rallyCount++;

          const hitPoint = ball.y - (s.playerY + playerHeight / 2);
          const percent = hitPoint / (playerHeight / 2);
          const totalSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
          const speed = Math.max(5.0, Math.min(totalSpeed * 1.05, 9.5));
          const maxAngle = Math.PI / 4;
          const angle = percent * maxAngle;

          ball.dx = speed * Math.cos(angle);
          ball.dy = speed * Math.sin(angle);

          audioEngineRef.current?.playPaddleHit();
          triggerShake(4, 5);

          // Sticky paddle capture
          if (s.playerPowerUps.STICKY_PADDLE > 0) {
            ball.isStuck = true;
            ball.paddleOffset = ball.y - s.playerY;
          }
        }
      }

      // Ball / AI Paddle collision
      if (
        ball.dx > 0 &&
        ball.x + ball.radius >= CANVAS_WIDTH - 20 - PADDLE_WIDTH &&
        ball.x + ball.radius <= CANVAS_WIDTH - 20
      ) {
        if (ball.y >= s.aiY && ball.y <= s.aiY + aiHeight) {
          ball.dx = -Math.abs(ball.dx);
          ball.x = CANVAS_WIDTH - 20 - PADDLE_WIDTH - ball.radius;
          ball.lastHitBy = "ai";
          s.rallyCount++;

          const hitPoint = ball.y - (s.aiY + aiHeight / 2);
          const percent = hitPoint / (aiHeight / 2);
          const totalSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
          const speed = Math.max(5.0, Math.min(totalSpeed * 1.05, 9.5));
          const maxAngle = Math.PI / 4;
          const angle = percent * maxAngle;

          ball.dx = -speed * Math.cos(angle);
          ball.dy = speed * Math.sin(angle);

          audioEngineRef.current?.playPaddleHit();
          triggerShake(4, 5);

          // AI Sticky releases after 600ms
          if (s.aiPowerUps.STICKY_PADDLE > 0) {
            ball.isStuck = true;
            ball.paddleOffset = ball.y - s.aiY;
            setTimeout(() => {
              if (ball.isStuck) {
                ball.isStuck = false;
                ball.dx = -6;
                ball.dy = (Math.random() - 0.5) * 5;
                audioEngineRef.current?.playPaddleHit();
              }
            }, 600);
          }
        }
      }

      // Draw Ball body
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = ball.isFireball ? "#f97316" : activeTheme.ballColor;
      if (ball.isFireball) {
        ctx.shadowBlur = 14;
        ctx.shadowColor = "#f97316";
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.closePath();
    });

    // Handle out of bounds / goals scoring
    for (let idx = s.balls.length - 1; idx >= 0; idx--) {
      const ball = s.balls[idx];

      // Goal AI (Left side drop)
      if (ball.x - ball.radius < 0) {
        if (s.playerPowerUps.SAFETY_NET > 0) {
          // Safety net block bounce
          ball.dx = Math.abs(ball.dx);
          ball.x = ball.radius + 8;
          s.playerPowerUps.SAFETY_NET = 0; // consumed
          audioEngineRef.current?.playSteelHit();
          triggerShake(9, 10);
          spawnParticles(6, ball.y, activeTheme.shieldColor, 20);
        } else {
          // AI CPU Scores!
          s.balls.splice(idx, 1);
          if (s.balls.length === 0) {
            s.aiScore++;
            audioEngineRef.current?.playGoalLost();
            triggerShake(12, 14);
            spawnParticles(10, ball.y, "#f43f5e", 24);

            if (s.aiScore >= WINNING_SCORE) {
              s.state = "gameover";
              setGameState("gameover");
              audioEngineRef.current?.playGameOver();
            } else {
              // Reset rally count
              s.rallyCount = 0;
              resetBall(1);
            }
          }
        }
      }
      // Goal Player (Right side drop)
      else if (ball.x + ball.radius > CANVAS_WIDTH) {
        if (s.aiPowerUps.SAFETY_NET > 0) {
          ball.dx = -Math.abs(ball.dx);
          ball.x = CANVAS_WIDTH - ball.radius - 8;
          s.aiPowerUps.SAFETY_NET = 0;
          audioEngineRef.current?.playSteelHit();
          triggerShake(9, 10);
          spawnParticles(CANVAS_WIDTH - 6, ball.y, activeTheme.shieldColor, 20);
        } else {
          // Player Scores!
          s.balls.splice(idx, 1);
          if (s.balls.length === 0) {
            s.playerScore++;
            audioEngineRef.current?.playGoalScored();
            triggerShake(12, 14);
            spawnParticles(CANVAS_WIDTH - 10, ball.y, "#0ea5e9", 24);

            // Update rally score
            if (s.rallyCount > s.longestRally) {
              s.longestRally = s.rallyCount;
              localStorage.setItem("pong_longest_rally", s.longestRally.toString());
              setLongestRally(s.longestRally);
            }

            if (s.playerScore >= WINNING_SCORE) {
              s.state = "gameover";
              setGameState("gameover");
              audioEngineRef.current?.playWin();
            } else {
              s.rallyCount = 0;
              resetBall(-1);
            }
          }
        }
      }
    }

    // --- DUST PARTICLES UPDATES ---
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        s.particles.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.closePath();
    }
    ctx.globalAlpha = 1.0; // Reset alpha

    ctx.restore();

    if (s.state === "playing") {
      requestRef.current = requestAnimationFrame(draw);
    }
  };

  // Run loop on state changes
  useEffect(() => {
    if (gameState === "playing") {
      requestRef.current = requestAnimationFrame(draw);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, activeThemeName, controlScheme]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (controlScheme !== "mouse" || gameState !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleY = CANVAS_HEIGHT / rect.height;
    const mouseY = (e.clientY - rect.top) * scaleY;

    const s = stateRef.current;
    const playerHeight = getPaddleHeight("player");
    s.playerY = mouseY - playerHeight / 2;

    if (s.playerY < 0) s.playerY = 0;
    if (s.playerY > CANVAS_HEIGHT - playerHeight) {
      s.playerY = CANVAS_HEIGHT - playerHeight;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (controlScheme !== "mouse" || gameState !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleY = CANVAS_HEIGHT / rect.height;
    const touch = e.touches[0];
    if (!touch) return;
    const touchY = (touch.clientY - rect.top) * scaleY;

    const s = stateRef.current;
    const playerHeight = getPaddleHeight("player");
    s.playerY = touchY - playerHeight / 2;

    if (s.playerY < 0) s.playerY = 0;
    if (s.playerY > CANVAS_HEIGHT - playerHeight) {
      s.playerY = CANVAS_HEIGHT - playerHeight;
    }
  };

  const handleCanvasClick = () => {
    const s = stateRef.current;
    if (gameState === "playing") {
      s.balls.forEach((ball) => {
        if (ball.isStuck && ball.lastHitBy === "player") {
          ball.isStuck = false;
          ball.dx = 6;
          ball.dy = (Math.random() - 0.5) * 6;
          audioEngineRef.current?.playPaddleHit();
        }
      });
    }
  };

  return (
    <ToolLayout
      title="Retro Arcade Pong"
      description="Classic 2D table tennis game upgraded with floating field power-ups, atmospheric synthesizer soundtracks, multiple visual themes, and local storage scores."
      slug="pong"
      howToUse={[
        "Choose control layout: Arrow Keys (Up/Down) or mouse/touch scroll tracking.",
        "Launch sticky balls by clicking in the canvas area or pressing SPACE key.",
        "Collect glowing central field powerup capsules to activate ball splits, safety nets, or fireballs.",
        "Rally consecutive times past CPU difficulty levels; first to score 7 points wins the match.",
      ]}
      features={[
        "Themes support: Cyberpunk Neon, Vaporwave Sunset, Casino Emerald, and Midnight Mono",
        "Floating field tokens caught by paddles or ball deflection",
        "Procedural synth soundtrack and SFX generators",
        "Responsive, lag-free canvas coordinates",
      ]}
      faqs={[
        {
          question: "How do I catch the power-up capsules?",
          answer:
            "Tokens float down in the center. You can catch them either by steering your paddle directly over them, or by bouncing the ball so it travels directly through the floating token. Ball captures automatically award the buff to the last player who hit the ball.",
        },
        {
          question: "What does the Safety Net shield block do?",
          answer:
            "The Safety Net (NET) power-up spawns a glowing dashed wall behind your paddle. If you fail to block a shot, the ball bounces off this defensive grid line once and remains in play, saving you from losing a point.",
        },
        {
          question: "Can I mute the chiptune background music loop?",
          answer:
            "Yes! Click the Sound Options music toggle under the Options panel to start or stop the procedural sound tracker at any time without resetting gameplay.",
        },
      ]}
    >
      <div className="flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto w-full items-start px-2">
        {/* Game Column */}
        <div className="w-full lg:w-3/4 flex flex-col gap-4">
          {/* Top Score Bar */}
          <div className="w-full grid grid-cols-3 gap-2 bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-lg items-center">
            <div className="text-left pl-2">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Player</span>
              <span className="text-2xl font-black text-cyan-400 font-mono">{playerScore}</span>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block font-mono">
                First to {WINNING_SCORE} Points
              </span>
              <span className="text-xs font-bold text-zinc-400">
                Difficulty: <span className="text-cyan-400 capitalize">{difficulty}</span>
              </span>
            </div>
            <div className="text-right pr-2">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">AI CPU</span>
              <span className="text-2xl font-black text-pink-500 font-mono">{aiScore}</span>
            </div>
          </div>

          {/* Cabinet & Canvas */}
          <div className="relative rounded-2xl overflow-hidden border-4 border-zinc-800 bg-zinc-950 shadow-2xl w-full aspect-[8/5] max-w-full">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
              onClick={handleCanvasClick}
              className="block w-full h-full cursor-none"
            />

            {/* Screen Overlay */}
            {gameState !== "playing" && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl text-center shadow-2xl max-w-sm w-full font-sans">
                  {gameState === "paused" && (
                    <>
                      <div className="flex justify-center mb-2">
                        <Sparkles className="w-12 h-12 text-yellow-400 animate-pulse" />
                      </div>
                      <h3 className="text-3xl font-black text-zinc-100 tracking-tight mb-2">GAME PAUSED</h3>
                      <p className="text-xs text-zinc-400 mb-6 font-mono">
                        Press SPACE or click Resume to continue playing
                      </p>
                      <button
                        onClick={togglePause}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-cyan-600 hover:bg-cyan-500 active:scale-98 transition-all cursor-pointer shadow-lg shadow-cyan-600/10"
                      >
                        <Play className="w-5 h-5 fill-current" /> Resume Game
                      </button>
                    </>
                  )}

                  {gameState === "start" && (
                    <>
                      <div className="flex justify-center mb-2">
                        <Sparkles className="w-12 h-12 text-cyan-400 animate-pulse" />
                      </div>
                      <h3 className="text-3xl font-black text-zinc-100 tracking-tight mb-2">RETRO PONG</h3>
                      <p className="text-xs text-zinc-400 mb-6 font-mono">
                        Bounce the ball, collect floating powerups, outsmart AI.
                      </p>

                      <div className="flex justify-center gap-2 mb-6">
                        {(["easy", "medium", "hard", "impossible"] as Difficulty[]).map((d) => (
                          <button
                            key={d}
                            onClick={() => setDifficulty(d)}
                            className={`px-3 py-1.5 rounded-lg font-bold text-[9px] uppercase tracking-wider transition-all cursor-pointer ${
                              difficulty === d
                                ? "bg-cyan-600 text-white"
                                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={resetGame}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-cyan-600 hover:bg-cyan-500 active:scale-98 transition-all cursor-pointer shadow-lg shadow-cyan-600/10"
                      >
                        <Play className="w-5 h-5 fill-current" /> Play Match
                      </button>
                    </>
                  )}

                  {gameState === "gameover" && (
                    <>
                      <h3
                        className={`text-3xl font-black mb-1 ${
                          playerScore >= WINNING_SCORE ? "text-emerald-400" : "text-red-500"
                        }`}
                      >
                        {playerScore >= WINNING_SCORE ? "YOU WIN!" : "YOU LOSE!"}
                      </h3>
                      <p className="text-sm text-zinc-400 mb-6 font-mono">
                        Final Score: {playerScore} - {aiScore}
                      </p>

                      <button
                        onClick={resetGame}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-cyan-600 hover:bg-cyan-500 active:scale-98 transition-all cursor-pointer"
                      >
                        <RotateCcw className="w-5 h-5" /> Replay Match
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Deck */}
        <div className="w-full lg:w-1/4 flex flex-col gap-4">
          {/* Active Buffs (Player vs CPU) */}
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-lg w-full flex flex-col gap-4">
            <div>
              <h4 className="text-xs text-cyan-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
                <Sparkles className="w-3.5 h-3.5" /> Player Buffs
              </h4>
              {playerActivePowerUps.length === 0 ? (
                <p className="text-[10px] text-zinc-500 italic py-1 pl-1">No active buffs.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {playerActivePowerUps.map((item) => (
                    <div key={item.type} className="text-[10px] bg-zinc-950/80 p-2 rounded-lg border border-zinc-800">
                      <div className="flex justify-between mb-1 font-mono">
                        <span className="font-bold text-zinc-300">{item.type.replace("_", " ")}</span>
                        <span className="text-cyan-500 font-semibold">{item.timeLeft.toFixed(1)}s</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-cyan-500 h-full transition-all duration-100"
                          style={{ width: `${(item.timeLeft / item.duration) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs text-pink-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
                <Sparkles className="w-3.5 h-3.5" /> CPU Buffs
              </h4>
              {aiActivePowerUps.length === 0 ? (
                <p className="text-[10px] text-zinc-500 italic py-1 pl-1">No active buffs.</p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {aiActivePowerUps.map((item) => (
                    <div key={item.type} className="text-[10px] bg-zinc-950/80 p-2 rounded-lg border border-zinc-800">
                      <div className="flex justify-between mb-1 font-mono">
                        <span className="font-bold text-zinc-300">{item.type.replace("_", " ")}</span>
                        <span className="text-pink-500 font-semibold">{item.timeLeft.toFixed(1)}s</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                        <div
                          className="bg-pink-500 h-full transition-all duration-100"
                          style={{ width: `${(item.timeLeft / item.duration) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Control Settings */}
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-lg w-full flex flex-col gap-4">
            <div>
              <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
                <Award className="w-3.5 h-3.5 text-zinc-400" /> Match Difficulty
              </h4>
              <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
                {(["easy", "medium", "hard", "impossible"] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => changeDifficulty(d)}
                    className={`text-[9px] py-1.5 px-2 rounded-lg font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      difficulty === d
                        ? "bg-zinc-800 text-cyan-400 border border-zinc-700"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-zinc-400" /> Control Mode
              </h4>
              <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
                <button
                  onClick={() => setControlScheme("keyboard")}
                  className={`flex items-center justify-center gap-1 text-[10px] py-1.5 px-2 rounded-lg font-bold transition-all cursor-pointer ${
                    controlScheme === "keyboard"
                      ? "bg-zinc-800 text-cyan-400 border border-zinc-700"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <Keyboard className="w-3 h-3" /> Keyboard
                </button>
                <button
                  onClick={() => setControlScheme("mouse")}
                  className={`flex items-center justify-center gap-1 text-[10px] py-1.5 px-2 rounded-lg font-bold transition-all cursor-pointer ${
                    controlScheme === "mouse"
                      ? "bg-zinc-800 text-cyan-400 border border-zinc-700"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  <MousePointer className="w-3 h-3" /> Mouse / Touch
                </button>
              </div>
            </div>

            {/* Audio Options */}
            <div>
              <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-zinc-400" /> Sound Options
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleMuteToggle}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-bold border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 transition-colors cursor-pointer ${
                    sfxMuted ? "text-red-400" : "text-zinc-300"
                  }`}
                >
                  {sfxMuted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" /> SFX Muted
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-cyan-500" /> SFX Active
                    </>
                  )}
                </button>

                <button
                  onClick={handleMusicToggle}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-[10px] font-bold border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 transition-colors cursor-pointer ${
                    musicPlaying ? "text-emerald-400" : "text-zinc-300"
                  }`}
                >
                  <Music className={`w-3.5 h-3.5 ${musicPlaying ? "text-emerald-500" : "text-zinc-500"}`} />
                  {musicPlaying ? "Music: On" : "Music: Off"}
                </button>
              </div>
            </div>

            {/* Game Options */}
            {(gameState === "playing" || gameState === "paused") && (
              <div>
                <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-zinc-400" /> Game Options
                </h4>
                <button
                  onClick={togglePause}
                  className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    gameState === "paused"
                      ? "border-emerald-800 bg-emerald-950 text-emerald-400 hover:bg-emerald-900"
                      : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {gameState === "paused" ? "Resume Game (Space)" : "Pause Game (Space)"}
                </button>
              </div>
            )}

            {/* Game Themes */}
            <div>
              <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-zinc-400" /> Game Theme
              </h4>
              <div className="flex flex-col gap-1.5">
                {Object.entries(THEMES).map(([key, t]) => (
                  <button
                    key={key}
                    onClick={() => setActiveThemeName(key as keyof typeof THEMES)}
                    className={`flex items-center justify-between text-left text-[10px] font-semibold p-2 rounded-xl transition-all border cursor-pointer ${
                      activeThemeName === key
                        ? "bg-zinc-800 text-zinc-100 border-zinc-700"
                        : "bg-zinc-950 text-zinc-500 border-zinc-900 hover:text-zinc-400 hover:border-zinc-800"
                    }`}
                  >
                    <span>{t.name}</span>
                    <div className="flex gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: t.playerColor }} />
                      <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: t.aiColor }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Streak Panel */}
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 mt-1">
              <span className="text-[10px] font-bold text-zinc-600 block uppercase font-mono">Longest Rally Streak</span>
              <div className="flex items-center justify-between mt-0.5">
                <span className="text-sm font-black text-yellow-500 font-mono">RECORD STREAK</span>
                <span className="text-base font-black text-zinc-100 font-mono">{longestRally}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
