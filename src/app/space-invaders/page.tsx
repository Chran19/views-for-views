"use client";

import React, { useEffect, useRef, useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { Play, RotateCcw, Skull, Heart, Pause, CirclePower } from "lucide-react";

// --- CONSTANTS ---
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PLAYER_SPEED = 5;
const ALIEN_SPEED_BASE = 0.5;
const BULLET_SPEED = 8;
const ALIEN_BULLET_SPEED = 4;
const FPS = 60;

// --- PIXEL ART (0=empty, 1=filled) ---
// Each pixel will be scaled up by 3
const PIXEL_SIZE = 3;

const PLAYER_SPRITE = [
  "       1       ",
  "      111      ",
  "      111      ",
  " 1111111111111 ",
  "111111111111111",
  "111111111111111",
  "111111111111111",
  "111111111111111"
];

const SQUID_1 = [
  "   11   ",
  "  1111  ",
  " 111111 ",
  "11 11 11",
  "11111111",
  "  1  1  ",
  " 1 11 1 ",
  "1 1  1 1"
];

const SQUID_2 = [
  "   11   ",
  "  1111  ",
  " 111111 ",
  "11 11 11",
  "11111111",
  "   11   ",
  "  1  1  ",
  "  1  1  "
];

const CRAB_1 = [
  "  1     1  ",
  "   1   1   ",
  "  1111111  ",
  " 11 111 11 ",
  "11111111111",
  "1 1111111 1",
  "1 1     1 1",
  "   11 11   "
];

const CRAB_2 = [
  "  1     1  ",
  " 1       1 ",
  " 1 11111 1 ",
  "1 11 111 11",
  "11111111111",
  "  1111111  ",
  "  1     1  ",
  " 1       1 "
];

const OCTO_1 = [
  "    1111    ",
  " 1111111111 ",
  "111111111111",
  "111  11  111",
  "111111111111",
  "  11    11  ",
  "  11    11  ",
  "11        11"
];

const OCTO_2 = [
  "    1111    ",
  " 1111111111 ",
  "111111111111",
  "111  11  111",
  "111111111111",
  "   11  11   ",
  "  11    11  ",
  "  11    11  "
];

const BUNKER_LAYOUT = [
  "   0000000000   ",
  "  000000000000  ",
  " 00000000000000 ",
  "0000000000000000",
  "0000000000000000",
  "000000    000000",
  "00000      00000",
  "0000        0000"
];

// --- TYPES ---
type GameState = "start" | "playing" | "paused" | "gameover" | "won";
type LogicState = "start" | "playing" | "dying" | "paused" | "gameover" | "won";
type PowerUpType = "multi" | "life" | "rapid" | "shield";

interface Bullet {
  x: number;
  y: number;
  active: boolean;
  isAlien: boolean;
}

interface Alien {
  x: number;
  y: number;
  type: "squid" | "crab" | "octo";
  alive: boolean;
  row: number;
  col: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface BunkerBlock {
  x: number;
  y: number;
  active: boolean;
}

interface PowerUp {
  x: number;
  y: number;
  type: PowerUpType;
  active: boolean;
}

export default function SpaceInvadersGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [bunkersEnabled, setBunkersEnabled] = useState(true);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const buffersRef = useRef<Record<string, AudioBuffer>>({});

  const stateRef = useRef({
    playerX: CANVAS_WIDTH / 2,
    leftPressed: false,
    rightPressed: false,
    spacePressed: false,
    bullets: [] as Bullet[],
    aliens: [] as Alien[],
    particles: [] as Particle[],
    bunkers: [] as BunkerBlock[],
    powerDrops: [] as PowerUp[],
    alienDirection: 1, // 1 for right, -1 for left
    alienSpeed: ALIEN_SPEED_BASE,
    alienYOffset: 0,
    animationFrame: 0,
    lastShotTime: 0,
    score: 0,
    lives: 3,
    level: 1,
    powerupMulti: 0,
    powerupRapid: 0,
    powerupShield: 0,
    respawnInvuln: 0,
    state: "start" as LogicState,
    frames: 0,
    starfield: [] as {x: number, y: number, speed: number, size: number}[],
    showUI: false,
    deathTimer: 0,
  });

  useEffect(() => {
    // Initialize Web Audio API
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
        // Will silently fail if user hasn't provided sounds yet, which is completely fine
      }
    };

    loadSound("shoot", "/sounds/space-invaders/shoot.mp3");
    loadSound("explosion", "/sounds/space-invaders/explosion.mp3");
    loadSound("hit", "/sounds/space-invaders/hit.mp3");

    // Init Starfield
    const stars = [];
    for(let i=0; i<100; i++) {
      stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        speed: Math.random() * 0.5 + 0.1,
        size: Math.random() * 2
      });
    }
    stateRef.current.starfield = stars;

    return () => {
      ctx.close();
    };
  }, []);

  const playSound = (sound: string, volume: number = 0.5) => {
    const ctx = audioCtxRef.current;
    const buffer = buffersRef.current[sound];
    
    if (ctx && buffer) {
      if (ctx.state === "suspended") ctx.resume();
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const gainNode = ctx.createGain();
      gainNode.gain.value = volume;
      source.connect(gainNode);
      gainNode.connect(ctx.destination);
      source.start(0);
    }
  };

  const createBunkers = () => {
    const blocks: BunkerBlock[] = [];
    const numBunkers = 4;
    const bunkerWidth = BUNKER_LAYOUT[0].length * PIXEL_SIZE;
    const spacing = (CANVAS_WIDTH - (numBunkers * bunkerWidth)) / (numBunkers + 1);
    
    for(let b = 0; b < numBunkers; b++) {
      const offsetX = spacing + b * (bunkerWidth + spacing);
      const offsetY = CANVAS_HEIGHT - 120;

      for (let r = 0; r < BUNKER_LAYOUT.length; r++) {
        for (let c = 0; c < BUNKER_LAYOUT[r].length; c++) {
          if (BUNKER_LAYOUT[r][c] === '0') {
            blocks.push({
              x: offsetX + c * PIXEL_SIZE,
              y: offsetY + r * PIXEL_SIZE,
              active: true
            });
          }
        }
      }
    }
    return blocks;
  };

  const initAliens = (currentLevel: number) => {
    const aliens: Alien[] = [];
    const startY = Math.min(80 + (currentLevel - 1) * 20, 200); // Start lower on higher levels
    
    // 5 Rows of 11
    for (let row = 0; row < 5; row++) {
      let type: "squid" | "crab" | "octo" = "octo";
      if (row === 0) type = "squid";
      else if (row === 1 || row === 2) type = "crab";
      
      for (let col = 0; col < 11; col++) {
        aliens.push({
          x: 100 + col * 45,
          y: startY + row * 40,
          type,
          alive: true,
          row,
          col
        });
      }
    }
    return aliens;
  };

  const createExplosion = (x: number, y: number, color: string, count: number = 15) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      stateRef.current.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: Math.random() * 20 + 10,
        color
      });
    }
  };

  const applyPowerup = (type: PowerUpType) => {
     playSound("shoot", 0.8); // Notification sound
     const duration = FPS * 10; // 10 seconds active
     const s = stateRef.current;
     if (type === "life") {
        s.lives = Math.min(s.lives + 1, 5);
        setLives(s.lives);
     } else if (type === "multi") {
        s.powerupMulti = s.frames + duration;
     } else if (type === "rapid") {
        s.powerupRapid = s.frames + duration;
     } else if (type === "shield") {
        s.powerupShield = s.frames + duration;
     }
  };

  const resetGame = () => {
    stateRef.current = {
      ...stateRef.current,
      playerX: CANVAS_WIDTH / 2,
      leftPressed: false,
      rightPressed: false,
      spacePressed: false,
      bullets: [],
      aliens: initAliens(1),
      particles: [],
      bunkers: bunkersEnabled ? createBunkers() : [],
      powerDrops: [],
      alienDirection: 1,
      alienSpeed: ALIEN_SPEED_BASE,
      alienYOffset: 0,
      score: 0,
      lives: 3,
      level: 1,
      powerupMulti: 0,
      powerupRapid: 0,
      powerupShield: 0,
      respawnInvuln: 0,
      state: "playing",
      showUI: false,
      lastShotTime: 0,
      deathTimer: 0,
    };
    setScore(0);
    setLives(3);
    setLevel(1);
    setGameState("playing");
  };

  const advanceLevel = () => {
    const s = stateRef.current;
    s.level += 1;
    s.aliens = initAliens(s.level);
    s.alienSpeed = ALIEN_SPEED_BASE + (s.level * 0.2);
    s.bullets = [];
    s.powerDrops = [];
    s.state = "playing";
    s.showUI = false;
    setLevel(s.level);
    setGameState("playing");
  };

  const togglePause = () => {
     const s = stateRef.current;
     if (s.state === "playing") {
        s.state = "paused";
        setGameState("paused");
     } else if (s.state === "paused") {
        s.state = "playing";
        setGameState("playing");
     }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft") stateRef.current.leftPressed = true;
      if (e.code === "ArrowRight") stateRef.current.rightPressed = true;
      
      if (e.code === "KeyP") {
        togglePause();
      }

      if (e.code === "Space") {
        e.preventDefault();
        stateRef.current.spacePressed = true;
        
        // Start game on space
        if (stateRef.current.state === "start" || (stateRef.current.state === "gameover" && stateRef.current.showUI)) {
           resetGame();
        } else if (stateRef.current.state === "won" && stateRef.current.showUI) {
           advanceLevel();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft") stateRef.current.leftPressed = false;
      if (e.code === "ArrowRight") stateRef.current.rightPressed = false;
      if (e.code === "Space") stateRef.current.spacePressed = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [bunkersEnabled]);

  // --- DRAWING LOGIC ---
  const drawSprite = (ctx: CanvasRenderingContext2D, sprite: string[], x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    for (let r = 0; r < sprite.length; r++) {
      for (let c = 0; c < sprite[r].length; c++) {
        if (sprite[r][c] !== ' ') {
          ctx.fillRect(x + c * PIXEL_SIZE, y + r * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
        }
      }
    }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const s = stateRef.current;

    // Draw Parallax Starfield
    ctx.fillStyle = "#ffffff";
    s.starfield.forEach(star => {
      if (s.state === "playing" || s.state === "dying") {
         star.y += star.speed;
         if (star.y > CANVAS_HEIGHT) star.y = 0;
      }
      ctx.globalAlpha = star.speed * 1.5;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    });
    ctx.globalAlpha = 1.0;

    // --- GAME LOGIC ---
    if (s.state === "playing" || s.state === "dying") {
      s.frames++;
      
      if (s.frames % 30 === 0) {
        s.animationFrame = s.animationFrame === 0 ? 1 : 0;
      }

      // Player Movement
      if (s.state === "playing") {
        if (s.leftPressed && s.playerX > 20) s.playerX -= PLAYER_SPEED;
        if (s.rightPressed && s.playerX < CANVAS_WIDTH - 20 - 15 * PIXEL_SIZE) s.playerX += PLAYER_SPEED;

        // Player Shoot
        let cooldown = s.powerupRapid > s.frames ? 10 : 30; // Rapid fire is 3x faster
        if (s.spacePressed && s.frames - s.lastShotTime > cooldown) {
          const maxBullets = s.powerupRapid > s.frames ? 5 : 2;
          const activePlayerBullets = s.bullets.filter(b => !b.isAlien && b.active).length;
          
          if (activePlayerBullets < maxBullets) {
            s.lastShotTime = s.frames;
            playSound("shoot", 0.4);
            
            if (s.powerupMulti > s.frames) {
               // Double Shot
               s.bullets.push({ x: s.playerX, y: CANVAS_HEIGHT - 60, active: true, isAlien: false });
               s.bullets.push({ x: s.playerX + 15 * PIXEL_SIZE - PIXEL_SIZE, y: CANVAS_HEIGHT - 60, active: true, isAlien: false });
            } else {
               // Single Shot
               s.bullets.push({ x: s.playerX + (15 * PIXEL_SIZE) / 2 - PIXEL_SIZE / 2, y: CANVAS_HEIGHT - 60, active: true, isAlien: false });
            }
          }
        }
      }

      // Alien Movement
      let moveDown = false;
      let anyAlive = false;
      let lowestAlienY = 0;
      
      const activeAliens = s.aliens.filter(a => a.alive);
      if (activeAliens.length > 0) {
        anyAlive = true;
        
        // Check Wall Collisions
        for (const a of activeAliens) {
          if (a.y > lowestAlienY) lowestAlienY = a.y;
          
          let w = 12 * PIXEL_SIZE; // max width
          if (a.x + w > CANVAS_WIDTH - 20 && s.alienDirection === 1) {
            s.alienDirection = -1;
            moveDown = true;
          } else if (a.x < 20 && s.alienDirection === -1) {
            s.alienDirection = 1;
            moveDown = true;
          }
        }

        // Alien Shooting (Random)
        if (Math.random() < 0.02 + (s.score / 20000)) { // Gets slightly more aggressive
           const shooter = activeAliens[Math.floor(Math.random() * activeAliens.length)];
           s.bullets.push({
              x: shooter.x + 6 * PIXEL_SIZE,
              y: shooter.y + 8 * PIXEL_SIZE,
              active: true,
              isAlien: true
           });
        }
      }

      // Update Aliens
      for (const a of activeAliens) {
        a.x += s.alienSpeed * s.alienDirection;
        if (moveDown) {
          a.y += 20;
        }
        
        // Draw Alien
        let sprite = OCTO_1;
        let color = "#fbbf24"; // yellow-ish
        
        if (a.type === "squid") {
          sprite = s.animationFrame === 0 ? SQUID_1 : SQUID_2;
          color = "#ec4899"; // pink
        } else if (a.type === "crab") {
          sprite = s.animationFrame === 0 ? CRAB_1 : CRAB_2;
          color = "#3b82f6"; // blue
        } else {
          sprite = s.animationFrame === 0 ? OCTO_1 : OCTO_2;
          color = "#22c55e"; // green
        }

        drawSprite(ctx, sprite, a.x, a.y, color);

        // Check if Aliens reached the bottom (Instant Game Over)
        if (a.y + 8 * PIXEL_SIZE >= CANVAS_HEIGHT - 80) {
          s.state = "gameover";
          setTimeout(() => {
            s.showUI = true;
            setGameState("gameover");
          }, 1000);
        }
      }

      if (moveDown) {
        s.alienSpeed += 0.1; // Speed up when they drop
      }

      if (!anyAlive && s.state !== "gameover") {
        s.state = "won";
        setTimeout(() => {
           s.showUI = true;
           setGameState("won");
        }, 1000);
      }

      // Update & Draw Bullets
      s.bullets.forEach(b => {
        if (!b.active) return;

        b.y += b.isAlien ? ALIEN_BULLET_SPEED : -BULLET_SPEED;
        
        ctx.fillStyle = b.isAlien ? "#ef4444" : "#ffffff";
        ctx.fillRect(b.x, b.y, PIXEL_SIZE, PIXEL_SIZE * 3);

        if (b.y < 0 || b.y > CANVAS_HEIGHT) b.active = false;

        // Player Bullet hits Alien
        if (!b.isAlien) {
          for (const a of activeAliens) {
            if (b.x > a.x && b.x < a.x + 12 * PIXEL_SIZE &&
                b.y > a.y && b.y < a.y + 8 * PIXEL_SIZE) {
              a.alive = false;
              b.active = false;
              
              if (a.type === "squid") s.score += 30;
              else if (a.type === "crab") s.score += 20;
              else s.score += 10;
              
              setScore(s.score);
              createExplosion(a.x + 6*PIXEL_SIZE, a.y + 4*PIXEL_SIZE, "#ffffff");
              playSound("explosion", 0.6);

              // 15% Chance to drop power-up
              if (Math.random() < 0.15) {
                 const types: PowerUpType[] = ["multi", "life", "rapid", "shield"];
                 const pType = types[Math.floor(Math.random() * types.length)];
                 s.powerDrops.push({
                   x: a.x + 6 * PIXEL_SIZE,
                   y: a.y + 4 * PIXEL_SIZE,
                   type: pType,
                   active: true
                 });
              }
            }
          }
        }

        // Alien Bullet hits Player
        if (b.isAlien && s.state === "playing") {
           const pX = s.playerX;
           const pY = CANVAS_HEIGHT - 50;
           if (b.x > pX && b.x < pX + 15 * PIXEL_SIZE &&
               b.y > pY && b.y < pY + 8 * PIXEL_SIZE) {
             
              b.active = false;
              
              if (s.powerupShield > s.frames) {
                 // Shield absorbs it
                 createExplosion(b.x, b.y, "#3b82f6", 10);
                 playSound("hit", 0.5);
                 s.powerupShield = 0; // Consume the shield!
              } else if (s.respawnInvuln > s.frames) {
                 // True invulnerability absorbs it without breaking
                 createExplosion(b.x, b.y, "#ffffff", 10);
              } else {
                 // Player loses life
                 s.lives -= 1;
                 setLives(s.lives);
                 createExplosion(s.playerX + 7*PIXEL_SIZE, pY, "#22c55e", 30);
                 playSound("hit", 0.8);
                 
                 if (s.lives <= 0) {
                    s.state = "gameover";
                    setTimeout(() => {
                       s.showUI = true;
                       setGameState("gameover");
                    }, 1500);
                 } else {
                    s.state = "dying";
                    s.deathTimer = s.frames;
                 }
              }
           }
        }

        // Bullet hits Bunker
        if (b.active && s.bunkers.length > 0) {
           for (const block of s.bunkers) {
             if (block.active && 
                 b.x > block.x - PIXEL_SIZE && b.x < block.x + PIXEL_SIZE &&
                 b.y > block.y - PIXEL_SIZE && b.y < block.y + PIXEL_SIZE) {
               block.active = false;
               b.active = false;
               
               // Area damage to bunker
               const explodeRadius = b.isAlien ? 8 : 4;
               for (const otherBlock of s.bunkers) {
                  const dx = otherBlock.x - block.x;
                  const dy = otherBlock.y - block.y;
                  if (dx*dx + dy*dy < explodeRadius*explodeRadius) {
                     otherBlock.active = false;
                  }
               }
               break;
             }
           }
        }
      });

      // Update Power Drops
      s.powerDrops.forEach(drop => {
        if (!drop.active) return;
        drop.y += 2; // Fall down
        
        let dColor = "#ffffff";
        let dLetter = "?";
        if (drop.type === "multi") { dColor = "#a855f7"; dLetter = "M"; }
        if (drop.type === "rapid") { dColor = "#f59e0b"; dLetter = "R"; }
        if (drop.type === "shield") { dColor = "#3b82f6"; dLetter = "S"; }
        if (drop.type === "life") { dColor = "#ef4444"; dLetter = "♥"; }

        // Draw drop capsule
        ctx.fillStyle = dColor;
        ctx.fillRect(drop.x, drop.y, 20, 20);
        ctx.fillStyle = "#000";
        ctx.font = "bold 14px monospace";
        ctx.fillText(dLetter, drop.x + 6, drop.y + 14);

        // Check collision with player
        if (s.state === "playing") {
          const pX = s.playerX;
          const pY = CANVAS_HEIGHT - 50;
          if (drop.x > pX && drop.x < pX + 15 * PIXEL_SIZE &&
              drop.y > pY && drop.y < pY + 8 * PIXEL_SIZE) {
             drop.active = false;
             applyPowerup(drop.type);
          }
        }
        
        if (drop.y > CANVAS_HEIGHT) drop.active = false;
      });

      // Handle Dying Respawn
      if (s.state === "dying") {
        if (s.frames - s.deathTimer > 60) {
           s.state = "playing";
           s.playerX = CANVAS_WIDTH / 2;
           s.respawnInvuln = s.frames + 180; // 3 seconds of unbreakable invulnerability
        }
      } else if (s.state === "playing") {
        // Evaluate Powerup Glow
        let playerColor = "#22c55e";
        let isBlinking = false;
        
        const isExpiring = (expiryFrame: number) => {
           const remaining = expiryFrame - s.frames;
           return remaining > 0 && remaining < 120; // Last 2 seconds
        };

        if (s.powerupShield > s.frames) {
           playerColor = "#3b82f6"; // Blue shield
           if (isExpiring(s.powerupShield) && s.frames % 10 < 5) isBlinking = true;
        } else if (s.powerupMulti > s.frames) {
           playerColor = "#a855f7"; // Purple multi
           if (isExpiring(s.powerupMulti) && s.frames % 10 < 5) isBlinking = true;
        } else if (s.powerupRapid > s.frames) {
           playerColor = "#f59e0b"; // Orange rapid
           if (isExpiring(s.powerupRapid) && s.frames % 10 < 5) isBlinking = true;
        }
        
        // Unbreakable respawn invulnerability makes the ship blink white/green
        if (s.respawnInvuln > s.frames) {
           isBlinking = s.frames % 20 < 10;
           if (isBlinking) playerColor = "#ffffff";
        }
        
        if (!isBlinking || s.respawnInvuln > s.frames) {
          drawSprite(ctx, PLAYER_SPRITE, s.playerX, CANVAS_HEIGHT - 50, playerColor);
        }
      }

      // Draw Bunkers
      ctx.fillStyle = "#22c55e";
      s.bunkers.forEach(block => {
        if (block.active) {
           ctx.fillRect(block.x, block.y, PIXEL_SIZE, PIXEL_SIZE);
        }
      });

      // Update & Draw Particles
      s.particles = s.particles.filter(p => p.life < p.maxLife);
      s.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 1 - (p.life / p.maxLife);
        ctx.fillRect(p.x, p.y, 3, 3);
      });
      ctx.globalAlpha = 1.0;

      // Draw Ground
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(0, CANVAS_HEIGHT - 5, CANVAS_WIDTH, 5);

    } else if (s.state === "gameover" || s.state === "won" || s.state === "paused") {
      // Just draw the remaining state statically underneath UI
      drawSprite(ctx, PLAYER_SPRITE, s.playerX, CANVAS_HEIGHT - 50, "#22c55e");
      
      const activeAliens = s.aliens.filter(a => a.alive);
      for (const a of activeAliens) {
        let sprite = OCTO_1;
        let color = "#fbbf24";
        if (a.type === "squid") { sprite = SQUID_1; color = "#ec4899"; } 
        else if (a.type === "crab") { sprite = CRAB_1; color = "#3b82f6"; } 
        else { sprite = OCTO_1; color = "#22c55e"; }
        drawSprite(ctx, sprite, a.x, a.y, color);
      }

      ctx.fillStyle = "#22c55e";
      ctx.fillRect(0, CANVAS_HEIGHT - 5, CANVAS_WIDTH, 5);
      
      s.bunkers.forEach(block => {
        if (block.active) ctx.fillRect(block.x, block.y, PIXEL_SIZE, PIXEL_SIZE);
      });

      s.powerDrops.forEach(drop => {
        if (!drop.active) return;
        let dColor = "#ffffff";
        let dLetter = "?";
        if (drop.type === "multi") { dColor = "#a855f7"; dLetter = "M"; }
        if (drop.type === "rapid") { dColor = "#f59e0b"; dLetter = "R"; }
        if (drop.type === "shield") { dColor = "#3b82f6"; dLetter = "S"; }
        if (drop.type === "life") { dColor = "#ef4444"; dLetter = "♥"; }
        ctx.fillStyle = dColor;
        ctx.fillRect(drop.x, drop.y, 20, 20);
        ctx.fillStyle = "#000";
        ctx.font = "bold 14px monospace";
        ctx.fillText(dLetter, drop.x + 6, drop.y + 14);
      });
    }
  };

  useEffect(() => {
    let rafId: number;
    let lastTime = performance.now();
    const interval = 1000 / FPS;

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
      title="Space Invaders"
      description="Classic alien shooter. Defend the earth from the descending invasion!"
      slug="space-invaders"
      howToUse={[
        "Use Left and Right arrow keys to move your ship.",
        "Press Spacebar to shoot.",
        "Press 'P' to Pause the game.",
        "Catch colored capsules dropped by aliens for powerful upgrades!"
      ]}
      features={[
        "Level Progression System",
        "Multiple Power-Ups (Multi-Shot, Rapid Fire, Shield, Extra Life)",
        "Pixel-perfect 8-bit retro graphics",
        "Destructible Bunkers (toggleable)"
      ]}
      faqs={[
        { question: "What do the different colored capsules do?", answer: "When you destroy an alien, there's a 15% chance it will drop a capsule. Catch them for upgrades: [M] Purple = Multi-Shot, [R] Orange = Rapid Fire, [S] Blue = Invincibility Shield, and [♥] Red = Extra Life. The timer refreshes if you catch multiples!" },
        { question: "How does the level progression work?", answer: "Instead of simply winning the game, completely clearing the alien formation advances you to the next Wave. Each new wave causes the aliens to spawn lower and move progressively faster!" },
        { question: "How do I pause the game?", answer: "You can click the Pause icon in the top right of the score board, or simply press the 'P' key on your keyboard to safely halt the game at any time." },
        { question: "Can I disable the bunkers?", answer: "Yes! If you prefer an open-space challenge without the green cover blocks, you can toggle the 'Bunker Mode' switch before starting a new game." },
        { question: "What happens when a power-up expires?", answer: "Power-ups last for exactly 10 seconds. In the final 2 seconds, your ship will begin to blink rapidly, giving you a visual warning that the effect is about to wear off." }
      ]}
    >
      <div className="flex flex-col items-center gap-6 max-w-4xl mx-auto">
        <div className="w-full max-w-[800px] flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm">
          <div className="text-center flex-1">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Wave {level}</div>
            <div className="text-3xl font-black text-primary" style={{ fontFamily: "monospace" }}>{score.toString().padStart(4, '0')}</div>
          </div>
          
          <div className="flex flex-col items-center justify-center flex-1 border-l border-border pl-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold mb-2">Bunker Mode</div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={bunkersEnabled}
                onChange={() => setBunkersEnabled(!bunkersEnabled)}
                disabled={gameState === "playing" || gameState === "paused"}
              />
              <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>

          <div className="text-center flex-1 border-l border-border px-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Lives</div>
            <div className="flex gap-2 justify-center mt-1">
              {[...Array(5)].map((_, i) => (
                <Heart key={i} className={`w-8 h-8 ${i < lives ? 'text-destructive fill-destructive' : 'text-muted/30'}`} />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center border-l border-border pl-4">
            <button 
              onClick={togglePause}
              disabled={gameState === "start" || gameState === "gameover" || gameState === "won"}
              className="p-3 bg-muted rounded-xl hover:bg-muted/80 transition-colors disabled:opacity-50"
            >
              <Pause className="w-6 h-6 text-foreground" />
            </button>
          </div>
        </div>

        <div 
          className="relative rounded-2xl overflow-hidden border-4 border-[#333] bg-[#0a0a1a] shadow-[0_0_50px_rgba(34,197,94,0.15)] cursor-pointer select-none touch-none" 
          style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
          onPointerDown={(e) => {
            // Mobile/Click fast-start
            if (gameState === "start" || gameState === "gameover" || gameState === "won") {
               if (stateRef.current.state === "won") advanceLevel();
               else resetGame();
            } else if (gameState === "playing") {
               // Allow clicking to shoot
               stateRef.current.spacePressed = true;
               setTimeout(() => stateRef.current.spacePressed = false, 100);
            }
          }}
        >
          {/* Subtle CRT Overlay */}
          <div className="absolute inset-0 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9IjAuMSIvPjwvc3ZnPg==')] mix-blend-overlay opacity-30 z-10" />

          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block relative z-0"
            style={{ imageRendering: "pixelated" }}
          />

          {gameState !== "playing" && (
            <div className={`absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-20 pointer-events-none transition-opacity duration-700 ${gameState === 'start' ? '' : 'animate-in fade-in'}`}>
              <div className="bg-[#111] p-10 rounded-3xl text-center border-2 border-[#333] shadow-2xl max-w-sm w-full pointer-events-auto shadow-[0_0_30px_rgba(0,0,0,0.8)]">
                {gameState === "start" && (
                  <>
                    <h3 className="text-4xl font-black mb-4 text-[#22c55e]" style={{ fontFamily: "monospace", textShadow: "0 0 10px rgba(34,197,94,0.5)" }}>SPACE INVADERS</h3>
                    <p className="text-muted-foreground mb-8 font-bold">Use arrow keys to move.<br/>Space to shoot.</p>
                    <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-black text-black bg-[#22c55e] hover:bg-[#22c55e]/90 transition-colors shadow-[0_0_15px_rgba(34,197,94,0.4)]">
                      <Play className="w-6 h-6 fill-current" /> START GAME
                    </button>
                  </>
                )}
                {gameState === "paused" && (
                  <>
                    <h3 className="text-4xl font-black mb-4 text-white" style={{ fontFamily: "monospace" }}>PAUSED</h3>
                    <button onClick={togglePause} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-black text-black bg-white hover:bg-gray-200 transition-colors">
                      <Play className="w-6 h-6 fill-current" /> RESUME GAME
                    </button>
                    <button onClick={() => {
                        stateRef.current.showUI = false;
                        stateRef.current.state = "start";
                        setGameState("start");
                    }} className="w-full flex items-center justify-center gap-2 py-4 mt-4 rounded-xl font-bold text-white bg-destructive hover:bg-destructive/90 transition-colors">
                      END GAME
                    </button>
                  </>
                )}
                {gameState === "gameover" && (
                  <div className="flex flex-col items-center">
                    <div className="animate-in zoom-in fade-in duration-500" style={{ animationDelay: "200ms", animationFillMode: "both" }}>
                      <Skull className="w-16 h-16 text-destructive mb-4 mx-auto drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
                      <h3 className="text-4xl font-black mb-2 text-destructive" style={{ fontFamily: "monospace" }}>GAME OVER</h3>
                    </div>
                    
                    <div className="animate-in slide-in-from-bottom-4 fade-in duration-500 w-full" style={{ animationDelay: "800ms", animationFillMode: "both" }}>
                      <div className="bg-black/50 rounded-xl p-4 mb-6 mt-4 border border-[#333]">
                        <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Final Score - Wave {level}</p>
                        <p className="text-4xl font-black text-primary" style={{ fontFamily: "monospace" }}>{score.toString().padStart(4, '0')}</p>
                      </div>
                      <button onClick={resetGame} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white bg-primary transition-colors hover:bg-primary/90 shadow-lg">
                        <RotateCcw className="w-5 h-5" /> Try Again
                      </button>
                    </div>
                  </div>
                )}
                {gameState === "won" && (
                  <div className="flex flex-col items-center">
                    <div className="animate-in zoom-in fade-in duration-500" style={{ animationDelay: "200ms", animationFillMode: "both" }}>
                      <CirclePower className="w-16 h-16 text-success mb-4 mx-auto drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                      <h3 className="text-4xl font-black mb-2 text-success" style={{ fontFamily: "monospace", textShadow: "0 0 15px rgba(34,197,94,0.5)" }}>WAVE {level} CLEARED!</h3>
                    </div>
                    
                    <div className="animate-in slide-in-from-bottom-4 fade-in duration-500 w-full" style={{ animationDelay: "800ms", animationFillMode: "both" }}>
                      <div className="bg-black/50 rounded-xl p-4 mb-6 mt-4 border border-[#333]">
                        <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Current Score</p>
                        <p className="text-4xl font-black text-success" style={{ fontFamily: "monospace" }}>{score.toString().padStart(4, '0')}</p>
                      </div>
                      <button onClick={advanceLevel} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-black bg-success transition-colors hover:bg-success/90 shadow-[0_0_15px_rgba(34,197,94,0.4)]">
                        <Play className="w-6 h-6 fill-current" /> Start Wave {level + 1}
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
