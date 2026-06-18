"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Rocket, Gem, Trophy, Crown, Star, Heart, Sun, Zap, Flame, Sword, Shield, Gift,
  Cat, Dog, Bird, Rabbit, Snail, Bug, Fish, Rat, Turtle, PawPrint,
  Apple, Banana, Cherry, Carrot, Pizza, Coffee, Cake, IceCream, Croissant, Beer,
  Cpu, Monitor, Smartphone, Laptop, Mouse, Keyboard, Headphones, Speaker, Gamepad2, Printer, HardDrive,
  RotateCcw, Sparkles, LayoutGrid, Clock, Info, Brain, Footprints, ChevronLeft,
  ChevronDown
} from "lucide-react";

const THEMES = {
  Epic: [Rocket, Gem, Trophy, Crown, Star, Heart, Sun, Zap, Flame, Sword, Shield, Gift],
  Animals: [Cat, Dog, Bird, Rabbit, Snail, Bug, Fish, Rat, Turtle, PawPrint],
  Food: [Apple, Banana, Cherry, Carrot, Pizza, Coffee, Cake, IceCream, Croissant, Beer],
  Tech: [Cpu, Monitor, Smartphone, Laptop, Mouse, Keyboard, Headphones, Speaker, Gamepad2, Printer, HardDrive]
};

type Theme = keyof typeof THEMES | "Mix";
type Difficulty = "Easy" | "Medium" | "Hard";

type CardData = {
  id: string;
  iconIndex: number;
  isFlipped: boolean;
  isMatched: boolean;
  Component: any;
};

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const FAQS = [
  {
    question: "What are the rules of Memory Match?",
    answer: "The rules are simple: tap a card to flip it over and reveal its icon. Then, tap a second card to try and find its matching pair. If the icons match, the cards stay face-up. If they don't, they will flip back over. Your goal is to find all the matching pairs in the fewest moves possible."
  },
  {
    question: "Does playing memory games improve brain health?",
    answer: "Yes! Engaging in memory-matching puzzles exercises your short-term memory, improves focus, and trains visual recognition. Playing consistently can help keep your cognitive abilities sharp."
  },
  {
    question: "How is the score calculated?",
    answer: "There is no strict numerical score. Your goal is to complete the puzzle in the shortest amount of Time and with the fewest Moves. Try challenging yourself on 'Hard' mode to test your limits!"
  },
  {
    question: "Can I change the images on the cards?",
    answer: "Yes, use the Theme Selector on the left side of the dashboard. You can choose between Epic (Good Things), Animals, Food, Tech, or a Mix of everything."
  }
];

export default function MemoryMatchDashboard() {
  const [difficulty, setDifficulty] = useState<Difficulty>("Easy");
  const [theme, setTheme] = useState<Theme>("Mix");
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [totalPairs, setTotalPairs] = useState(0);
  
  const [isChecking, setIsChecking] = useState(false);
  const [isWon, setIsWon] = useState(false);

  // Timer state
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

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
    let pairs = 6;
    if (diff === "Medium") pairs = 8;
    if (diff === "Hard") pairs = 10;
    setTotalPairs(pairs);

    let availableIcons: any[] = [];
    if (selectedTheme === "Mix") {
      availableIcons = [...THEMES.Epic, ...THEMES.Animals, ...THEMES.Food, ...THEMES.Tech];
    } else {
      availableIcons = [...THEMES[selectedTheme]];
    }

    // Select random icons for this game
    const shuffledIcons = availableIcons.sort(() => 0.5 - Math.random());
    const selectedIconIndices = shuffledIcons.slice(0, pairs).map(icon => icon);

    // Create cards (2 of each)
    const newCards: CardData[] = [];
    selectedIconIndices.forEach((iconComponent, idx) => {
      newCards.push({ id: `A-${idx}`, iconIndex: idx, isFlipped: false, isMatched: false, Component: iconComponent });
      newCards.push({ id: `B-${idx}`, iconIndex: idx, isFlipped: false, isMatched: false, Component: iconComponent });
    });

    // Shuffle cards
    newCards.sort(() => 0.5 - Math.random());

    setCards(newCards);
    setFlippedIds([]);
    setMoves(0);
    setMatchedPairs(0);
    setIsWon(false);
    setIsChecking(false);
    setElapsed(0);
    setIsPlaying(false);
  };

  const handleCardClick = (id: string) => {
    if (isChecking) return;
    if (!isPlaying) setIsPlaying(true);
    
    const card = cards.find(c => c.id === id);
    if (!card || card.isFlipped || card.isMatched) return;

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
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === card1.id || c.id === card2.id ? { ...c, isMatched: true } : c
          ));
          setFlippedIds([]);
          setMatchedPairs(p => p + 1);
          setIsChecking(false);
          checkWinState(newCards.map(c => c.id === card1.id || c.id === card2.id ? { ...c, isMatched: true } : c));
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === card1.id || c.id === card2.id ? { ...c, isFlipped: false } : c
          ));
          setFlippedIds([]);
          setIsChecking(false);
        }, 1000);
      }
    }
  };

  const checkWinState = (currentCards: CardData[]) => {
    if (currentCards.every(c => c.isMatched)) {
      setIsWon(true);
      setIsPlaying(false);
    }
  };

  const getGridCols = () => {
    if (difficulty === "Easy") return "grid-cols-3 sm:grid-cols-4";
    if (difficulty === "Medium") return "grid-cols-4";
    return "grid-cols-4 sm:grid-cols-5"; // Hard
  };

  const getGridMaxWidth = () => {
    if (difficulty === "Easy") return "max-w-md";
    if (difficulty === "Medium") return "max-w-lg";
    return "max-w-xl"; // Hard
  };

  const progressPercentage = totalPairs > 0 ? (matchedPairs / totalPairs) * 100 : 0;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#0A0E17] text-zinc-900 dark:text-white font-sans selection:bg-emerald-500/30 flex flex-col items-center pb-20 transition-colors duration-300">
      
      {/* Top Header Bar */}
      <header className="w-full max-w-[1400px] mx-auto p-4 flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Left: Logo & Back */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <Link href="/" className="w-12 h-12 bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 rounded-xl flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors shadow-sm dark:shadow-none">
            <ChevronLeft className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </Link>
          <div className="bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-xl px-4 py-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-500/10 rounded-full flex items-center justify-center">
              <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold tracking-widest uppercase">Pairs Matched</p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 drop-shadow-sm dark:drop-shadow-[0_0_10px_rgba(52,211,153,0.5)] leading-none">{matchedPairs}</p>
            </div>
          </div>
        </div>

        {/* Center: Title */}
        <div className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          <h1 className="text-3xl md:text-4xl font-black tracking-widest uppercase">
            <span className="text-zinc-900 dark:text-white">Memory</span> <span className="text-emerald-600 dark:text-emerald-400 drop-shadow-sm dark:drop-shadow-[0_0_15px_rgba(52,211,153,0.6)]">Match</span>
          </h1>
          <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
        </div>

        {/* Right: Moves & Reset */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
          <div className="bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-xl px-4 py-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-500/10 rounded-full flex items-center justify-center">
              <Footprints className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold tracking-widest uppercase">Moves</p>
              <p className="text-2xl font-black text-blue-600 dark:text-blue-400 drop-shadow-sm dark:drop-shadow-[0_0_10px_rgba(96,165,250,0.5)] leading-none">{moves}</p>
            </div>
          </div>
          
          <button 
            onClick={() => initializeGame(difficulty, theme)}
            className="h-14 px-6 bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-xl flex items-center gap-2 hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors font-bold text-zinc-600 dark:text-zinc-300"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>

      </header>

      {/* Main Content Dashboard */}
      <main className="w-full max-w-[1400px] mx-auto p-4 flex flex-col xl:flex-row gap-6 items-stretch">
        
        {/* Left Sidebar (Controls) */}
        <aside className="w-full xl:w-72 flex flex-col gap-6">
          
          {/* Themes */}
          <div className="bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-2xl p-4 flex flex-col gap-2">
            {(["Mix", "Epic", "Animals", "Food", "Tech"] as const).map(t => {
              const isActive = theme === t;
              return (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`relative w-full h-14 rounded-xl flex items-center px-4 font-bold tracking-wide transition-all ${
                    isActive 
                      ? "bg-emerald-50 border border-emerald-300 text-emerald-700 shadow-sm dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-white dark:shadow-[inset_0_0_20px_rgba(52,211,153,0.1)]" 
                      : "bg-zinc-50 text-zinc-500 hover:text-zinc-800 border border-transparent dark:bg-[#1A2130] dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/5"
                  }`}
                >
                  {/* Icon depending on theme */}
                  {t === "Mix" && <LayoutGrid className={`w-5 h-5 mr-3 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : 'text-zinc-400 dark:text-zinc-500'}`} />}
                  {t === "Epic" && <Star className={`w-5 h-5 mr-3 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : 'text-zinc-400 dark:text-zinc-500'}`} />}
                  {t === "Animals" && <PawPrint className={`w-5 h-5 mr-3 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : 'text-zinc-400 dark:text-zinc-500'}`} />}
                  {t === "Food" && <Coffee className={`w-5 h-5 mr-3 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : 'text-zinc-400 dark:text-zinc-500'}`} />}
                  {t === "Tech" && <Monitor className={`w-5 h-5 mr-3 ${isActive ? 'text-emerald-500 dark:text-emerald-400' : 'text-zinc-400 dark:text-zinc-500'}`} />}
                  
                  <span className="uppercase">{t}</span>

                  {isActive && (
                    <div className="absolute right-4 w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 dark:shadow-[0_0_10px_rgba(52,211,153,1)]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Difficulty */}
          <div className="bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-2xl p-4 flex flex-col gap-2">
            {(["Easy", "Medium", "Hard"] as const).map((d, i) => {
              const isActive = difficulty === d;
              // Just to simulate the bars in the image
              const bars = Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className={`w-1 rounded-full ${idx <= i ? (isActive ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-zinc-400 dark:bg-zinc-500') : 'bg-zinc-200 dark:bg-zinc-700/50'} ${idx === 0 ? 'h-2' : idx === 1 ? 'h-3' : 'h-4'}`} />
              ));

              return (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`relative w-full h-14 rounded-xl flex items-center justify-between px-4 font-bold tracking-wide transition-all ${
                    isActive 
                      ? "bg-emerald-50 border border-emerald-300 text-emerald-700 shadow-sm dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-white dark:shadow-[inset_0_0_20px_rgba(52,211,153,0.1)]" 
                      : "bg-zinc-50 text-zinc-500 hover:text-zinc-800 border border-transparent dark:bg-[#1A2130] dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/5"
                  }`}
                >
                  <span className="uppercase">{d}</span>
                  <div className="flex items-end gap-1 pb-1">
                    {bars}
                  </div>
                </button>
              );
            })}
          </div>

        </aside>

        {/* Center Panel (Game Board) */}
        <section className="flex-1 bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-3xl p-6 lg:p-10 flex flex-col items-center justify-center relative min-h-[500px]">
          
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
                    transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
                    style={{ transformStyle: "preserve-3d" }}
                    className="relative w-full h-full"
                  >
                    {/* Face Down (Back of card) */}
                    <div 
                      style={{ backfaceVisibility: "hidden" }}
                      className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl shadow-sm dark:shadow-[0_0_20px_rgba(16,185,129,0.15)] border-2 border-emerald-200 dark:border-emerald-300/30 flex items-center justify-center group-hover:shadow-md dark:group-hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] transition-shadow"
                    >
                      <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-white/70 dark:text-white/50" />
                    </div>

                    {/* Face Up (Front of card) */}
                    <div 
                      style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                      className={`absolute inset-0 rounded-2xl shadow-sm border-2 flex items-center justify-center transition-colors duration-300
                        ${card.isMatched 
                          ? 'bg-emerald-50 border-emerald-400 dark:bg-[#1A2130] dark:border-emerald-500 dark:shadow-[inset_0_0_20px_rgba(52,211,153,0.1)]' 
                          : 'bg-white border-zinc-200 dark:bg-[#1A2130] dark:border-zinc-700'
                        }
                      `}
                    >
                      <IconComponent className={`w-10 h-10 sm:w-12 sm:h-12 transition-colors duration-300
                        ${card.isMatched ? 'text-emerald-500 dark:text-emerald-400 dark:drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]' : 'text-zinc-700 dark:text-zinc-300'}
                      `} />
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Victory Overlay */}
          <AnimatePresence>
            {isWon && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-[#0B0E14]/80 backdrop-blur-md rounded-3xl"
              >
                <motion.div 
                  initial={{ y: 50, scale: 0.9 }}
                  animate={{ y: 0, scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                  className="bg-white dark:bg-[#131823] p-10 rounded-[3rem] text-center shadow-xl dark:shadow-[0_0_50px_rgba(52,211,153,0.15)] border border-zinc-200 dark:border-emerald-500/20 max-w-sm w-full relative overflow-hidden"
                >
                  <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-200 dark:border-emerald-500/30 dark:shadow-[inset_0_0_20px_rgba(52,211,153,0.2)]">
                    <Trophy className="w-12 h-12 text-emerald-500 dark:text-emerald-400 dark:drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                  </div>

                  <h2 className="text-3xl font-black text-zinc-900 dark:text-white mb-2 uppercase tracking-widest">Victory!</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 font-medium mb-8">Completed in <span className="text-emerald-600 dark:text-emerald-400">{formatTime(elapsed)}</span> with <span className="text-blue-600 dark:text-blue-400">{moves}</span> moves.</p>
                  
                  <button 
                    onClick={() => initializeGame(difficulty, theme)}
                    className="bg-emerald-500 text-white dark:text-[#0B0E14] w-full py-4 rounded-full font-black text-lg uppercase tracking-wider shadow-md dark:shadow-[0_0_20px_rgba(52,211,153,0.4)] hover:bg-emerald-400 transition-colors flex items-center justify-center gap-3"
                  >
                    Play Again
                    <RotateCcw className="w-5 h-5 text-white dark:text-[#0B0E14]" />
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </section>

        {/* Right Sidebar (Stats & Info) */}
        <aside className="w-full xl:w-80 flex flex-col gap-6">
          
          {/* Time */}
          <div className="bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold tracking-widest uppercase">Time</p>
              <p className="text-3xl font-black text-purple-600 dark:text-purple-400 dark:drop-shadow-[0_0_10px_rgba(168,85,247,0.5)] tracking-wider">
                {formatTime(elapsed)}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex justify-between items-end">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold tracking-widest uppercase">Progress</p>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 dark:drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]">
                {Math.round(progressPercentage)}%
              </p>
            </div>
            <div className="w-full h-3 bg-zinc-100 dark:bg-[#1A2130] rounded-full overflow-hidden shadow-inner">
              <motion.div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </div>

          {/* How to Play */}
          <div className="bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-2xl p-6 flex flex-col gap-6 flex-1">
            <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-300 pb-4 border-b border-zinc-100 dark:border-white/5">
              <Info className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h3 className="font-bold tracking-wider uppercase text-sm">How to Play</h3>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 flex-shrink-0 rounded-full bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 font-black flex items-center justify-center text-sm border border-purple-200 dark:border-purple-500/20">1</div>
                <div>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Select a category</p>
                  <p className="text-xs text-zinc-500 mt-1">Choose Epic, Animals, Food, Tech, or mix them all.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 flex-shrink-0 rounded-full bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 font-black flex items-center justify-center text-sm border border-purple-200 dark:border-purple-500/20">2</div>
                <div>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Choose difficulty</p>
                  <p className="text-xs text-zinc-500 mt-1">Scale the grid from Easy (12 cards) up to Hard (20 cards).</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 flex-shrink-0 rounded-full bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 font-black flex items-center justify-center text-sm border border-purple-200 dark:border-purple-500/20">3</div>
                <div>
                  <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Find all pairs</p>
                  <p className="text-xs text-zinc-500 mt-1">Tap cards to flip them and match pairs to win!</p>
                </div>
              </div>
            </div>

            <div className="mt-auto pt-6 border-t border-zinc-100 dark:border-white/5">
              <p className="text-zinc-500 italic text-sm">"The more you play, the better you remember. Have fun!"</p>
            </div>
          </div>

        </aside>

      </main>

      {/* Content & SEO Section */}
      <section className="w-full max-w-[1400px] mx-auto px-4 mt-20">
        <div className="bg-white dark:bg-[#131823] border border-zinc-200 dark:border-white/5 shadow-sm dark:shadow-none rounded-3xl p-8 lg:p-12">
          
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-black text-zinc-900 dark:text-white mb-6">About Memory Match</h2>
            <div className="prose prose-zinc dark:prose-invert max-w-none">
              <p>
                Memory Match is a classic cognitive exercise designed to test and improve your short-term memory, pattern recognition, and focus. Whether you're playing casually to pass the time or actively trying to beat your best speed on Hard mode, card-flipping games have been scientifically shown to benefit brain health.
              </p>
              <p>
                Our modern edition features a fully customizable deck—choose from Tech icons, Animals, Food, or Epic symbols. Challenge yourself by memorizing card positions, tracking your time, and minimizing your total moves!
              </p>

              <h3 className="text-2xl font-black mt-12 mb-6">Frequently Asked Questions</h3>
              
              <div className="space-y-4 not-prose">
                {FAQS.map((faq, index) => (
                  <div 
                    key={index} 
                    className="border border-zinc-200 dark:border-white/5 rounded-2xl overflow-hidden bg-zinc-50 dark:bg-[#1A2130]"
                  >
                    <button
                      onClick={() => setOpenFaq(openFaq === index ? null : index)}
                      className="w-full px-6 py-4 flex items-center justify-between text-left focus:outline-none"
                    >
                      <span className="font-bold text-zinc-900 dark:text-white pr-4">{faq.question}</span>
                      <ChevronDown className={`w-5 h-5 text-emerald-500 transition-transform duration-300 ${openFaq === index ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence>
                      {openFaq === index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="px-6 pb-5 text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed border-t border-zinc-200 dark:border-white/5 pt-4">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
