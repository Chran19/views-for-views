"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";
import { 
  Play, Pause, RotateCcw, Trophy, Volume2, VolumeX, 
  Zap, Shield, Flame, Sparkles, Compass
} from "lucide-react";
import confetti from "canvas-confetti";

// --- CONSTANTS & CONFIG ---
const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 650;

type GameState = "start" | "playing" | "paused" | "gameover";
type PowerUpType = "shield" | "triple" | "rapid" | "nuke" | "life";
type AsteroidType = "standard" | "magma" | "ice" | "gold" | "magnetic";

interface GameObject {
  x: number;
  y: number;
  velocity: { x: number; y: number };
  radius: number;
  angle: number;
  rotationSpeed: number;
  active: boolean;
}

interface Crater {
  x: number;
  y: number;
  radius: number;
}

interface Asteroid extends GameObject {
  vertices: number;
  offsets: number[];
  sizeTier: 3 | 2 | 1; // 3 = Large (45px), 2 = Medium (24px), 1 = Small (12px)
  color: string;
  glowColor: string;
  type: AsteroidType;
  hitsNeeded: number;
  hitsTaken: number;
  craters: Crater[];
}

interface Bullet extends GameObject {
  life: number;
  maxLife: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface UFO extends GameObject {
  isSmall: boolean;
  shootTimer: number;
  changeDirTimer: number;
}

interface PowerUp {
  x: number;
  y: number;
  velocity: { x: number; y: number };
  type: PowerUpType;
  radius: number;
  active: boolean;
  life: number;
}

// Retro Spaceship Icon for HUD Lives (as shown in user request screenshot)
const ShipLifeIcon = ({ className = "w-4 h-5 text-rose-500 fill-rose-500" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M12 2L4 20L8 18L12 15L16 18L20 20L12 2Z" />
  </svg>
);

export default function AsteroidsGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activePowerupText, setActivePowerupText] = useState<string | null>(null);

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Keyboard and Touch State
  const keysRef = useRef<Record<string, boolean>>({});
  const [activeKeys, setActiveKeys] = useState<Record<string, boolean>>({});

  // Game Engine State
  const stateRef = useRef({
    ship: {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      velocity: { x: 0, y: 0 },
      angle: -Math.PI / 2,
      radius: 14,
      active: true,
      invulnerableTimer: 0,
      thrusting: false,
    },
    bullets: [] as Bullet[],
    ufoBullets: [] as Bullet[],
    asteroids: [] as Asteroid[],
    ufos: [] as UFO[],
    particles: [] as Particle[],
    powerups: [] as PowerUp[],
    stars: [] as { x: number; y: number; size: number; alpha: number; speed: number }[],
    
    lastShotTime: 0,
    ufoSpawnTimer: 0,
    score: 0,
    lives: 3,
    wave: 1,
    state: "start" as GameState,
    
    // Active Buff Timers (in frames)
    shieldTimer: 0,
    tripleShotTimer: 0,
    rapidFireTimer: 0,

    screenShake: 0,
  });

  // Sound Synthesizer using Web Audio API
  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  }, []);

  const playSound = useCallback((type: "laser" | "explosion" | "thrust" | "powerup" | "ufo" | "hyperspace" | "ice_hit") => {
    if (!soundEnabled) return;
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      const now = ctx.currentTime;

      if (type === "laser") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === "explosion") {
        const bufferSize = ctx.sampleRate * 0.3;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(50, now + 0.3);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
      } else if (type === "powerup") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.25);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "hyperspace") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.linearRampToValueAtTime(200, now + 0.2);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (type === "ice_hit") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1500, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch {
      // Ignore audio context errors
    }
  }, [soundEnabled, initAudio]);

  // Load High Score on Mount
  useEffect(() => {
    const savedHighScore = localStorage.getItem("asteroids_highscore");
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }

    const stars = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 0.3 + 0.1
      });
    }
    stateRef.current.stars = stars;
  }, []);

  // Helper to create procedural Asteroids with 5 Distinct Types
  const createAsteroid = (x: number, y: number, sizeTier: 3 | 2 | 1, overrideType?: AsteroidType): Asteroid => {
    const radius = sizeTier === 3 ? 46 : sizeTier === 2 ? 24 : 12;
    const vertices = Math.floor(Math.random() * 4) + 8;
    const offsets: number[] = [];
    for (let i = 0; i < vertices; i++) {
      offsets.push(0.7 + Math.random() * 0.5);
    }

    // Determine Type
    let type: AsteroidType = overrideType || "standard";
    if (!overrideType) {
      const rand = Math.random();
      if (rand < 0.35) type = "standard";
      else if (rand < 0.55) type = "magma";
      else if (rand < 0.75) type = "ice";
      else if (rand < 0.88) type = "magnetic";
      else type = "gold"; // 12% rare gold spawn!
    }

    let color = "#94a3b8";
    let glowColor = "#64748b";
    let hitsNeeded = 1;

    if (type === "standard") {
      color = "#cbd5e1";
      glowColor = "#38bdf8";
    } else if (type === "magma") {
      color = "#f97316";
      glowColor = "#ef4444";
    } else if (type === "ice") {
      color = "#67e8f9";
      glowColor = "#06b6d4";
      hitsNeeded = sizeTier === 3 ? 2 : 1; // Ice tier 3 requires 2 hits
    } else if (type === "gold") {
      color = "#facc15";
      glowColor = "#eab308";
    } else if (type === "magnetic") {
      color = "#c084fc";
      glowColor = "#a855f7";
    }

    // Interior Craters
    const craters: Crater[] = [];
    const craterCount = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < craterCount; i++) {
      craters.push({
        x: (Math.random() - 0.5) * (radius * 0.9),
        y: (Math.random() - 0.5) * (radius * 0.9),
        radius: Math.random() * (radius * 0.25) + 3,
      });
    }

    const baseSpeed = sizeTier === 3 ? 1.4 : sizeTier === 2 ? 2.4 : 3.6;
    const angle = Math.random() * Math.PI * 2;
    const speedMultiplier = type === "ice" ? 1.25 : type === "magnetic" ? 0.8 : 1.0;
    const speed = (0.6 + Math.random() * 0.8) * baseSpeed * speedMultiplier;

    return {
      x,
      y,
      velocity: {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      },
      radius,
      angle: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * (type === "ice" ? 0.06 : 0.03),
      active: true,
      vertices,
      offsets,
      sizeTier,
      color,
      glowColor,
      type,
      hitsNeeded,
      hitsTaken: 0,
      craters,
    };
  };

  const spawnAsteroidsForWave = (waveNum: number): Asteroid[] => {
    const count = 4 + Math.min(waveNum * 2, 10);
    const newRocks: Asteroid[] = [];
    for (let i = 0; i < count; i++) {
      let x = Math.random() * CANVAS_WIDTH;
      let y = Math.random() * CANVAS_HEIGHT;
      while (Math.hypot(x - CANVAS_WIDTH / 2, y - CANVAS_HEIGHT / 2) < 160) {
        x = Math.random() * CANVAS_WIDTH;
        y = Math.random() * CANVAS_HEIGHT;
      }
      newRocks.push(createAsteroid(x, y, 3));
    }
    return newRocks;
  };

  // Particle Explosions
  const createExplosion = (x: number, y: number, color: string, count = 20, maxSpeed = 4) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * maxSpeed + 0.5;
      stateRef.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: Math.random() * 25 + 15,
        color,
        size: Math.random() * 3 + 1,
      });
    }
  };

  // Spawn UFO
  const spawnUFO = () => {
    const isSmall = Math.random() > 0.5;
    const startLeft = Math.random() > 0.5;
    const x = startLeft ? 0 : CANVAS_WIDTH;
    const y = Math.random() * (CANVAS_HEIGHT - 200) + 100;
    const speed = isSmall ? 3 : 1.8;

    stateRef.current.ufos.push({
      x,
      y,
      velocity: { x: startLeft ? speed : -speed, y: (Math.random() - 0.5) * 1.5 },
      radius: isSmall ? 12 : 22,
      angle: 0,
      rotationSpeed: 0,
      active: true,
      isSmall,
      shootTimer: 0,
      changeDirTimer: 0,
    });
  };

  // Trigger Hyperspace Jump
  const triggerHyperspace = useCallback(() => {
    const s = stateRef.current;
    if (s.state !== "playing" || !s.ship.active) return;
    
    createExplosion(s.ship.x, s.ship.y, "#38bdf8", 15);
    playSound("hyperspace");

    s.ship.x = Math.random() * (CANVAS_WIDTH - 100) + 50;
    s.ship.y = Math.random() * (CANVAS_HEIGHT - 100) + 50;
    s.ship.velocity = { x: 0, y: 0 };
    s.ship.invulnerableTimer = 60;

    createExplosion(s.ship.x, s.ship.y, "#38bdf8", 15);
  }, [playSound]);

  // Restart / Start Game
  const startGame = useCallback(() => {
    initAudio();
    stateRef.current = {
      ship: {
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT / 2,
        velocity: { x: 0, y: 0 },
        angle: -Math.PI / 2,
        radius: 14,
        active: true,
        invulnerableTimer: 90,
        thrusting: false,
      },
      bullets: [],
      ufoBullets: [],
      asteroids: spawnAsteroidsForWave(1),
      ufos: [],
      particles: [],
      powerups: [],
      stars: stateRef.current.stars,
      lastShotTime: 0,
      ufoSpawnTimer: 0,
      score: 0,
      lives: 3,
      wave: 1,
      state: "playing",
      shieldTimer: 0,
      tripleShotTimer: 0,
      rapidFireTimer: 0,
      screenShake: 0,
    };
    setScore(0);
    setLives(3);
    setWave(1);
    setGameState("playing");
    setActivePowerupText(null);
  }, [initAudio]);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (s.state === "playing") {
      s.state = "paused";
      setGameState("paused");
    } else if (s.state === "paused") {
      s.state = "playing";
      setGameState("playing");
    }
  }, []);

  // Screen wrap utility
  const wrapPosition = (obj: { x: number; y: number }, radius = 0) => {
    if (obj.x < -radius) obj.x = CANVAS_WIDTH + radius;
    if (obj.x > CANVAS_WIDTH + radius) obj.x = -radius;
    if (obj.y < -radius) obj.y = CANVAS_HEIGHT + radius;
    if (obj.y > CANVAS_HEIGHT + radius) obj.y = -radius;
  };

  // Keyboard Event Listeners with state synchronization for UI Badges
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      setActiveKeys((prev) => ({ ...prev, [e.code]: true }));

      if (e.code === "KeyP") {
        togglePause();
      }
      if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyH") {
        triggerHyperspace();
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
      setActiveKeys((prev) => ({ ...prev, [e.code]: false }));
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [togglePause, triggerHyperspace]);

  // Game Loop
  useEffect(() => {
    let animId: number;

    const gameLoop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const s = stateRef.current;

      ctx.save();
      if (s.screenShake > 0) {
        const shakeX = (Math.random() - 0.5) * s.screenShake;
        const shakeY = (Math.random() - 0.5) * s.screenShake;
        ctx.translate(shakeX, shakeY);
        s.screenShake *= 0.88;
        if (s.screenShake < 0.5) s.screenShake = 0;
      }

      // Deep Void Background
      ctx.fillStyle = "#09090b";
      ctx.fillRect(-10, -10, CANVAS_WIDTH + 20, CANVAS_HEIGHT + 20);

      // Starfield
      ctx.fillStyle = "#ffffff";
      s.stars.forEach((star) => {
        if (s.state === "playing") {
          star.y += star.speed;
          if (star.y > CANVAS_HEIGHT) star.y = 0;
        }
        ctx.globalAlpha = star.alpha;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      if (s.state === "playing") {
        // SHIP LOGIC
        if (s.ship.active) {
          const keys = keysRef.current;

          if (keys["ArrowLeft"] || keys["KeyA"]) s.ship.angle -= 0.08;
          if (keys["ArrowRight"] || keys["KeyD"]) s.ship.angle += 0.08;

          if (keys["ArrowUp"] || keys["KeyW"]) {
            s.ship.thrusting = true;
            const thrust = 0.25;
            s.ship.velocity.x += Math.cos(s.ship.angle) * thrust;
            s.ship.velocity.y += Math.sin(s.ship.angle) * thrust;

            const speed = Math.hypot(s.ship.velocity.x, s.ship.velocity.y);
            if (speed > 8) {
              s.ship.velocity.x = (s.ship.velocity.x / speed) * 8;
              s.ship.velocity.y = (s.ship.velocity.y / speed) * 8;
            }

            if (Math.random() < 0.7) {
              const exhaustAngle = s.ship.angle + Math.PI + (Math.random() - 0.5) * 0.5;
              const exSpeed = Math.random() * 3 + 1;
              s.particles.push({
                x: s.ship.x - Math.cos(s.ship.angle) * s.ship.radius,
                y: s.ship.y - Math.sin(s.ship.angle) * s.ship.radius,
                vx: Math.cos(exhaustAngle) * exSpeed + s.ship.velocity.x * 0.3,
                vy: Math.sin(exhaustAngle) * exSpeed + s.ship.velocity.y * 0.3,
                life: 0,
                maxLife: Math.random() * 15 + 10,
                color: Math.random() > 0.4 ? "#f97316" : "#eab308",
                size: Math.random() * 3 + 1,
              });
            }
          } else {
            s.ship.thrusting = false;
          }

          s.ship.velocity.x *= 0.985;
          s.ship.velocity.y *= 0.985;

          s.ship.x += s.ship.velocity.x;
          s.ship.y += s.ship.velocity.y;
          wrapPosition(s.ship, s.ship.radius);

          if (s.ship.invulnerableTimer > 0) s.ship.invulnerableTimer--;
          if (s.shieldTimer > 0) s.shieldTimer--;
          if (s.tripleShotTimer > 0) s.tripleShotTimer--;
          if (s.rapidFireTimer > 0) s.rapidFireTimer--;

          const now = Date.now();
          const cooldown = s.rapidFireTimer > 0 ? 110 : 220;
          if (keys["Space"] && now - s.lastShotTime > cooldown) {
            s.lastShotTime = now;
            playSound("laser");

            const bSpeed = 11;
            const spawnBullet = (angleOffset: number) => {
              const fireAngle = s.ship.angle + angleOffset;
              s.bullets.push({
                x: s.ship.x + Math.cos(fireAngle) * s.ship.radius,
                y: s.ship.y + Math.sin(fireAngle) * s.ship.radius,
                velocity: {
                  x: Math.cos(fireAngle) * bSpeed + s.ship.velocity.x * 0.2,
                  y: Math.sin(fireAngle) * bSpeed + s.ship.velocity.y * 0.2,
                },
                radius: 3,
                angle: fireAngle,
                rotationSpeed: 0,
                active: true,
                life: 0,
                maxLife: 60,
              });
            };

            if (s.tripleShotTimer > 0) {
              spawnBullet(0);
              spawnBullet(-0.25);
              spawnBullet(0.25);
            } else {
              spawnBullet(0);
            }
          }
        }

        // BULLETS UPDATE
        s.bullets = s.bullets.filter((b) => b.active);
        s.bullets.forEach((b) => {
          b.x += b.velocity.x;
          b.y += b.velocity.y;
          b.life++;
          wrapPosition(b);
          if (b.life >= b.maxLife) b.active = false;
        });

        // UFO BULLETS UPDATE
        s.ufoBullets = s.ufoBullets.filter((b) => b.active);
        s.ufoBullets.forEach((b) => {
          b.x += b.velocity.x;
          b.y += b.velocity.y;
          b.life++;
          wrapPosition(b);
          if (b.life >= b.maxLife) b.active = false;
        });

        // UFO LOGIC
        s.ufoSpawnTimer++;
        if (s.ufoSpawnTimer > 900 && s.ufos.length === 0) {
          if (Math.random() < 0.6) spawnUFO();
          s.ufoSpawnTimer = 0;
        }

        s.ufos = s.ufos.filter((u) => u.active);
        s.ufos.forEach((ufo) => {
          ufo.x += ufo.velocity.x;
          ufo.y += ufo.velocity.y;
          ufo.changeDirTimer++;

          if (ufo.changeDirTimer > 120) {
            ufo.velocity.y = (Math.random() - 0.5) * (ufo.isSmall ? 3 : 1.8);
            ufo.changeDirTimer = 0;
          }

          ufo.shootTimer++;
          if (ufo.shootTimer > (ufo.isSmall ? 70 : 110)) {
            ufo.shootTimer = 0;
            let fireAngle = Math.random() * Math.PI * 2;
            if (ufo.isSmall && s.ship.active) {
              fireAngle = Math.atan2(s.ship.y - ufo.y, s.ship.x - ufo.x) + (Math.random() - 0.5) * 0.3;
            }
            s.ufoBullets.push({
              x: ufo.x,
              y: ufo.y,
              velocity: { x: Math.cos(fireAngle) * 6, y: Math.sin(fireAngle) * 6 },
              radius: 3,
              angle: 0,
              rotationSpeed: 0,
              active: true,
              life: 0,
              maxLife: 80,
            });
            playSound("laser");
          }

          if (ufo.x < -30 || ufo.x > CANVAS_WIDTH + 30) ufo.active = false;
        });

        // ASTEROIDS LOGIC
        s.asteroids = s.asteroids.filter((a) => a.active);

        if (s.asteroids.length === 0) {
          s.wave += 1;
          setWave(s.wave);
          s.asteroids = spawnAsteroidsForWave(s.wave);
          s.ship.invulnerableTimer = 60;
        }

        s.asteroids.forEach((a) => {
          // Magnetic / Void Asteroids slowly home in on the ship!
          if (a.type === "magnetic" && s.ship.active) {
            const angleToShip = Math.atan2(s.ship.y - a.y, s.ship.x - a.x);
            a.velocity.x += Math.cos(angleToShip) * 0.03;
            a.velocity.y += Math.sin(angleToShip) * 0.03;
            const curSpeed = Math.hypot(a.velocity.x, a.velocity.y);
            if (curSpeed > 2.5) {
              a.velocity.x = (a.velocity.x / curSpeed) * 2.5;
              a.velocity.y = (a.velocity.y / curSpeed) * 2.5;
            }
          }

          // Magma Asteroids emit fiery spark particles
          if (a.type === "magma" && Math.random() < 0.25) {
            s.particles.push({
              x: a.x + (Math.random() - 0.5) * a.radius,
              y: a.y + (Math.random() - 0.5) * a.radius,
              vx: (Math.random() - 0.5) * 0.8,
              vy: (Math.random() - 0.5) * 0.8,
              life: 0,
              maxLife: Math.random() * 15 + 10,
              color: "#f97316",
              size: Math.random() * 2 + 1,
            });
          }

          a.x += a.velocity.x;
          a.y += a.velocity.y;
          a.angle += a.rotationSpeed;
          wrapPosition(a, a.radius);
        });

        // POWERUPS LOGIC
        s.powerups = s.powerups.filter((p) => p.active);
        s.powerups.forEach((p) => {
          p.x += p.velocity.x;
          p.y += p.velocity.y;
          p.life++;
          if (p.life > 450) p.active = false;

          if (s.ship.active && Math.hypot(p.x - s.ship.x, p.y - s.ship.y) < p.radius + s.ship.radius) {
            p.active = false;
            playSound("powerup");

            if (p.type === "shield") {
              s.shieldTimer = 400;
              setActivePowerupText("SHIELD ACTIVE!");
            } else if (p.type === "triple") {
              s.tripleShotTimer = 450;
              setActivePowerupText("TRIPLE LASER!");
            } else if (p.type === "rapid") {
              s.rapidFireTimer = 450;
              setActivePowerupText("RAPID FIRE!");
            } else if (p.type === "life") {
              s.lives += 1;
              setLives(s.lives);
              setActivePowerupText("+1 EXTRA LIFE!");
            } else if (p.type === "nuke") {
              s.screenShake = 15;
              createExplosion(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, "#f43f5e", 80, 10);
              setActivePowerupText("SUPER NUKE DETONATED!");
              s.asteroids.forEach((rock) => {
                rock.active = false;
                createExplosion(rock.x, rock.y, rock.color, 15);
              });
            }

            setTimeout(() => setActivePowerupText(null), 2000);
          }
        });

        // COLLISIONS & DAMAGE
        s.asteroids.forEach((a) => {
          s.bullets.forEach((b) => {
            if (b.active && a.active && Math.hypot(a.x - b.x, a.y - b.y) < a.radius) {
              b.active = false;

              // Check if Ice Asteroid requires multiple hits
              if (a.hitsNeeded > 1 && a.hitsTaken < a.hitsNeeded - 1) {
                a.hitsTaken++;
                playSound("ice_hit");
                createExplosion(b.x, b.y, "#a5f3fc", 10);
                return;
              }

              a.active = false;
              playSound("explosion");

              // Scoring: Gold asteroids grant 3x bonus!
              const basePoints = a.sizeTier === 3 ? 100 : a.sizeTier === 2 ? 200 : 400;
              const multiplier = a.type === "gold" ? 3 : 1;
              const points = basePoints * multiplier;

              s.score += points;
              setScore(s.score);

              if (s.score > highScore) {
                setHighScore(s.score);
                localStorage.setItem("asteroids_highscore", s.score.toString());
              }

              createExplosion(a.x, a.y, a.color, a.sizeTier * 10);

              // Split Asteroid (inherits type)
              if (a.sizeTier > 1) {
                const nextTier = (a.sizeTier - 1) as 2 | 1;
                s.asteroids.push(createAsteroid(a.x, a.y, nextTier, a.type));
                s.asteroids.push(createAsteroid(a.x, a.y, nextTier, a.type));
              }

              // Gold guaranteed drop, others have 12% chance
              const dropChance = a.type === "gold" ? 1.0 : 0.12;
              if (Math.random() < dropChance) {
                const types: PowerUpType[] = ["shield", "triple", "rapid", "nuke", "life"];
                const selectedType = types[Math.floor(Math.random() * types.length)];
                s.powerups.push({
                  x: a.x,
                  y: a.y,
                  velocity: { x: (Math.random() - 0.5) * 0.8, y: (Math.random() - 0.5) * 0.8 },
                  type: selectedType,
                  radius: 12,
                  active: true,
                  life: 0,
                });
              }
            }
          });

          // Ship hits Asteroid
          if (s.ship.active && s.ship.invulnerableTimer <= 0 && a.active) {
            const dist = Math.hypot(a.x - s.ship.x, a.y - s.ship.y);
            if (dist < a.radius + s.ship.radius * 0.8) {
              if (s.shieldTimer > 0) {
                s.shieldTimer = 0;
                a.active = false;
                createExplosion(a.x, a.y, "#38bdf8", 25);
                playSound("explosion");
                s.screenShake = 6;
              } else {
                createExplosion(s.ship.x, s.ship.y, "#f43f5e", 40, 6);
                playSound("explosion");
                s.screenShake = 12;
                s.lives--;
                setLives(s.lives);

                if (s.lives <= 0) {
                  s.state = "gameover";
                  setGameState("gameover");
                  if (s.score > highScore) {
                    confetti({ particleCount: 150, spread: 80 });
                  }
                } else {
                  s.ship.x = CANVAS_WIDTH / 2;
                  s.ship.y = CANVAS_HEIGHT / 2;
                  s.ship.velocity = { x: 0, y: 0 };
                  s.ship.invulnerableTimer = 120;
                }
              }
            }
          }
        });

        // Bullet hits UFO
        s.ufos.forEach((ufo) => {
          s.bullets.forEach((b) => {
            if (b.active && ufo.active && Math.hypot(ufo.x - b.x, ufo.y - b.y) < ufo.radius) {
              ufo.active = false;
              b.active = false;
              playSound("explosion");
              const bonus = ufo.isSmall ? 1000 : 500;
              s.score += bonus;
              setScore(s.score);
              createExplosion(ufo.x, ufo.y, "#a855f7", 30);
            }
          });

          if (s.ship.active && s.ship.invulnerableTimer <= 0 && ufo.active) {
            if (Math.hypot(ufo.x - s.ship.x, ufo.y - s.ship.y) < ufo.radius + s.ship.radius) {
              ufo.active = false;
              createExplosion(ufo.x, ufo.y, "#f43f5e", 35);
              s.lives--;
              setLives(s.lives);
              if (s.lives <= 0) {
                s.state = "gameover";
                setGameState("gameover");
              } else {
                s.ship.x = CANVAS_WIDTH / 2;
                s.ship.y = CANVAS_HEIGHT / 2;
                s.ship.velocity = { x: 0, y: 0 };
                s.ship.invulnerableTimer = 120;
              }
            }
          }
        });

        // UFO Bullet hits Ship
        s.ufoBullets.forEach((ub) => {
          if (ub.active && s.ship.active && s.ship.invulnerableTimer <= 0) {
            if (Math.hypot(ub.x - s.ship.x, ub.y - s.ship.y) < ub.radius + s.ship.radius) {
              ub.active = false;
              createExplosion(s.ship.x, s.ship.y, "#f43f5e", 35);
              s.lives--;
              setLives(s.lives);
              if (s.lives <= 0) {
                s.state = "gameover";
                setGameState("gameover");
              } else {
                s.ship.x = CANVAS_WIDTH / 2;
                s.ship.y = CANVAS_HEIGHT / 2;
                s.ship.velocity = { x: 0, y: 0 };
                s.ship.invulnerableTimer = 120;
              }
            }
          }
        });

        s.particles = s.particles.filter((p) => p.life < p.maxLife);
        s.particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.life++;
        });
      }

      // --- ADVANCED ASTEROID RENDERING (Visual Enhancements) ---
      ctx.lineWidth = 2;
      s.asteroids.forEach((a) => {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.angle);
        ctx.strokeStyle = a.color;
        ctx.shadowColor = a.glowColor;
        ctx.shadowBlur = a.type === "gold" || a.type === "magma" ? 14 : 8;

        // Draw Outer Polygonal Vector Shell
        ctx.beginPath();
        for (let i = 0; i < a.vertices; i++) {
          const angle = (i * Math.PI * 2) / a.vertices;
          const r = a.radius * a.offsets[i];
          const px = Math.cos(angle) * r;
          const py = Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // Type Specific Details: Interior Facets, Craters, and Cores
        if (a.type === "standard") {
          // Render Interior Craters
          ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
          a.craters.forEach((crater) => {
            ctx.beginPath();
            ctx.arc(crater.x, crater.y, crater.radius, 0, Math.PI * 2);
            ctx.stroke();
          });
        } else if (a.type === "magma") {
          // Render Glowing Magma Core
          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, a.radius * 0.7);
          grad.addColorStop(0, "rgba(255, 237, 213, 0.9)");
          grad.addColorStop(0.6, "rgba(249, 115, 22, 0.5)");
          grad.addColorStop(1, "rgba(239, 68, 68, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, a.radius * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else if (a.type === "ice") {
          // Render Crystal Facet Lines inside
          ctx.strokeStyle = "rgba(165, 243, 252, 0.5)";
          for (let i = 0; i < a.vertices; i += 2) {
            const angle = (i * Math.PI * 2) / a.vertices;
            const r = a.radius * a.offsets[i] * 0.8;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
            ctx.stroke();
          }
        } else if (a.type === "gold") {
          // Shiny Center Star
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(0, 0, 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (a.type === "magnetic") {
          // Lightning Arc Rings
          ctx.strokeStyle = "rgba(192, 132, 252, 0.6)";
          ctx.beginPath();
          ctx.arc(0, 0, a.radius * 0.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      });

      // Draw UFOs
      s.ufos.forEach((ufo) => {
        ctx.save();
        ctx.translate(ufo.x, ufo.y);
        ctx.strokeStyle = ufo.isSmall ? "#ec4899" : "#a855f7";
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2;

        const r = ufo.radius;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, -r * 0.2, r * 0.5, Math.PI, 0);
        ctx.stroke();

        ctx.restore();
      });

      // Draw Bullets
      ctx.fillStyle = "#38bdf8";
      ctx.shadowColor = "#0284c7";
      ctx.shadowBlur = 8;
      s.bullets.forEach((b) => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw UFO Bullets
      ctx.fillStyle = "#f43f5e";
      ctx.shadowColor = "#e11d48";
      ctx.shadowBlur = 8;
      s.ufoBullets.forEach((ub) => {
        ctx.beginPath();
        ctx.arc(ub.x, ub.y, ub.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw Power-ups
      s.powerups.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        let color = "#38bdf8";
        let label = "S";
        if (p.type === "triple") { color = "#a855f7"; label = "3X"; }
        if (p.type === "rapid") { color = "#eab308"; label = "R"; }
        if (p.type === "life") { color = "#f43f5e"; label = "♥"; }
        if (p.type === "nuke") { color = "#22c55e"; label = "💣"; }

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, 0, 0);

        ctx.restore();
      });

      // Draw Player Ship
      if (s.ship.active && (s.state === "playing" || s.state === "paused")) {
        const isBlinking = s.ship.invulnerableTimer > 0 && Math.floor(s.ship.invulnerableTimer / 6) % 2 === 0;

        if (!isBlinking) {
          ctx.save();
          ctx.translate(s.ship.x, s.ship.y);
          ctx.rotate(s.ship.angle);

          ctx.strokeStyle = s.shieldTimer > 0 ? "#38bdf8" : "#ffffff";
          ctx.shadowColor = s.shieldTimer > 0 ? "#0284c7" : "#ffffff";
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2;

          ctx.beginPath();
          ctx.moveTo(s.ship.radius * 1.3, 0);
          ctx.lineTo(-s.ship.radius, s.ship.radius * 0.85);
          ctx.lineTo(-s.ship.radius * 0.5, 0);
          ctx.lineTo(-s.ship.radius, -s.ship.radius * 0.85);
          ctx.closePath();
          ctx.stroke();

          if (s.ship.thrusting) {
            ctx.beginPath();
            ctx.moveTo(-s.ship.radius * 0.6, 0);
            ctx.lineTo(-s.ship.radius * 1.5, s.ship.radius * 0.4);
            ctx.lineTo(-s.ship.radius * 2.2, 0);
            ctx.lineTo(-s.ship.radius * 1.5, -s.ship.radius * 0.4);
            ctx.closePath();
            ctx.strokeStyle = "#f97316";
            ctx.shadowColor = "#f97316";
            ctx.stroke();
          }

          if (s.shieldTimer > 0) {
            ctx.beginPath();
            ctx.arc(0, 0, s.ship.radius * 1.7, 0, Math.PI * 2);
            ctx.strokeStyle = "#38bdf8";
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 15;
            ctx.stroke();
          }

          ctx.restore();
        }
      }

      // Draw Particles
      s.particles.forEach((p) => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 4;
        ctx.globalAlpha = 1 - p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [playSound, highScore]);

  return (
    <ToolLayout
      title="Asteroids Arcade"
      description="Classic retro 1979 vector space shooter! Pilot your starship, destroy drifting asteroids, evade alien flying saucers, and collect awesome power-ups!"
      slug="asteroids"
      howToUse={[
        "Use W/A/D or Arrow keys to steer and thrust your ship.",
        "Press Spacebar to fire lasers.",
        "Press Left Shift or 'H' for emergency Hyperspace teleportation.",
        "Press 'P' to pause the action at any time.",
        "Collect glowing power-up orbs (Shields, Triple Lasers, Rapid Fire, Super Nukes)."
      ]}
      features={[
        "Authentic Vector Glow Graphics with dynamic particle explosions.",
        "5 Diverse Asteroid Types: Standard, Molten Magma, Ice Crystal, Rare Gold, and Void Magnetic.",
        "Web Audio Synthesizer: Retro laser shots, thrust hums, and explosions.",
        "Alien UFO Saucers with intelligent targeting lasers.",
        "Power-up System: Shield barriers, Triple shot, Rapid Fire, Nukes, and Extra Lives.",
        "Emergency Hyperspace jump mechanism.",
        "Saved High Score persistence via localStorage.",
        "Full touch and mobile on-screen controls with physical key-badge hints."
      ]}
      faqs={[
        {
          question: "What are the different types of Asteroids?",
          answer: "There are 5 types: Standard (grey), Molten Magma (orange flame trails), Ice Crystal (cyan, requires 2 shots for large tier), Rare Gold (yellow, 3x bonus score + guaranteed powerup), and Void Magnetic (purple, homes in on your ship)."
        },
        {
          question: "How do power-ups work in Asteroids Arcade?",
          answer: "Destroying asteroids and flying saucers has a chance to release power-up orbs. Fly into them to collect Shields (blue), Triple Lasers (purple), Rapid Fire (gold), Super Nukes (green), or Extra Lives (red)."
        },
        {
          question: "What is Hyperspace and when should I use it?",
          answer: "Pressing Shift or the Hyperspace button instantly teleports your ship to a random position on the screen. It is an emergency escape move when you are trapped."
        }
      ]}
    >
      <div className="flex flex-col items-center gap-6 max-w-5xl mx-auto font-sans selection:bg-none">
        
        {/* HUD Top Bar */}
        <div className="w-full flex flex-wrap items-center justify-between bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-lg text-white">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Score</span>
              <span className="text-3xl font-black text-cyan-400">{score}</span>
            </div>

            <div className="flex flex-col border-l border-zinc-800 pl-6">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">High Score</span>
              <span className="text-xl font-extrabold text-amber-400 flex items-center gap-1">
                <Trophy className="w-4 h-4 text-amber-400" /> {highScore}
              </span>
            </div>

            <div className="flex flex-col border-l border-zinc-800 pl-6">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Wave</span>
              <span className="text-xl font-extrabold text-emerald-400">#{wave}</span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Ships / Lives Display with Vector Ship Icons (as shown in reference screenshot) */}
            <div className="flex items-center gap-2 bg-zinc-800/80 px-3.5 py-2 rounded-xl border border-zinc-700/60 shadow-inner">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-400 mr-1">SHIPS</span>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: Math.max(0, lives) }).map((_, i) => (
                  <ShipLifeIcon key={i} className="w-4 h-5 text-rose-500 fill-rose-500 filter drop-shadow-[0_0_8px_rgba(244,63,94,0.7)]" />
                ))}
              </div>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-colors text-zinc-300"
              title="Toggle Audio"
            >
              {soundEnabled ? <Volume2 className="w-5 h-5 text-cyan-400" /> : <VolumeX className="w-5 h-5 text-zinc-500" />}
            </button>

            {/* Pause Button */}
            {gameState === "playing" && (
              <button
                onClick={togglePause}
                className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-colors text-zinc-300"
              >
                <Pause className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Active Powerup Banner Alert */}
        {activePowerupText && (
          <div className="bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 font-extrabold text-sm px-6 py-2 rounded-full tracking-wider animate-bounce shadow-[0_0_15px_rgba(6,182,212,0.4)] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> {activePowerupText}
          </div>
        )}

        {/* Canvas Display */}
        <div 
          className="relative rounded-3xl overflow-hidden border-4 border-zinc-800 bg-black shadow-[0_0_40px_rgba(0,0,0,0.8)]"
          style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block cursor-crosshair"
          />

          {/* Overlays (Start, Paused, GameOver) */}
          {gameState !== "playing" && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30">
              <div className="bg-zinc-900/90 border border-zinc-800 p-8 rounded-3xl shadow-2xl max-w-md w-full flex flex-col items-center">
                {gameState === "start" && (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-4">
                      <Compass className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: '12s' }} />
                    </div>
                    <h2 className="text-4xl font-black text-white mb-2 tracking-tight">Asteroids</h2>
                    <p className="text-zinc-400 text-sm mb-6">
                      Survive endless waves of space rocks & UFOs. Use Arrows/WASD to thrust & turn, Space to fire, and Shift for Hyperspace!
                    </p>
                    <button
                      onClick={startGame}
                      className="w-full py-4 px-6 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black text-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:scale-105"
                    >
                      <Play className="w-5 h-5 fill-zinc-950" /> Start Mission
                    </button>
                  </>
                )}

                {gameState === "paused" && (
                  <>
                    <Pause className="w-14 h-14 text-cyan-400 mb-4" />
                    <h2 className="text-3xl font-black text-white mb-2">Game Paused</h2>
                    <p className="text-zinc-400 text-sm mb-6">Take a breather commander.</p>
                    <button
                      onClick={togglePause}
                      className="w-full py-4 px-6 rounded-2xl bg-white text-zinc-950 font-black text-lg flex items-center justify-center gap-2 transition-all hover:scale-105"
                    >
                      <Play className="w-5 h-5 fill-zinc-950" /> Resume Game
                    </button>
                  </>
                )}

                {gameState === "gameover" && (
                  <>
                    <h2 className="text-4xl font-black text-rose-500 mb-2 uppercase tracking-widest">Ship Destroyed</h2>
                    <p className="text-zinc-400 text-sm mb-6">Your vessel succumbed to deep space hazards.</p>
                    
                    <div className="grid grid-cols-2 gap-4 w-full mb-6">
                      <div className="bg-zinc-800/70 p-3 rounded-2xl border border-zinc-700 flex flex-col items-center">
                        <span className="text-[10px] font-bold uppercase text-zinc-400">Final Score</span>
                        <span className="text-2xl font-black text-cyan-400">{score}</span>
                      </div>
                      <div className="bg-zinc-800/70 p-3 rounded-2xl border border-zinc-700 flex flex-col items-center">
                        <span className="text-[10px] font-bold uppercase text-zinc-400">Wave Reached</span>
                        <span className="text-2xl font-black text-emerald-400">#{wave}</span>
                      </div>
                    </div>

                    <button
                      onClick={startGame}
                      className="w-full py-4 px-6 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black text-lg flex items-center justify-center gap-2 transition-all hover:scale-105 shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                    >
                      <RotateCcw className="w-5 h-5" /> Play Again
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Control Buttons with Key Badges below (as requested) */}
        <div className="w-full max-w-[900px] bg-zinc-900/80 border border-zinc-800 p-4 rounded-2xl flex flex-wrap justify-between items-center gap-4 shadow-xl">
          
          <div className="flex items-center gap-3">
            {/* Turn Left Button */}
            <div className="flex flex-col items-center gap-1">
              <button
                onMouseDown={() => (keysRef.current["ArrowLeft"] = true)}
                onMouseUp={() => (keysRef.current["ArrowLeft"] = false)}
                onTouchStart={() => (keysRef.current["ArrowLeft"] = true)}
                onTouchEnd={() => (keysRef.current["ArrowLeft"] = false)}
                className={`w-14 h-12 rounded-xl flex items-center justify-center font-bold text-white text-xl select-none transition-all ${
                  activeKeys["ArrowLeft"] || activeKeys["KeyA"]
                    ? "bg-zinc-700 scale-95 border-zinc-500"
                    : "bg-zinc-800 hover:bg-zinc-750 border border-zinc-700"
                }`}
              >
                ◄
              </button>
              <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-800/90 border border-zinc-700/80 px-2 py-0.5 rounded shadow-sm">
                A / ◄
              </span>
            </div>

            {/* Turn Right Button */}
            <div className="flex flex-col items-center gap-1">
              <button
                onMouseDown={() => (keysRef.current["ArrowRight"] = true)}
                onMouseUp={() => (keysRef.current["ArrowRight"] = false)}
                onTouchStart={() => (keysRef.current["ArrowRight"] = true)}
                onTouchEnd={() => (keysRef.current["ArrowRight"] = false)}
                className={`w-14 h-12 rounded-xl flex items-center justify-center font-bold text-white text-xl select-none transition-all ${
                  activeKeys["ArrowRight"] || activeKeys["KeyD"]
                    ? "bg-zinc-700 scale-95 border-zinc-500"
                    : "bg-zinc-800 hover:bg-zinc-750 border border-zinc-700"
                }`}
              >
                ►
              </button>
              <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-800/90 border border-zinc-700/80 px-2 py-0.5 rounded shadow-sm">
                D / ►
              </span>
            </div>

            {/* Thrust Button */}
            <div className="flex flex-col items-center gap-1">
              <button
                onMouseDown={() => (keysRef.current["ArrowUp"] = true)}
                onMouseUp={() => (keysRef.current["ArrowUp"] = false)}
                onTouchStart={() => (keysRef.current["ArrowUp"] = true)}
                onTouchEnd={() => (keysRef.current["ArrowUp"] = false)}
                className={`h-12 px-5 rounded-xl flex items-center justify-center font-extrabold text-white text-sm select-none gap-1.5 transition-all ${
                  activeKeys["ArrowUp"] || activeKeys["KeyW"]
                    ? "bg-cyan-500 scale-95 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.6)]"
                    : "bg-cyan-600/90 hover:bg-cyan-500 border border-cyan-500/80"
                }`}
              >
                <Flame className="w-4 h-4 text-orange-300 fill-orange-300" /> Thrust
              </button>
              <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-800/90 border border-zinc-700/80 px-2 py-0.5 rounded shadow-sm">
                W / ▲
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Hyperspace Button */}
            <div className="flex flex-col items-center gap-1">
              <button
                onClick={triggerHyperspace}
                className="h-12 px-5 bg-purple-600/90 hover:bg-purple-500 active:scale-95 border border-purple-500/80 rounded-xl flex items-center justify-center font-extrabold text-white text-xs select-none gap-1.5 transition-all shadow-[0_0_10px_rgba(168,85,247,0.3)]"
              >
                <Zap className="w-4 h-4 text-purple-200 fill-purple-200" /> Hyperspace
              </button>
              <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-800/90 border border-zinc-700/80 px-2 py-0.5 rounded shadow-sm">
                Shift / H
              </span>
            </div>

            {/* Fire Button */}
            <div className="flex flex-col items-center gap-1">
              <button
                onMouseDown={() => (keysRef.current["Space"] = true)}
                onMouseUp={() => (keysRef.current["Space"] = false)}
                onTouchStart={() => (keysRef.current["Space"] = true)}
                onTouchEnd={() => (keysRef.current["Space"] = false)}
                className={`h-12 px-7 rounded-xl flex items-center justify-center font-black text-white text-sm select-none tracking-wider transition-all ${
                  activeKeys["Space"]
                    ? "bg-rose-500 scale-95 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.7)]"
                    : "bg-rose-600 hover:bg-rose-500 border border-rose-400 shadow-[0_0_12px_rgba(225,29,72,0.4)]"
                }`}
              >
                FIRE 🚀
              </button>
              <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-800/90 border border-zinc-700/80 px-2 py-0.5 rounded shadow-sm">
                Spacebar
              </span>
            </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
