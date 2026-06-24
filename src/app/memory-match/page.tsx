"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import ShareButton from "@/components/ShareButton";
import { tools, getRelatedTools } from "@/lib/tools";
import confetti from "canvas-confetti";
import { 
  Rocket, Gem, Trophy, Crown, Star, Heart, Sun, Zap, Flame, Sword, Shield, Gift,
  Cat, Dog, Bird, Rabbit, Snail, Bug, Fish, Rat, Turtle, PawPrint,
  Apple, Banana, Cherry, Carrot, Pizza, Coffee, Cake, IceCream, Croissant, Beer,
  Cpu, Monitor, Smartphone, Laptop, Mouse, Keyboard, Headphones, Speaker, Gamepad2, Printer, HardDrive,
  RotateCcw, Sparkles, LayoutGrid, Clock, Info, Brain, Footprints, ChevronLeft,
  ChevronDown, Volume2, VolumeX, Music, Award
} from "lucide-react";

// Themes for icon content
const ICON_THEMES = {
  Epic: [Rocket, Gem, Trophy, Crown, Star, Heart, Sun, Zap, Flame, Sword, Shield, Gift],
  Animals: [Cat, Dog, Bird, Rabbit, Snail, Bug, Fish, Rat, Turtle, PawPrint],
  Food: [Apple, Banana, Cherry, Carrot, Pizza, Coffee, Cake, IceCream, Croissant, Beer],
  Tech: [Cpu, Monitor, Smartphone, Laptop, Mouse, Keyboard, Headphones, Speaker, Gamepad2, Printer, HardDrive]
};

type Theme = keyof typeof ICON_THEMES | "Mix";
type Difficulty = "Easy" | "Medium" | "Hard";

interface CardData {
  id: string;
  iconIndex: number;
  isFlipped: boolean;
  isMatched: boolean;
  Component: any;
}

interface ThemeStyle {
  name: string;
  bgClass: string;
  cardBackGradient: string;
  cardBackBorder: string;
  cardFrontBg: string;
  cardFrontBorder: string;
  cardIconColor: string;
  cardMatchedBg: string;
  cardMatchedBorder: string;
  cardMatchedIconColor: string;
  accentText: string;
  accentBg: string;
}

const BOARD_THEMES: Record<string, ThemeStyle> = {
  cyberpunk: {
    name: "Cyberpunk Neon",
    bgClass: "bg-zinc-950 text-zinc-100",
    cardBackGradient: "from-cyan-500 to-emerald-600",
    cardBackBorder: "border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]",
    cardFrontBg: "bg-zinc-900 border-zinc-800",
    cardFrontBorder: "border-zinc-800/80",
    cardIconColor: "text-cyan-400",
    cardMatchedBg: "bg-cyan-950/40",
    cardMatchedBorder: "border-cyan-500/60 shadow-[inset_0_0_15px_rgba(6,182,212,0.15)]",
    cardMatchedIconColor: "text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]",
    accentText: "text-cyan-400",
    accentBg: "bg-cyan-500/10",
  },
  vaporwave: {
    name: "Vaporwave Sunset",
    bgClass: "bg-slate-900 text-pink-100",
    cardBackGradient: "from-pink-400 to-indigo-500",
    cardBackBorder: "border-pink-300/40 shadow-[0_0_15px_rgba(236,72,153,0.3)]",
    cardFrontBg: "bg-indigo-950/60 border-indigo-900/40",
    cardFrontBorder: "border-indigo-800/40",
    cardIconColor: "text-pink-400",
    cardMatchedBg: "bg-pink-950/30",
    cardMatchedBorder: "border-pink-500/60 shadow-[inset_0_0_15px_rgba(236,72,153,0.15)]",
    cardMatchedIconColor: "text-pink-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.6)]",
    accentText: "text-pink-400",
    accentBg: "bg-pink-500/10",
  },
  casino: {
    name: "Casino Emerald",
    bgClass: "bg-emerald-950 text-emerald-50",
    cardBackGradient: "from-amber-400 to-red-600",
    cardBackBorder: "border-amber-400/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]",
    cardFrontBg: "bg-emerald-900/40 border-emerald-800/40",
    cardFrontBorder: "border-emerald-800/50",
    cardIconColor: "text-amber-400",
    cardMatchedBg: "bg-amber-950/30",
    cardMatchedBorder: "border-amber-500/60 shadow-[inset_0_0_15px_rgba(245,158,11,0.15)]",
    cardMatchedIconColor: "text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]",
    accentText: "text-amber-400",
    accentBg: "bg-amber-500/10",
  },
  midnight: {
    name: "Midnight Mono",
    bgClass: "bg-zinc-950 text-zinc-100",
    cardBackGradient: "from-zinc-700 to-zinc-900",
    cardBackBorder: "border-zinc-600/50",
    cardFrontBg: "bg-zinc-900 border-zinc-800",
    cardFrontBorder: "border-zinc-800",
    cardIconColor: "text-zinc-400",
    cardMatchedBg: "bg-zinc-800/30",
    cardMatchedBorder: "border-zinc-500/50 shadow-[inset_0_0_15px_rgba(255,255,255,0.05)]",
    cardMatchedIconColor: "text-zinc-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]",
    accentText: "text-zinc-400",
    accentBg: "bg-zinc-800/50",
  }
};

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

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

  playCardFlip() {
    this.playOscillator(550, 750, 0.05, "sine", 0.12);
  }

  playMatchSuccess() {
    try {
      this.init();
      if (this.muted || !this.ctx) return;
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playOscillator(freq, freq, 0.12, "sine", 0.08);
        }, idx * 40);
      });
    } catch (_) {}
  }

  playMatchFailure() {
    this.playOscillator(160, 110, 0.25, "sawtooth", 0.1);
  }

  playWin() {
    try {
      this.init();
      if (this.muted || !this.ctx) return;
      const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playOscillator(freq, freq, 0.14, "sine", 0.08);
        }, idx * 70);
      });
    } catch (_) {}
  }
}

export default function MemoryMatchDashboard() {
  const [difficulty, setDifficulty] = useState<Difficulty>("Easy");
  const [theme, setTheme] = useState<Theme>("Mix");
  const [activeThemeName, setActiveThemeName] = useState<keyof typeof BOARD_THEMES>("cyberpunk");
  const [sfxMuted, setSfxMuted] = useState(false);
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [totalPairs, setTotalPairs] = useState(0);
  
  const [isChecking, setIsChecking] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [isNewHighScore, setIsNewHighScore] = useState(false);

  // Timer state
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Best Scores state
  const [bestScores, setBestScores] = useState<Record<Difficulty, { moves: number; time: number } | null>>({
    Easy: null,
    Medium: null,
    Hard: null
  });

  // Sound Engine Refs
  const audioEngineRef = useRef<AudioEngine | null>(null);
  if (!audioEngineRef.current) {
    audioEngineRef.current = new AudioEngine();
  }

  // Load High Scores
  useEffect(() => {
    const saved = localStorage.getItem("memory_match_best_scores");
    if (saved) {
      try {
        setBestScores(JSON.parse(saved));
      } catch (_) {}
    }
  }, []);

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isWon) {
      interval = setInterval(() => {
        setElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isWon]);

  // Initialize Game
  useEffect(() => {
    initializeGame(difficulty, theme);
  }, [difficulty, theme]);

  const initializeGame = (diff: Difficulty, selectedTheme: Theme) => {
    audioEngineRef.current?.init();
    let pairs = 6;
    if (diff === "Medium") pairs = 8;
    if (diff === "Hard") pairs = 10;
    setTotalPairs(pairs);

    let availableIcons: any[] = [];
    if (selectedTheme === "Mix") {
      availableIcons = [...ICON_THEMES.Epic, ...ICON_THEMES.Animals, ...ICON_THEMES.Food, ...ICON_THEMES.Tech];
    } else {
      availableIcons = [...ICON_THEMES[selectedTheme]];
    }

    const shuffledIcons = availableIcons.sort(() => 0.5 - Math.random());
    const selectedIconIndices = shuffledIcons.slice(0, pairs);

    // Create cards (2 of each)
    const newCards: CardData[] = [];
    selectedIconIndices.forEach((iconComponent, idx) => {
      newCards.push({ id: `A-${idx}`, iconIndex: idx, isFlipped: false, isMatched: false, Component: iconComponent });
      newCards.push({ id: `B-${idx}`, iconIndex: idx, isFlipped: false, isMatched: false, Component: iconComponent });
    });

    newCards.sort(() => 0.5 - Math.random());

    setCards(newCards);
    setFlippedIds([]);
    setMoves(0);
    setMatchedPairs(0);
    setIsWon(false);
    setIsChecking(false);
    setElapsed(0);
    setIsPlaying(false);
    setIsNewHighScore(false);
  };

  const handleCardClick = (id: string) => {
    if (isChecking || isWon) return;
    if (!isPlaying) setIsPlaying(true);
    
    const card = cards.find(c => c.id === id);
    if (!card || card.isFlipped || card.isMatched) return;

    audioEngineRef.current?.playCardFlip();

    // Flip the card
    const newCards = cards.map(c => c.id === id ? { ...c, isFlipped: true } : c);
    setCards(newCards);
    
    const newFlippedIds = [...flippedIds, id];
    setFlippedIds(newFlippedIds);

    // If two cards are flipped, check for match
    if (newFlippedIds.length === 2) {
      setIsChecking(true);
      setMoves(m => m + 1);
      
      const card1 = newCards.find(c => c.id === newFlippedIds[0])!;
      const card2 = newCards.find(c => c.id === newFlippedIds[1])!;

      if (card1.iconIndex === card2.iconIndex) {
        // Match!
        audioEngineRef.current?.playMatchSuccess();
        setTimeout(() => {
          const updatedCards = newCards.map(c => 
            c.id === card1.id || c.id === card2.id ? { ...c, isMatched: true } : c
          );
          setCards(updatedCards);
          setFlippedIds([]);
          const nextPairs = matchedPairs + 1;
          setMatchedPairs(nextPairs);
          setIsChecking(false);
          checkWinState(updatedCards, nextPairs);
        }, 300);
      } else {
        // No match
        setTimeout(() => {
          audioEngineRef.current?.playMatchFailure();
          setCards(prev => prev.map(c => 
            c.id === card1.id || c.id === card2.id ? { ...c, isFlipped: false } : c
          ));
          setFlippedIds([]);
          setIsChecking(false);
        }, 800);
      }
    }
  };

  const checkWinState = (currentCards: CardData[], pairs: number) => {
    if (currentCards.every(c => c.isMatched)) {
      setIsWon(true);
      setIsPlaying(false);
      audioEngineRef.current?.playWin();
      
      // Spray Confetti
      try {
        confetti({ particleCount: 90, spread: 60, origin: { y: 0.6 } });
        setTimeout(() => {
          confetti({ particleCount: 50, spread: 80, origin: { y: 0.6 } });
        }, 200);
      } catch (_) {}

      // High Score check
      const currentBest = bestScores[difficulty];
      const nextMoves = moves + 1; // including last match move
      const isNewBest = !currentBest || nextMoves < currentBest.moves || (nextMoves === currentBest.moves && elapsed < currentBest.time);

      if (isNewBest) {
        const updated = {
          ...bestScores,
          [difficulty]: { moves: nextMoves, time: elapsed }
        };
        setBestScores(updated);
        localStorage.setItem("memory_match_best_scores", JSON.stringify(updated));
        setIsNewHighScore(true);
      }
    }
  };

  const handleMuteToggle = () => {
    const muted = !sfxMuted;
    setSfxMuted(muted);
    if (audioEngineRef.current) {
      audioEngineRef.current.muted = muted;
    }
  };

  const getGridCols = () => {
    if (difficulty === "Easy") return "grid-cols-3 sm:grid-cols-4";
    if (difficulty === "Medium") return "grid-cols-4";
    return "grid-cols-4 sm:grid-cols-5";
  };

  const getGridMaxWidth = () => {
    if (difficulty === "Easy") return "max-w-md";
    if (difficulty === "Medium") return "max-w-lg";
    return "max-w-xl";
  };

  const progressPercentage = totalPairs > 0 ? (matchedPairs / totalPairs) * 100 : 0;
  const activeBoardTheme = BOARD_THEMES[activeThemeName];
  const related = getRelatedTools("memory-match", 4);

  return (
    <div className={`min-h-screen ${activeBoardTheme.bgClass} font-sans selection:bg-emerald-500/30 flex flex-col items-center pb-20 transition-colors duration-300`}>
      
      {/* Top Header Bar */}
      <header className="w-full max-w-[1400px] mx-auto p-4 flex flex-col lg:flex-row items-center justify-between gap-6">
        
        {/* Left: Logo & Back */}
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <Link href="/" className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center hover:bg-zinc-800 transition-colors">
            <ChevronLeft className="w-6 h-6 text-cyan-400" />
          </Link>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-500/10 rounded-full flex items-center justify-center">
              <Brain className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">Pairs Matched</p>
              <p className="text-2xl font-black text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.3)] leading-none">{matchedPairs} / {totalPairs}</p>
            </div>
          </div>
        </div>

        {/* Center: Title */}
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
          <h1 className="text-3xl lg:text-4xl font-black tracking-widest uppercase text-center">
            <span className="text-zinc-100">Memory</span> <span className="text-cyan-400 drop-shadow-[0_0_15px_rgba(6,182,212,0.6)]">Match</span>
          </h1>
          <Sparkles className="w-6 h-6 text-emerald-400" />
        </div>

        {/* Right: Moves & Reset */}
        <div className="flex items-center gap-4 w-full lg:w-auto justify-end">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/10 rounded-full flex items-center justify-center">
              <Footprints className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">Moves</p>
              <p className="text-2xl font-black text-blue-400 drop-shadow-[0_0_10px_rgba(96,165,250,0.3)] leading-none">{moves}</p>
            </div>
          </div>
          
          <button 
            onClick={() => initializeGame(difficulty, theme)}
            className="h-14 px-6 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center gap-2 hover:bg-zinc-800 transition-colors font-bold text-zinc-300 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>

      </header>

      {/* Main Content Dashboard */}
      <main className="w-full max-w-[1400px] mx-auto p-4 flex flex-col xl:flex-row gap-6 items-stretch">
        
        {/* Left Sidebar (Controls) */}
        <aside className="w-full xl:w-72 flex flex-col gap-6">
          
          {/* Card Icon Deck Theme */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-zinc-500 block uppercase px-2 mb-1 tracking-wider">Icon Categories</span>
            {(["Mix", "Epic", "Animals", "Food", "Tech"] as const).map(t => {
              const isActive = theme === t;
              return (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`relative w-full h-14 rounded-xl flex items-center px-4 font-bold tracking-wide transition-all cursor-pointer ${
                    isActive 
                      ? "bg-zinc-800 text-cyan-400 border border-zinc-700 shadow-lg" 
                      : "bg-zinc-950 text-zinc-500 border border-transparent hover:text-zinc-300 hover:bg-zinc-900"
                  }`}
                >
                  {t === "Mix" && <LayoutGrid className="w-5 h-5 mr-3" />}
                  {t === "Epic" && <Star className="w-5 h-5 mr-3" />}
                  {t === "Animals" && <PawPrint className="w-5 h-5 mr-3" />}
                  {t === "Food" && <Coffee className="w-5 h-5 mr-3" />}
                  {t === "Tech" && <Monitor className="w-5 h-5 mr-3" />}
                  
                  <span className="uppercase text-xs">{t}</span>

                  {isActive && (
                    <div className="absolute right-4 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,1)]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Grid Difficulty */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-zinc-500 block uppercase px-2 mb-1 tracking-wider">Grid Size</span>
            {(["Easy", "Medium", "Hard"] as const).map((d, i) => {
              const isActive = difficulty === d;
              const bars = Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className={`w-1 rounded-full ${idx <= i ? (isActive ? 'bg-cyan-400' : 'bg-zinc-500') : 'bg-zinc-800'} ${idx === 0 ? 'h-2' : idx === 1 ? 'h-3' : 'h-4'}`} />
              ));

              return (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`relative w-full h-14 rounded-xl flex items-center justify-between px-4 font-bold tracking-wide transition-all cursor-pointer ${
                    isActive 
                      ? "bg-zinc-800 text-cyan-400 border border-zinc-700 shadow-lg" 
                      : "bg-zinc-950 text-zinc-500 border border-transparent hover:text-zinc-300 hover:bg-zinc-900"
                  }`}
                >
                  <span className="uppercase text-xs">{d}</span>
                  <div className="flex items-end gap-1 pb-1">
                    {bars}
                  </div>
                </button>
              );
            })}
          </div>

        </aside>

        {/* Center Panel (Game Board) */}
        <section className="flex-1 bg-zinc-900 border border-zinc-800 rounded-3xl p-6 lg:p-10 flex flex-col items-center justify-center relative min-h-[500px]">
          
          <div className={`grid gap-3 sm:gap-4 w-full ${getGridCols()} ${getGridMaxWidth()}`}>
            {cards.map(card => {
              const IconComponent = card.Component;
              const isFaceUp = card.isFlipped || card.isMatched;

              return (
                <div 
                  key={card.id}
                  onClick={() => handleCardClick(card.id)}
                  className="aspect-[3/4] cursor-pointer group relative"
                  style={{ perspective: 1000 }}
                >
                  <motion.div
                    animate={{ rotateY: isFaceUp ? 180 : 0 }}
                    transition={{ duration: 0.45, type: "spring", bounce: 0.3 }}
                    style={{ transformStyle: "preserve-3d" }}
                    className="relative w-full h-full"
                  >
                    {/* Face Down */}
                    <div 
                      style={{ backfaceVisibility: "hidden" }}
                      className={`absolute inset-0 bg-gradient-to-br ${activeBoardTheme.cardBackGradient} rounded-2xl border ${activeBoardTheme.cardBackBorder} flex items-center justify-center group-hover:scale-103 transition-transform`}
                    >
                      <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-white/50" />
                    </div>

                    {/* Face Up */}
                    <div 
                      style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                      className={`absolute inset-0 rounded-2xl border flex items-center justify-center transition-all duration-300
                        ${card.isMatched 
                          ? activeBoardTheme.cardMatchedBg + ' ' + activeBoardTheme.cardMatchedBorder 
                          : activeBoardTheme.cardFrontBg + ' ' + activeBoardTheme.cardFrontBorder
                        }
                      `}
                    >
                      <IconComponent className={`w-10 h-10 sm:w-12 sm:h-12 transition-colors duration-300
                        ${card.isMatched ? activeBoardTheme.cardMatchedIconColor : activeBoardTheme.cardIconColor}
                      `} />
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Victory Overlay Screen */}
          <AnimatePresence>
            {isWon && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md rounded-3xl p-4"
              >
                <motion.div 
                  initial={{ y: 50, scale: 0.9 }}
                  animate={{ y: 0, scale: 1 }}
                  transition={{ type: "spring", bounce: 0.4 }}
                  className="bg-zinc-900 p-8 rounded-[2.5rem] text-center border border-zinc-800 shadow-2xl max-w-sm w-full relative overflow-hidden"
                >
                  <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-cyan-500/20">
                    <Trophy className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                  </div>

                  <h2 className="text-3xl font-black text-zinc-100 mb-1 uppercase tracking-widest font-mono">VICTORY!</h2>
                  
                  {isNewHighScore && (
                    <div className="inline-block bg-yellow-500/15 border border-yellow-500/30 rounded-full px-3.5 py-1 text-[10px] font-black text-yellow-400 uppercase tracking-wider mb-4 animate-pulse">
                      ★ NEW BEST RECORD ★
                    </div>
                  )}

                  <p className="text-xs text-zinc-400 mb-6 font-mono leading-relaxed">
                    Finished in <span className="text-cyan-400 font-bold">{formatTime(elapsed)}</span> with <span className="text-emerald-400 font-bold">{moves}</span> moves.
                  </p>
                  
                  <button 
                    onClick={() => initializeGame(difficulty, theme)}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white w-full py-4 rounded-xl font-bold uppercase tracking-wider shadow-lg shadow-cyan-600/10 transition-colors flex items-center justify-center gap-3 cursor-pointer"
                  >
                    Play Again
                    <RotateCcw className="w-4 h-4 text-white" />
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </section>

        {/* Right Sidebar (Stats & Settings) */}
        <aside className="w-full xl:w-80 flex flex-col gap-6">
          
          {/* Timer Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">Time</p>
              <p className="text-3xl font-black text-purple-400 drop-shadow-[0_0_10px_rgba(168,85,247,0.4)] tracking-wider font-mono">
                {formatTime(elapsed)}
              </p>
            </div>
          </div>

          {/* Progress Bar Card */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex justify-between items-end font-mono">
              <p className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">Progress</p>
              <p className="text-xl font-black text-cyan-400 drop-shadow-[0_0_10px_rgba(6,182,212,0.4)]">
                {Math.round(progressPercentage)}%
              </p>
            </div>
            <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden shadow-inner border border-zinc-800/80">
              <motion.div 
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* Board Themes Select */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-zinc-500 block uppercase px-2 mb-1 tracking-wider">Board Theme</span>
            {Object.entries(BOARD_THEMES).map(([key, t]) => (
              <button
                key={key}
                onClick={() => setActiveThemeName(key as keyof typeof BOARD_THEMES)}
                className={`flex items-center justify-between text-left text-xs font-semibold p-2.5 rounded-xl transition-all border cursor-pointer ${
                  activeThemeName === key
                    ? "bg-zinc-800 text-zinc-100 border-zinc-700 shadow-md"
                    : "bg-zinc-950 text-zinc-500 border-zinc-900/60 hover:text-zinc-400 hover:border-zinc-800"
                }`}
              >
                <span>{t.name}</span>
                <span className="w-2.5 h-2.5 rounded-full inline-block bg-gradient-to-r from-cyan-400 to-emerald-500" />
              </button>
            ))}
          </div>

          {/* Audio controls */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-zinc-500 block uppercase px-2 mb-1 tracking-wider">Audio Settings</span>
            <button
              onClick={handleMuteToggle}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                sfxMuted 
                  ? "border-red-900/50 bg-red-950/20 text-red-400 hover:bg-red-950/40" 
                  : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
              {sfxMuted ? "Sound Effects: Muted" : "Sound Effects: Active"}
            </button>
          </div>

          {/* Personal Record Tracker */}
          <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 mt-auto">
            <span className="text-[10px] font-bold text-zinc-600 block uppercase tracking-wider">Best Record ({difficulty})</span>
            {bestScores[difficulty] ? (
              <div className="flex items-center justify-between mt-2 font-mono text-xs text-zinc-300">
                <span>Moves: <strong className="text-cyan-400">{bestScores[difficulty]?.moves}</strong></span>
                <span>Time: <strong className="text-purple-400">{formatTime(bestScores[difficulty]?.time || 0)}</strong></span>
              </div>
            ) : (
              <p className="text-[10px] text-zinc-600 italic mt-2">No best record tally.</p>
            )}
          </div>

        </aside>

      </main>

      {/* Structured SEO Block & Sidebar Layout Grid */}
      <section className="relative z-10 w-full max-w-[1200px] mx-auto px-4 pb-24 mt-20">
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            
            {/* Left Columns: SEO Content */}
            <div className="lg:col-span-2 space-y-8">
               
               {/* How to Play */}
               <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] p-8 shadow-sm">
                  <h2 className="text-2xl font-black text-zinc-100 mb-8 font-mono">How to Play</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-y-10 gap-x-4">
                     {[
                       { step: 1, title: "Choose Category", desc: "Select a custom category tab (Tech, Animals, Food, Epic) or choose Mix." },
                       { step: 2, title: "Select Difficulty", desc: "Scale the grid from Easy (6 pairs) to Hard (10 pairs) depending on your choice." },
                       { step: 3, title: "Flip First Card", desc: "Click or tap on any card to flip it face up and reveal its illustration icon." },
                       { step: 4, title: "Find Matching Card", desc: "Flip a second card. If they match, they remain open. If not, they flip back." },
                       { step: 5, title: "Minimize Move Counts", desc: "Memorize card locations to complete the puzzle in the fewest moves possible." },
                       { step: 6, title: "Claim Best Records", desc: "Beat your previous speedrun records and trigger victory confetti sprays!" }
                     ].map((item) => (
                       <div key={item.step} className="flex flex-col items-center text-center">
                          <div className="w-11 h-11 rounded-full bg-cyan-600 text-white flex items-center justify-center font-black text-base mb-4 shadow-[0_4px_12px_rgba(6,182,212,0.3)] font-mono">
                            {item.step}
                          </div>
                          <h4 className="font-bold text-zinc-100 text-xs mb-2 leading-none">{item.title}</h4>
                          <p className="text-[11px] text-zinc-500 leading-relaxed px-2">{item.desc}</p>
                       </div>
                     ))}
                  </div>
               </div>

               {/* Features Block */}
               <div className="grid md:grid-cols-2 gap-8">
                  
                  {/* Game Features */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] p-8">
                     <h2 className="text-2xl font-black text-zinc-100 mb-6 font-mono">Features</h2>
                     <ul className="space-y-4">
                        {[
                          "Tactile flip spring card micro-animations",
                          "4 Icon Theme categories + Mix category support",
                          "4 Neon Board layout styling presets",
                          "Procedural sound effects chimes (Web Audio API)",
                          "Personal best record tracker tally",
                          "Canvas confetti victory celebrations"
                        ].map((feature, i) => (
                          <li key={i} className="flex items-start gap-3">
                             <svg className="w-4 h-4 text-emerald-400 shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                             <span className="text-xs font-semibold text-zinc-400 leading-tight">{feature}</span>
                          </li>
                        ))}
                     </ul>
                  </div>

                  {/* Why Play */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] p-8 bg-gradient-to-br from-zinc-900 to-cyan-950/10">
                     <h2 className="text-lg font-bold text-zinc-100 mb-4 flex items-center gap-2.5 font-mono">
                       <Sparkles className="w-5 h-5 text-yellow-500" />
                       Why Play Memory Match?
                     </h2>
                     <p className="text-xs text-zinc-400 leading-relaxed">
                       Short-term memory puzzles are scientifically proven to exercise patterns recognition, improve visual focus, and boost cognitive health. By playing just 5-10 minutes daily, you train your brain to isolate shapes and retain positions, making it a great casual mind workout for all ages.
                     </p>
                  </div>
               </div>

               {/* FAQs Accordion */}
               <div>
                  <h2 className="text-2xl font-bold text-zinc-100 mb-6 mt-8 font-mono">Frequently Asked Questions</h2>
                  <div className="space-y-4">
                    {[
                      { q: "What are the rules of Memory Match?", a: "Tap a card to flip it over and reveal its icon. Then, tap a second card to try and find its matching pair. If they match, they remain open. If they don't, they flip back face down. Clear all pairs to win." },
                      { q: "Does playing card matching games benefit cognitive health?", a: "Yes, visual memory-matching games exercise short-term memory structures, improve spatial recall, and boost quick recognition reflexes." },
                      { q: "How is the speedrun record tracked?", a: "Your shortest elapsed time and lowest moves count are saved separately for each difficulty (Easy, Medium, Hard) inside your browser's local storage. Replaying the game lets you challenge and beat your best records." },
                      { q: "Is this game appropriate for all ages?", a: "Absolutely. Memory Match is fully hand-curated, safe for work, family-friendly, and perfect for school activities or cognitive exercise breaks." }
                    ].map((faq, i) => (
                       <details key={i} className="group bg-zinc-900 border border-zinc-800 rounded-2xl p-6 [&_summary::-webkit-details-marker]:hidden">
                          <summary className="flex items-center justify-between cursor-pointer font-bold text-zinc-100 text-sm">
                             {faq.q}
                             <span className="transition group-open:rotate-180 text-zinc-500">
                                <svg fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24" width="20"><polyline points="6 9 12 15 18 9"/></svg>
                             </span>
                          </summary>
                          <p className="text-zinc-400 mt-4 text-xs leading-relaxed">
                             {faq.a}
                          </p>
                       </details>
                    ))}
                  </div>
               </div>

            </div>

            {/* Right Column: Sidebar */}
            <div className="lg:col-span-1 self-start sticky top-24 space-y-8">
               
               {/* Share Button Block */}
               <div>
                  <h2 className="text-lg font-bold text-zinc-100 mb-4 font-mono">Share Puzzle</h2>
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
                     <ShareButton title="Memory Match Game" />
                  </div>
               </div>

               {/* Related Tools */}
               <div>
                  <h3 className="text-sm font-bold text-zinc-100 mb-4 px-1 font-mono">Related Games</h3>
                  <div className="space-y-3">
                     {related.map(tool => (
                        <Link 
                          key={tool.slug} 
                          href={`/${tool.slug}`} 
                          className="flex items-center gap-4 p-4 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-sm hover:border-cyan-500/50 hover:shadow-md transition-all group no-underline"
                        >
                           <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-950 text-cyan-400 group-hover:scale-110 transition-transform">
                             <span className="text-xl leading-none">{tool.icon}</span>
                           </span>
                           <span className="font-bold text-xs text-zinc-300 group-hover:text-cyan-400 transition-colors">{tool.name}</span>
                        </Link>
                     ))}
                  </div>
               </div>

            </div>

         </div>
      </section>

    </div>
  );
}
