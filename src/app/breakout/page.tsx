"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw, Volume2, VolumeX, Keyboard, MousePointer, Shield, Flame, Zap, Award, Sparkles, Music } from "lucide-react";

// Dimensions
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PADDLE_WIDTH = 110;
const PADDLE_HEIGHT = 15;
const BALL_RADIUS = 8;
const BRICK_HEIGHT = 20;
const BRICK_PADDING = 8;
const BRICK_OFFSET_TOP = 50;
const BRICK_OFFSET_LEFT = 20;

// Levels Configurations
interface LevelConfig {
  name: string;
  brickRows: number;
  brickCols: number;
  layout: number[][]; // 0: empty, 1: normal, 2: steel (double hit), -1: indestructible
}

const LEVELS: LevelConfig[] = [
  {
    name: "Classic Grid",
    brickRows: 5,
    brickCols: 9,
    layout: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },
  {
    name: "Space Invader",
    brickRows: 6,
    brickCols: 9,
    layout: [
      [0, 1, 0, 0, 0, 0, 0, 1, 0],
      [0, 0, 1, 0, 0, 0, 1, 0, 0],
      [0, 1, 1, 1, 2, 1, 1, 1, 0],
      [1, 1, 0, 1, 1, 1, 0, 1, 1],
      [1, 1, 1, 1, 2, 1, 1, 1, 1],
      [1, 0, 1, 1, 1, 1, 1, 0, 1],
    ],
  },
  {
    name: "Obsidian Fortress",
    brickRows: 6,
    brickCols: 9,
    layout: [
      [2, 2, 2, 2, -1, 2, 2, 2, 2],
      [1, 1, 1, 1, 0, 1, 1, 1, 1],
      [-1, 0, 1, 1, 0, 1, 1, 0, -1],
      [1, 1, 2, 2, -1, 2, 2, 1, 1],
      [0, 1, 1, 1, 0, 1, 1, 1, 0],
      [1, 1, 1, 1, -1, 1, 1, 1, 1],
    ],
  },
  {
    name: "Chaos Waves",
    brickRows: 6,
    brickCols: 9,
    layout: [
      [2, 1, 2, 1, 2, 1, 2, 1, 2],
      [-1, 2, 1, 2, -1, 2, 1, 2, -1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [2, -1, 2, -1, 2, -1, 2, -1, 2],
      [1, 2, 1, 2, 1, 2, 1, 2, 1],
      [0, 1, 2, 1, 0, 1, 2, 1, 0],
    ],
  },
];

type GameState = "start" | "playing" | "paused" | "gameover" | "won";
type ControlScheme = "keyboard" | "mouse";
type PowerUpType =
  | "GROW_PADDLE"
  | "SHRINK_PADDLE"
  | "MULTI_BALL"
  | "LASER_PADDLE"
  | "STICKY_PADDLE"
  | "SLOW_BALL"
  | "SHIELD_NET"
  | "FIREBALL";

const POWERUP_DURATIONS: Record<PowerUpType, number> = {
  GROW_PADDLE: 10,
  SHRINK_PADDLE: 10,
  MULTI_BALL: 0,
  LASER_PADDLE: 8,
  STICKY_PADDLE: 10,
  SLOW_BALL: 8,
  SHIELD_NET: 12,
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
}

interface Brick {
  x: number;
  y: number;
  status: number; // 0: broken, >0: hits left, -1: indestructible
  maxStatus: number;
  points: number;
  color: string;
}

interface PowerUp {
  x: number;
  y: number;
  type: PowerUpType;
  radius: number;
  speed: number;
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

interface Laser {
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
}

interface Theme {
  name: string;
  bgClass: string;
  canvasBg: string;
  paddleColor: string;
  ballColor: string;
  laserColor: string;
  shieldColor: string;
  gridColor: string;
  brickColors: string[];
}

const THEMES: Record<string, Theme> = {
  cyberpunk: {
    name: "Cyberpunk Neon",
    bgClass: "bg-zinc-950 text-zinc-100",
    canvasBg: "#09090b",
    paddleColor: "#06b6d4",
    ballColor: "#ffffff",
    laserColor: "#ef4444",
    shieldColor: "rgba(6, 182, 212, 0.4)",
    gridColor: "rgba(6, 182, 212, 0.05)",
    brickColors: ["#f43f5e", "#d946ef", "#8b5cf6", "#3b82f6", "#06b6d4", "#10b981"],
  },
  vaporwave: {
    name: "Vaporwave Sunset",
    bgClass: "bg-slate-900 text-pink-100",
    canvasBg: "#1e1b4b",
    paddleColor: "#ec4899",
    ballColor: "#fef08a",
    laserColor: "#a855f7",
    shieldColor: "rgba(236, 72, 153, 0.4)",
    gridColor: "rgba(236, 72, 153, 0.06)",
    brickColors: ["#ff71ce", "#01cdfe", "#05ffa1", "#b967ff", "#fffb96", "#ec4899"],
  },
  casino: {
    name: "Casino Emerald",
    bgClass: "bg-emerald-950 text-emerald-50",
    canvasBg: "#022c22",
    paddleColor: "#fbbf24",
    ballColor: "#ffffff",
    laserColor: "#ef4444",
    shieldColor: "rgba(251, 191, 36, 0.35)",
    gridColor: "rgba(251, 191, 36, 0.03)",
    brickColors: ["#dc2626", "#2563eb", "#059669", "#d97706", "#7c3aed", "#db2777"],
  },
  midnight: {
    name: "Midnight Mono",
    bgClass: "bg-zinc-950 text-zinc-100",
    canvasBg: "#020202",
    paddleColor: "#06b6d4",
    ballColor: "#06b6d4",
    laserColor: "#06b6d4",
    shieldColor: "rgba(6, 182, 212, 0.25)",
    gridColor: "rgba(255, 255, 255, 0.02)",
    brickColors: ["#0e7490", "#155e75", "#164e63", "#334155", "#475569", "#64748b"],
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

  playBrickHit() {
    this.playOscillator(440, 220, 0.08, "triangle", 0.15);
  }

  playSteelHit() {
    this.playOscillator(880, 580, 0.1, "sine", 0.1);
  }

  playPaddleHit() {
    this.playOscillator(150, 100, 0.12, "triangle", 0.25);
  }

  playLaser() {
    this.playOscillator(900, 150, 0.15, "sawtooth", 0.06);
  }

  playPowerup() {
    try {
      this.init();
      if (this.muted || !this.ctx) return;
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playOscillator(freq, freq, 0.15, "sine", 0.08);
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
          this.playOscillator(freq, freq, 0.15, "sine", 0.08);
        }, idx * 60);
      });
    } catch (_) {}
  }

  playLifeLost() {
    this.playOscillator(300, 80, 0.4, "sawtooth", 0.15);
  }

  playGameOver() {
    this.playOscillator(200, 50, 0.8, "sawtooth", 0.2);
  }

  playLevelUp() {
    try {
      this.init();
      if (this.muted || !this.ctx) return;
      const chord = [261.63, 329.63, 392.00, 523.25];
      chord.forEach((freq) => {
        this.playOscillator(freq, freq * 1.5, 0.6, "sine", 0.05);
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

  private melody = [
    { note: 130.81, len: 0.25 }, // C3
    { note: 155.56, len: 0.25 }, // Eb3
    { note: 196.00, len: 0.25 }, // G3
    { note: 155.56, len: 0.25 }, // Eb3
    { note: 146.83, len: 0.25 }, // D3
    { note: 174.61, len: 0.25 }, // F3
    { note: 196.00, len: 0.25 }, // G3
    { note: 174.61, len: 0.25 }, // F3
    { note: 130.81, len: 0.25 }, // C3
    { note: 155.56, len: 0.25 }, // Eb3
    { note: 196.00, len: 0.25 }, // G3
    { note: 261.63, len: 0.25 }, // C4
    { note: 220.00, len: 0.25 }, // Bb3
    { note: 196.00, len: 0.25 }, // G3
    { note: 174.61, len: 0.25 }, // F3
    { note: 146.83, len: 0.25 }, // D3
  ];

  start(audioCtx: AudioContext) {
    if (this.isPlaying) return;
    this.ctx = audioCtx;
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(0.015, this.ctx.currentTime);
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

      oscGain.gain.setValueAtTime(0.01, now);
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

export default function BreakoutGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);

  // States
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(0);
  const [controlScheme, setControlScheme] = useState<ControlScheme>("keyboard");
  const [activeThemeName, setActiveThemeName] = useState<keyof typeof THEMES>("cyberpunk");
  const [sfxMuted, setSfxMuted] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [activePowerUpsList, setActivePowerUpsList] = useState<
    { type: PowerUpType; timeLeft: number; duration: number }[]
  >([]);
  const [levelBricksTotal, setLevelBricksTotal] = useState(0);
  const [breakableRemaining, setBreakableRemaining] = useState(0);

  // Sound Engine Refs
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const musicPlayerRef = useRef<MusicPlayer | null>(null);

  if (!audioEngineRef.current || !audioEngineRef.current.playSteelHit) {
    audioEngineRef.current = new AudioEngine();
  }
  if (!musicPlayerRef.current) {
    musicPlayerRef.current = new MusicPlayer();
  }

  // Ref tracking precise loop positions to run fluidly at 60fps
  const stateRef = useRef({
    balls: [] as Ball[],
    bricks: [] as Brick[][],
    powerups: [] as PowerUp[],
    particles: [] as Particle[],
    lasers: [] as Laser[],
    activePowerUps: {
      GROW_PADDLE: 0,
      SHRINK_PADDLE: 0,
      MULTI_BALL: 0,
      LASER_PADDLE: 0,
      STICKY_PADDLE: 0,
      SLOW_BALL: 0,
      SHIELD_NET: 0,
      FIREBALL: 0,
    } as Record<PowerUpType, number>,
    paddleX: (CANVAS_WIDTH - 110) / 2,
    paddleWidth: 110,
    rightPressed: false,
    leftPressed: false,
    spacePressed: false,
    clickPressed: false,
    laserCooldown: 0,
    shakeTime: 0,
    shakeIntensity: 0,
    frameCount: 0,
    score: 0,
    lives: 3,
    level: 0,
    state: "start" as GameState,
    breakableRemaining: 0,
    levelBricksTotal: 0,
  });

  useEffect(() => {
    // Read High Score
    const saved = localStorage.getItem("breakout_high_score");
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  const triggerShake = (intensity = 6, frames = 8) => {
    const s = stateRef.current;
    s.shakeIntensity = intensity;
    s.shakeTime = frames;
  };

  const getBrickColor = (rowIdx: number, colIdx: number, status: number, theme: Theme) => {
    if (status === -1) return "#475569"; // Slate gray for indestructible
    if (status === 2) return "#94a3b8"; // Light steel gray for double hit
    const colors = theme.brickColors;
    return colors[rowIdx % colors.length];
  };

  const initLevel = (levelIdx: number) => {
    const s = stateRef.current;
    const cfg = LEVELS[levelIdx];
    const theme = THEMES[activeThemeName];

    const bricks: Brick[][] = [];
    let breakableCount = 0;

    const totalGapWidth = (cfg.brickCols - 1) * BRICK_PADDING;
    const availableWidth = CANVAS_WIDTH - BRICK_OFFSET_LEFT * 2 - totalGapWidth;
    const brickWidth = availableWidth / cfg.brickCols;

    for (let c = 0; c < cfg.brickCols; c++) {
      bricks[c] = [];
      for (let r = 0; r < cfg.brickRows; r++) {
        const type = cfg.layout[r][c];
        if (type !== 0) {
          let status = 1;
          let maxStatus = 1;
          let points = 10;

          if (type === 2) {
            status = 2;
            maxStatus = 2;
            points = 25;
          } else if (type === -1) {
            status = -1;
            maxStatus = -1;
            points = 0;
          }

          bricks[c][r] = {
            x: c * (brickWidth + BRICK_PADDING) + BRICK_OFFSET_LEFT,
            y: r * (BRICK_HEIGHT + BRICK_PADDING) + BRICK_OFFSET_TOP,
            status,
            maxStatus,
            points,
            color: getBrickColor(r, c, status, theme),
          };

          if (type !== -1) {
            breakableCount++;
          }
        } else {
          bricks[c][r] = { x: 0, y: 0, status: 0, maxStatus: 0, points: 0, color: "" };
        }
      }
    }

    s.bricks = bricks;
    s.breakableRemaining = breakableCount;
    s.levelBricksTotal = breakableCount;
    setBreakableRemaining(breakableCount);
    setLevelBricksTotal(breakableCount);
  };

  const spawnParticles = (x: number, y: number, color: string) => {
    const s = stateRef.current;
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      s.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        radius: 2 + Math.random() * 3,
        color,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.02,
      });
    }
  };

  const resetGame = (targetLevel = 0) => {
    // Reset browser audio if suspended
    audioEngineRef.current?.init();
    if (musicPlaying && audioEngineRef.current?.init) {
      const ctx = (audioEngineRef.current as any).ctx;
      if (ctx) musicPlayerRef.current?.start(ctx);
    }

    const initialPaddleWidth = PADDLE_WIDTH;
    const s = stateRef.current;

    s.balls = [
      {
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT - 30,
        dx: 4,
        dy: -4,
        radius: BALL_RADIUS,
        isFireball: false,
        speedMultiplier: 1,
        isStuck: true,
        paddleOffset: initialPaddleWidth / 2,
      },
    ];

    s.powerups = [];
    s.particles = [];
    s.lasers = [];
    s.activePowerUps = {
      GROW_PADDLE: 0,
      SHRINK_PADDLE: 0,
      MULTI_BALL: 0,
      LASER_PADDLE: 0,
      STICKY_PADDLE: 0,
      SLOW_BALL: 0,
      SHIELD_NET: 0,
      FIREBALL: 0,
    };

    s.paddleX = (CANVAS_WIDTH - initialPaddleWidth) / 2;
    s.paddleWidth = initialPaddleWidth;
    s.rightPressed = false;
    s.leftPressed = false;
    s.spacePressed = false;
    s.clickPressed = false;
    s.laserCooldown = 0;
    s.shakeTime = 0;
    s.score = targetLevel === 0 ? 0 : s.score;
    s.lives = targetLevel === 0 ? 3 : s.lives;
    s.level = targetLevel;
    s.state = "playing";

    setScore(s.score);
    setLives(s.lives);
    setLevel(s.level);
    setGameState("playing");

    initLevel(targetLevel);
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

  // Keyboard actions
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === "Right" || e.key === "ArrowRight") {
        s.rightPressed = true;
      } else if (e.key === "Left" || e.key === "ArrowLeft") {
        s.leftPressed = true;
      } else if (e.key === "Escape") {
        togglePause();
        e.preventDefault();
      } else if (e.key === " " || e.code === "Space") {
        s.spacePressed = true;
        if (s.state === "paused") {
          togglePause();
        } else {
          const anyStuck = s.balls.some((b) => b.isStuck);
          if (anyStuck) {
            s.balls.forEach((ball) => {
              if (ball.isStuck) {
                ball.isStuck = false;
                ball.dx = (Math.random() - 0.5) * 3;
                ball.dy = -5;
                audioEngineRef.current?.playPaddleHit();
              }
            });
          } else if (s.activePowerUps.LASER_PADDLE > 0) {
            // Space shoots laser, do not pause
          } else {
            togglePause();
          }
        }
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (e.key === "Right" || e.key === "ArrowRight") {
        s.rightPressed = false;
      } else if (e.key === "Left" || e.key === "ArrowLeft") {
        s.leftPressed = false;
      } else if (e.key === " " || e.code === "Space") {
        s.spacePressed = false;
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

  // Main game rendering and update loops (60 FPS)
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const s = stateRef.current;
    const activeTheme = THEMES[activeThemeName];
    const cfg = LEVELS[s.level];
    s.frameCount++;

    // Screen Shake Offset
    let shakeX = 0;
    let shakeY = 0;
    if (s.shakeTime > 0) {
      shakeX = (Math.random() - 0.5) * s.shakeIntensity;
      shakeY = (Math.random() - 0.5) * s.shakeIntensity;
      s.shakeTime--;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Clear Canvas
    ctx.fillStyle = activeTheme.canvasBg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw background neon grids if theme supports it
    ctx.strokeStyle = activeTheme.gridColor;
    ctx.lineWidth = 1;
    for (let i = 0; i < CANVAS_WIDTH; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let j = 0; j < CANVAS_HEIGHT; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(CANVAS_WIDTH, j);
      ctx.stroke();
    }

    // --- TIMERS & BUFFS TICK ---
    Object.keys(s.activePowerUps).forEach((key) => {
      const type = key as PowerUpType;
      if (s.activePowerUps[type] > 0) {
        s.activePowerUps[type] -= 1 / 60;
        if (s.activePowerUps[type] <= 0) {
          s.activePowerUps[type] = 0;
          audioEngineRef.current?.playPowerdown();

          // Reset paddle dimensions on powerdown
          if (type === "GROW_PADDLE" || type === "SHRINK_PADDLE") {
            s.paddleWidth = PADDLE_WIDTH;
          }
        }
      }
    });

    // Synchronize statistics with React state periodically (to keep rendering fast)
    if (s.frameCount % 10 === 0) {
      setScore(s.score);
      setLives(s.lives);
      setBreakableRemaining(s.breakableRemaining);

      const activeList: { type: PowerUpType; timeLeft: number; duration: number }[] = [];
      Object.entries(s.activePowerUps).forEach(([typeStr, time]) => {
        if (time > 0) {
          activeList.push({
            type: typeStr as PowerUpType,
            timeLeft: time,
            duration: POWERUP_DURATIONS[typeStr as PowerUpType],
          });
        }
      });
      setActivePowerUpsList(activeList);
    }

    // --- DRAW BRICKS ---
    const totalGapWidth = (cfg.brickCols - 1) * BRICK_PADDING;
    const availableWidth = CANVAS_WIDTH - BRICK_OFFSET_LEFT * 2 - totalGapWidth;
    const brickWidth = availableWidth / cfg.brickCols;

    // Optional dynamic layout movement for level 4 (Chaos waves)
    let dynamicShift = 0;
    if (s.level === 3) {
      dynamicShift = Math.sin(s.frameCount / 50) * 20;
    }

    for (let c = 0; c < cfg.brickCols; c++) {
      for (let r = 0; r < cfg.brickRows; r++) {
        const b = s.bricks[c]?.[r];
        if (b && b.status !== 0) {
          // Update horizontal coords with movement shift
          b.x = c * (brickWidth + BRICK_PADDING) + BRICK_OFFSET_LEFT + dynamicShift;

          ctx.beginPath();
          ctx.rect(b.x, b.y, brickWidth, BRICK_HEIGHT);
          ctx.fillStyle = b.color;
          ctx.fill();
          ctx.closePath();

          // Add visual inner neon borders
          ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
          ctx.lineWidth = 1;
          ctx.strokeRect(b.x, b.y, brickWidth, BRICK_HEIGHT);

          // Render cracks inside steel bricks taking damage
          if (b.status === 1 && b.maxStatus === 2) {
            ctx.strokeStyle = "rgba(0,0,0,0.4)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(b.x + 4, b.y + 4);
            ctx.lineTo(b.x + brickWidth - 4, b.y + BRICK_HEIGHT - 4);
            ctx.moveTo(b.x + brickWidth - 4, b.y + 4);
            ctx.lineTo(b.x + 4, b.y + BRICK_HEIGHT - 4);
            ctx.stroke();
            ctx.closePath();
          }
        }
      }
    }

    // --- DRAW SAFETY SHIELD NET ---
    if (s.activePowerUps.SHIELD_NET > 0) {
      ctx.beginPath();
      ctx.rect(0, CANVAS_HEIGHT - 6, CANVAS_WIDTH, 6);
      ctx.fillStyle = activeTheme.shieldColor;
      ctx.shadowBlur = 10;
      ctx.shadowColor = activeTheme.paddleColor;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.closePath();
    }

    // --- PADDLE MOVEMENT & RENDER ---
    if (controlScheme === "keyboard") {
      if (s.rightPressed && s.paddleX < CANVAS_WIDTH - s.paddleWidth) {
        s.paddleX += 7.5;
      } else if (s.leftPressed && s.paddleX > 0) {
        s.paddleX -= 7.5;
      }
    }

    ctx.beginPath();
    ctx.rect(s.paddleX, CANVAS_HEIGHT - PADDLE_HEIGHT - 10, s.paddleWidth, PADDLE_HEIGHT);
    ctx.fillStyle = activeTheme.paddleColor;
    ctx.fill();
    ctx.closePath();

    // Draw gun turrets if Laser Mode active
    if (s.activePowerUps.LASER_PADDLE > 0) {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(s.paddleX, CANVAS_HEIGHT - PADDLE_HEIGHT - 16, 6, 8);
      ctx.fillRect(s.paddleX + s.paddleWidth - 6, CANVAS_HEIGHT - PADDLE_HEIGHT - 16, 6, 8);
    }

    // --- BALL MOVEMENT, COLLISION & RENDER ---
    s.balls.forEach((ball, idx) => {
      // Stuck to paddle logic
      if (ball.isStuck) {
        ball.x = s.paddleX + ball.paddleOffset;
        ball.y = CANVAS_HEIGHT - PADDLE_HEIGHT - ball.radius - 10;
      } else {
        // Apply velocity coordinates
        let speedMult = ball.speedMultiplier;
        if (s.activePowerUps.SLOW_BALL > 0) speedMult *= 0.65;
        if (s.activePowerUps.FIREBALL > 0) ball.isFireball = true;
        else ball.isFireball = false;

        ball.x += ball.dx * speedMult;
        ball.y += ball.dy * speedMult;
      }

      // Ball Wall collision
      if (ball.x + ball.dx > CANVAS_WIDTH - ball.radius) {
        ball.dx = -Math.abs(ball.dx);
        audioEngineRef.current?.playSteelHit();
      } else if (ball.x + ball.dx < ball.radius) {
        ball.dx = Math.abs(ball.dx);
        audioEngineRef.current?.playSteelHit();
      }

      if (ball.y + ball.dy < ball.radius) {
        ball.dy = Math.abs(ball.dy);
        audioEngineRef.current?.playSteelHit();
      } else if (ball.y + ball.dy > CANVAS_HEIGHT - ball.radius) {
        // Shield Net interception
        if (s.activePowerUps.SHIELD_NET > 0) {
          ball.dy = -Math.abs(ball.dy);
          s.activePowerUps.SHIELD_NET = 0; // consumed
          audioEngineRef.current?.playSteelHit();
          triggerShake(8, 8);
        } else {
          // Bottom collision - hit paddle or drop
          if (
            ball.x > s.paddleX &&
            ball.x < s.paddleX + s.paddleWidth &&
            ball.y > CANVAS_HEIGHT - PADDLE_HEIGHT - 22
          ) {
            // Magnet / Sticky catcher
            if (s.activePowerUps.STICKY_PADDLE > 0) {
              ball.isStuck = true;
              ball.paddleOffset = ball.x - s.paddleX;
              audioEngineRef.current?.playPaddleHit();
            } else {
              // Standard paddle angular bounce physics
              const hitPoint = ball.x - (s.paddleX + s.paddleWidth / 2);
              const percent = hitPoint / (s.paddleWidth / 2);
              const maxAngle = Math.PI / 3; // 60 degrees max
              const angle = percent * maxAngle;

              const totalSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
              const speed = Math.max(5.5, Math.min(totalSpeed, 9.5));

              ball.dx = speed * Math.sin(angle);
              ball.dy = -speed * Math.cos(angle);
              audioEngineRef.current?.playPaddleHit();
              triggerShake(2, 3);
            }
          }
        }
      }

      // Ball / Bricks collisions
      for (let c = 0; c < cfg.brickCols; c++) {
        for (let r = 0; r < cfg.brickRows; r++) {
          const b = s.bricks[c]?.[r];
          if (b && b.status !== 0) {
            // Find closest bounding point
            const closestX = Math.max(b.x, Math.min(ball.x, b.x + brickWidth));
            const closestY = Math.max(b.y, Math.min(ball.y, b.y + BRICK_HEIGHT));

            const distanceX = ball.x - closestX;
            const distanceY = ball.y - closestY;
            const distanceSquared = distanceX * distanceX + distanceY * distanceY;

            if (distanceSquared < ball.radius * ball.radius) {
              // Brick collision occurred!
              if (b.status === -1) {
                // Indestructible metallic reflection
                if (!ball.isFireball) {
                  if (Math.abs(distanceX) > Math.abs(distanceY)) {
                    ball.dx = -ball.dx;
                  } else {
                    ball.dy = -ball.dy;
                  }
                }
                audioEngineRef.current?.playSteelHit();
                triggerShake(3, 4);
              } else {
                // Breakable block logic
                if (ball.isFireball) {
                  // Fireball splash explosion breaks target and surrounding
                  b.status = 0;
                  s.score += b.points;
                  s.breakableRemaining--;
                  spawnParticles(b.x + brickWidth / 2, b.y + BRICK_HEIGHT / 2, b.color);

                  for (let nc = Math.max(0, c - 1); nc <= Math.min(cfg.brickCols - 1, c + 1); nc++) {
                    for (let nr = Math.max(0, r - 1); nr <= Math.min(cfg.brickRows - 1, r + 1); nr++) {
                      const adj = s.bricks[nc]?.[nr];
                      if (adj && adj.status > 0 && adj.status !== -1) {
                        adj.status = 0;
                        s.score += adj.points;
                        s.breakableRemaining--;
                        spawnParticles(adj.x + brickWidth / 2, adj.y + BRICK_HEIGHT / 2, adj.color);
                      }
                    }
                  }
                  audioEngineRef.current?.playBrickHit();
                  triggerShake(9, 10);
                } else {
                  // Regular bounce & crack check
                  if (Math.abs(distanceX) > Math.abs(distanceY)) {
                    ball.dx = -ball.dx;
                  } else {
                    ball.dy = -ball.dy;
                  }

                  b.status--;
                  if (b.status === 0) {
                    s.score += b.points;
                    s.breakableRemaining--;
                    spawnParticles(b.x + brickWidth / 2, b.y + BRICK_HEIGHT / 2, b.color);
                    audioEngineRef.current?.playBrickHit();
                    triggerShake(4, 5);

                    // Powerup Drop Rolls
                    if (Math.random() < 0.22) {
                      const types: PowerUpType[] = [
                        "GROW_PADDLE",
                        "SHRINK_PADDLE",
                        "MULTI_BALL",
                        "LASER_PADDLE",
                        "STICKY_PADDLE",
                        "SLOW_BALL",
                        "SHIELD_NET",
                        "FIREBALL",
                      ];
                      const rolled = types[Math.floor(Math.random() * types.length)];
                      s.powerups.push({
                        x: b.x + brickWidth / 2,
                        y: b.y + BRICK_HEIGHT / 2,
                        type: rolled,
                        radius: 12,
                        speed: 1.8,
                      });
                    }
                  } else {
                    // Steel block cracked
                    audioEngineRef.current?.playSteelHit();
                    spawnParticles(b.x + brickWidth / 2, b.y + BRICK_HEIGHT / 2, "#94a3b8");
                    triggerShake(2, 3);
                  }
                }

                // Check Level Cleared state
                if (s.breakableRemaining <= 0) {
                  if (s.level < LEVELS.length - 1) {
                    audioEngineRef.current?.playLevelUp();
                    s.level++;
                    s.state = "playing";
                    initLevel(s.level);
                    // Spawn single stuck ball to transition level
                    s.balls = [
                      {
                        x: CANVAS_WIDTH / 2,
                        y: CANVAS_HEIGHT - 30,
                        dx: 4,
                        dy: -4,
                        radius: BALL_RADIUS,
                        isFireball: false,
                        speedMultiplier: 1.05 + s.level * 0.05,
                        isStuck: true,
                        paddleOffset: s.paddleWidth / 2,
                      },
                    ];
                  } else {
                    // Full Game Win!
                    s.state = "won";
                    setGameState("won");
                    audioEngineRef.current?.playLevelUp();
                    // Save local high score
                    const best = parseInt(localStorage.getItem("breakout_high_score") || "0", 10);
                    if (s.score > best) {
                      localStorage.setItem("breakout_high_score", s.score.toString());
                      setHighScore(s.score);
                    }
                  }
                }
              }
            }
          }
        }
      }

      // Draw Ball
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = ball.isFireball ? "#f97316" : activeTheme.ballColor;

      // Glowing fireball effect
      if (ball.isFireball) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ea580c";
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.closePath();

      // Ball path glow trail
      if (!ball.isStuck) {
        ctx.beginPath();
        ctx.arc(ball.x - ball.dx, ball.y - ball.dy, ball.radius * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = ball.isFireball ? "rgba(249, 115, 22, 0.4)" : "rgba(255,255,255,0.15)";
        ctx.fill();
        ctx.closePath();
      }
    });

    // Remove balls that went out of bounds
    for (let idx = s.balls.length - 1; idx >= 0; idx--) {
      const b = s.balls[idx];
      if (b.y > CANVAS_HEIGHT + 20) {
        s.balls.splice(idx, 1);
      }
    }

    // Out of bounds check: if no balls remaining
    if (s.balls.length === 0) {
      s.lives--;
      setLives(s.lives);
      if (s.lives <= 0) {
        s.state = "gameover";
        setGameState("gameover");
        audioEngineRef.current?.playGameOver();
        // Save local high score
        const best = parseInt(localStorage.getItem("breakout_high_score") || "0", 10);
        if (s.score > best) {
          localStorage.setItem("breakout_high_score", s.score.toString());
          setHighScore(s.score);
        }
      } else {
        audioEngineRef.current?.playLifeLost();
        s.balls = [
          {
            x: s.paddleX + s.paddleWidth / 2,
            y: CANVAS_HEIGHT - PADDLE_HEIGHT - BALL_RADIUS - 10,
            dx: 4,
            dy: -4,
            radius: BALL_RADIUS,
            isFireball: false,
            speedMultiplier: 1.0 + s.level * 0.05,
            isStuck: true,
            paddleOffset: s.paddleWidth / 2,
          },
        ];
      }
    }

    // --- LASERS UPDATES ---
    if (s.laserCooldown > 0) s.laserCooldown--;

    if ((s.spacePressed || s.clickPressed) && s.activePowerUps.LASER_PADDLE > 0 && s.laserCooldown === 0) {
      s.lasers.push({
        x: s.paddleX + 2,
        y: CANVAS_HEIGHT - PADDLE_HEIGHT - 22,
        vy: -7.5,
        width: 3,
        height: 12,
      });
      s.lasers.push({
        x: s.paddleX + s.paddleWidth - 5,
        y: CANVAS_HEIGHT - PADDLE_HEIGHT - 22,
        vy: -7.5,
        width: 3,
        height: 12,
      });
      s.laserCooldown = 15; // Limit laser shoot speeds
      audioEngineRef.current?.playLaser();
    }

    for (let i = s.lasers.length - 1; i >= 0; i--) {
      const l = s.lasers[i];
      l.y += l.vy;

      if (l.y < 0) {
        s.lasers.splice(i, 1);
        continue;
      }

      ctx.fillStyle = activeTheme.laserColor;
      ctx.fillRect(l.x, l.y, l.width, l.height);

      let laserHit = false;
      for (let c = 0; c < cfg.brickCols; c++) {
        for (let r = 0; r < cfg.brickRows; r++) {
          const b = s.bricks[c]?.[r];
          if (b && b.status !== 0) {
            if (
              l.x + l.width > b.x &&
              l.x < b.x + brickWidth &&
              l.y < b.y + BRICK_HEIGHT &&
              l.y + l.height > b.y
            ) {
              laserHit = true;
              if (b.status === -1) {
                audioEngineRef.current?.playSteelHit();
              } else {
                b.status--;
                if (b.status === 0) {
                  s.score += b.points;
                  s.breakableRemaining--;
                  spawnParticles(b.x + brickWidth / 2, b.y + BRICK_HEIGHT / 2, b.color);
                  audioEngineRef.current?.playBrickHit();
                  triggerShake(4, 4);

                  // Rolled items inside laser hit
                  if (Math.random() < 0.2) {
                    const types: PowerUpType[] = [
                      "GROW_PADDLE",
                      "SHRINK_PADDLE",
                      "MULTI_BALL",
                      "LASER_PADDLE",
                      "STICKY_PADDLE",
                      "SLOW_BALL",
                      "SHIELD_NET",
                      "FIREBALL",
                    ];
                    const rolled = types[Math.floor(Math.random() * types.length)];
                    s.powerups.push({
                      x: b.x + brickWidth / 2,
                      y: b.y + BRICK_HEIGHT / 2,
                      type: rolled,
                      radius: 12,
                      speed: 1.8,
                    });
                  }
                } else {
                  audioEngineRef.current?.playSteelHit();
                }
              }
              break;
            }
          }
        }
        if (laserHit) break;
      }

      if (laserHit) {
        s.lasers.splice(i, 1);
      }
    }

    // --- FALLING POWER-UPS UPDATES ---
    const getPowerupColor = (type: PowerUpType) => {
      switch (type) {
        case "GROW_PADDLE": return "#10b981";
        case "SHRINK_PADDLE": return "#ef4444";
        case "MULTI_BALL": return "#06b6d4";
        case "LASER_PADDLE": return "#f97316";
        case "STICKY_PADDLE": return "#d946ef";
        case "SLOW_BALL": return "#3b82f6";
        case "SHIELD_NET": return "#14b8a6";
        case "FIREBALL": return "#eab308";
      }
    };

    const getPowerupLabel = (type: PowerUpType) => {
      switch (type) {
        case "GROW_PADDLE": return "+P";
        case "SHRINK_PADDLE": return "-P";
        case "MULTI_BALL": return "x3";
        case "LASER_PADDLE": return "GUN";
        case "STICKY_PADDLE": return "MAG";
        case "SLOW_BALL": return "SLW";
        case "SHIELD_NET": return "SHD";
        case "FIREBALL": return "FIR";
      }
    };

    for (let i = s.powerups.length - 1; i >= 0; i--) {
      const p = s.powerups[i];
      p.y += p.speed;

      // Check out of bounds
      if (p.y > CANVAS_HEIGHT + 20) {
        s.powerups.splice(i, 1);
        continue;
      }

      // Render Token
      const color = getPowerupColor(p.type);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.closePath();

      // Render Label
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(getPowerupLabel(p.type), p.x, p.y);

      // Collect powerup check
      if (
        p.x > s.paddleX &&
        p.x < s.paddleX + s.paddleWidth &&
        p.y + p.radius > CANVAS_HEIGHT - PADDLE_HEIGHT - 12 &&
        p.y - p.radius < CANVAS_HEIGHT - 10
      ) {
        // Collect!
        audioEngineRef.current?.playPowerup();
        const type = p.type;
        s.powerups.splice(i, 1);

        // Apply actions
        if (type === "MULTI_BALL") {
          const ballsToSplit = [...s.balls];
          ballsToSplit.forEach((ball) => {
            s.balls.push({
              x: ball.x,
              y: ball.y,
              dx: ball.dx * 0.9 + (Math.random() - 0.5) * 3,
              dy: -Math.abs(ball.dy),
              radius: BALL_RADIUS,
              isFireball: ball.isFireball,
              speedMultiplier: ball.speedMultiplier,
              isStuck: false,
              paddleOffset: 0,
            });
            s.balls.push({
              x: ball.x,
              y: ball.y,
              dx: ball.dx * 0.9 + (Math.random() - 0.5) * 3,
              dy: -Math.abs(ball.dy),
              radius: BALL_RADIUS,
              isFireball: ball.isFireball,
              speedMultiplier: ball.speedMultiplier,
              isStuck: false,
              paddleOffset: 0,
            });
          });
          triggerShake(5, 6);
        } else if (type === "GROW_PADDLE") {
          s.activePowerUps.GROW_PADDLE = POWERUP_DURATIONS.GROW_PADDLE;
          s.activePowerUps.SHRINK_PADDLE = 0; // cancel shrink
          s.paddleWidth = Math.round(PADDLE_WIDTH * 1.45);
        } else if (type === "SHRINK_PADDLE") {
          s.activePowerUps.SHRINK_PADDLE = POWERUP_DURATIONS.SHRINK_PADDLE;
          s.activePowerUps.GROW_PADDLE = 0; // cancel grow
          s.paddleWidth = Math.round(PADDLE_WIDTH * 0.7);
        } else {
          s.activePowerUps[type] = POWERUP_DURATIONS[type];
        }
      }
    }

    // --- DUST PARTICLES UPDATES ---
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08; // gravity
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
    ctx.globalAlpha = 1.0; // reset alpha

    ctx.restore();

    if (s.state === "playing") {
      requestRef.current = requestAnimationFrame(draw);
    }
  };

  // Run animation frame when game is active
  useEffect(() => {
    if (gameState === "playing") {
      requestRef.current = requestAnimationFrame(draw);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, activeThemeName, controlScheme]);

  // Handle canvas mouse move tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (controlScheme !== "mouse" || gameState !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const mouseX = (e.clientX - rect.left) * scaleX;

    const s = stateRef.current;
    s.paddleX = mouseX - s.paddleWidth / 2;

    // Boundary constraints
    if (s.paddleX < 0) s.paddleX = 0;
    if (s.paddleX > CANVAS_WIDTH - s.paddleWidth) {
      s.paddleX = CANVAS_WIDTH - s.paddleWidth;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (controlScheme !== "mouse" || gameState !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const touch = e.touches[0];
    if (!touch) return;
    const touchX = (touch.clientX - rect.left) * scaleX;

    const s = stateRef.current;
    s.paddleX = touchX - s.paddleWidth / 2;

    if (s.paddleX < 0) s.paddleX = 0;
    if (s.paddleX > CANVAS_WIDTH - s.paddleWidth) {
      s.paddleX = CANVAS_WIDTH - s.paddleWidth;
    }
  };

  const handleCanvasClick = () => {
    const s = stateRef.current;
    if (gameState === "playing") {
      s.clickPressed = true;
      setTimeout(() => {
        s.clickPressed = false;
      }, 80);

      // Launch stuck ball on click
      s.balls.forEach((ball) => {
        if (ball.isStuck) {
          ball.isStuck = false;
          ball.dx = (Math.random() - 0.5) * 3;
          ball.dy = -5;
          audioEngineRef.current?.playPaddleHit();
        }
      });
    }
  };

  return (
    <ToolLayout
      title="Retro Arcade Breakout"
      description="Modern retro Arkanoid clone featuring 8 active power-ups, multiple levels, custom scanline themes, and real-time synthesized synth sound effects."
      slug="breakout"
      howToUse={[
        "Select your preferred control layout: Arrow Keys or Mouse/Touch tracking.",
        "Launch the ball by pressing SPACE (Keyboard) or CLICKING inside the canvas (Mouse).",
        "Collect falling power-up capsules to trigger weapon lasers, multi-ball splits, and safety nets.",
        "Break steel bricks (2 hits) and weave the ball through indestructible obstacles to advance.",
      ]}
      features={[
        "Interactive Themes: Cyberpunk, Vaporwave Sunset, Casino Emerald, and Midnight Mono",
        "Procedural Synthesized Web Audio: In-browser sound effects and atmospheric basslines",
        "8 powerups including Lasers, Fireballs, Shields, and Magnetic Paddle clutches",
        "Mobile-optimized touch tracking drag controls",
      ]}
      faqs={[
        {
          question: "How do I play this Breakout game using mobile touch?",
          answer:
            "Toggle the control mode to 'Mouse' under Game Options. Drag your finger across the canvas screen; the paddle will automatically align to your finger. Tap the screen to launch stuck balls or fire equipped laser guns.",
        },
        {
          question: "What do the falling power-up indicators do?",
          answer:
            "Tokens offer powerful enhancements: '+P' increases paddle length, 'x3' splits active balls, 'GUN' adds laser cannons, 'MAG' stops and carries balls, 'SLW' decreases speed, 'SHD' creates a net, and 'FIR' lets balls punch through blocks.",
        },
        {
          question: "Why do some gray blocks not break on a single bounce?",
          answer:
            "Grey blocks are double-strength steel walls that require two hits. They display visible fracture lines after taking damage. Dark obsidian slate blocks are completely indestructible obstacles meant to test your bounce geometries.",
        },
      ]}
    >
      <div className="flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto w-full items-start px-2">
        {/* Game Screen Column */}
        <div className="w-full lg:w-3/4 flex flex-col gap-4">
          {/* Top Score Bar */}
          <div className="w-full grid grid-cols-3 gap-2 bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-lg items-center">
            <div className="text-left pl-2">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Level</span>
              <span className="text-xl font-black text-cyan-400 font-mono">
                {level + 1} - {LEVELS[level]?.name}
              </span>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Score</span>
              <span className="text-2xl font-black text-emerald-400 font-mono">{score}</span>
            </div>
            <div className="text-right pr-2">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Lives</span>
              <div className="flex justify-end gap-1 mt-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-3.5 h-3.5 rounded-full inline-block ${
                      i < lives ? "bg-red-500 shadow-md shadow-red-500/20" : "bg-zinc-800"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bezel Cabinet & Canvas */}
          <div className="relative rounded-2xl overflow-hidden border-4 border-zinc-800 bg-zinc-950 shadow-2xl w-full aspect-[4/3] max-w-full">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
              onClick={handleCanvasClick}
              className="block w-full h-full cursor-none"
            />

            {/* Menu Screens Overlay */}
            {gameState !== "playing" && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl text-center shadow-2xl max-w-sm w-full">
                  {gameState === "paused" && (
                    <>
                      <div className="flex justify-center mb-2">
                        <Sparkles className="w-12 h-12 text-yellow-500 animate-pulse" />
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
                      <h3 className="text-3xl font-black text-zinc-100 tracking-tight mb-2">RETRO BREAKOUT</h3>
                      <p className="text-xs text-zinc-400 mb-6">
                        Destroy bricks, catch powerups, shoot lasers. Beat all four levels!
                      </p>
                      <button
                        onClick={() => resetGame(0)}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-cyan-600 hover:bg-cyan-500 active:scale-98 transition-all shadow-lg shadow-cyan-600/10 cursor-pointer"
                      >
                        <Play className="w-5 h-5 fill-current" /> Insert Coin & Play
                      </button>
                    </>
                  )}

                  {gameState === "gameover" && (
                    <>
                      <h3 className="text-3xl font-black text-red-500 mb-1">GAME OVER</h3>
                      <p className="text-sm text-zinc-400 mb-6 font-mono">Final Score: {score}</p>
                      <button
                        onClick={() => resetGame(0)}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-cyan-600 hover:bg-cyan-500 active:scale-98 transition-all cursor-pointer"
                      >
                        <RotateCcw className="w-5 h-5" /> Insert Coin & Restart
                      </button>
                    </>
                  )}

                  {gameState === "won" && (
                    <>
                      <div className="flex justify-center mb-2">
                        <Award className="w-12 h-12 text-yellow-400 animate-bounce" />
                      </div>
                      <h3 className="text-3xl font-black text-emerald-400 mb-1">CONGRATULATIONS</h3>
                      <p className="text-sm text-zinc-300 font-bold mb-1">YOU CLEARED ALL LEVELS!</p>
                      <p className="text-xs text-zinc-500 mb-6 font-mono">Grand Score: {score}</p>
                      <button
                        onClick={() => resetGame(0)}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-98 transition-all cursor-pointer"
                      >
                        <RotateCcw className="w-5 h-5" /> Play Again
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Control Deck */}
        <div className="w-full lg:w-1/4 flex flex-col gap-4">
          {/* Level Progress */}
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-lg w-full">
            <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-yellow-500" /> Brick Progress
            </h4>
            <div className="flex justify-between text-xs text-zinc-400 mb-1 font-mono">
              <span>Remaining</span>
              <span>{breakableRemaining} / {levelBricksTotal}</span>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-full transition-all duration-300"
                style={{
                  width: `${
                    levelBricksTotal > 0
                      ? ((levelBricksTotal - breakableRemaining) / levelBricksTotal) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Active Buffs Trackers */}
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-lg w-full">
            <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Active Buffs
            </h4>
            {activePowerUpsList.length === 0 ? (
              <p className="text-xs text-zinc-500 italic py-2">No active powerups.</p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {activePowerUpsList.map((item) => (
                  <div key={item.type} className="text-xs bg-zinc-950/80 p-2.5 rounded-lg border border-zinc-800">
                    <div className="flex justify-between mb-1 font-mono">
                      <span className="font-bold text-zinc-300 tracking-tight text-[10px]">
                        {item.type.replace("_", " ")}
                      </span>
                      <span className="text-zinc-500 font-semibold text-[10px]">
                        {item.timeLeft.toFixed(1)}s
                      </span>
                    </div>
                    <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-cyan-500 h-full transition-all duration-100"
                        style={{
                          width: `${(item.timeLeft / item.duration) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Control Settings */}
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-lg w-full flex flex-col gap-4">
            <div>
              <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5 font-mono">
                <Award className="w-3.5 h-3.5 text-zinc-400" /> Level Select
              </h4>
              <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1.5 rounded-xl border border-zinc-800">
                {LEVELS.map((lvl, idx) => (
                  <button
                    key={idx}
                    onClick={() => resetGame(idx)}
                    className={`text-[9px] py-1.5 px-2 rounded-lg font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      level === idx
                        ? "bg-zinc-800 text-cyan-400 border border-zinc-700"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    Lvl {idx + 1}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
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

            {/* Audio Controls */}
            <div>
              <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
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

            {/* Game Play Actions */}
            {(gameState === "playing" || gameState === "paused") && (
              <div>
                <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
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

            {/* Arcade Themes */}
            <div>
              <h4 className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-zinc-400" /> Board Theme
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
                    <div className="flex gap-1">
                      {t.brickColors.slice(0, 3).map((col, idx) => (
                        <span
                          key={idx}
                          className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* High Score Panel */}
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 mt-1">
              <span className="text-[10px] font-bold text-zinc-600 block uppercase">Personal Best</span>
              <div className="flex items-center justify-between mt-0.5">
                <span className="text-sm font-black text-yellow-500 font-mono">HIGH SCORE</span>
                <span className="text-base font-black text-zinc-100 font-mono">{highScore}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
