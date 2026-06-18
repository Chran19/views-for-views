"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, X, Apple, Globe, Coins, Car, Palette, MessageCircle, Terminal, Map, Sofa, Cloud, Gamepad2, Dog, Coffee, Hexagon, Heart, Sun, Music, Book, Pizza, Shield, Zap, Copy } from "lucide-react";

type Difficulty = "yellow" | "green" | "blue" | "purple";

type Category = {
  name: string;
  level: Difficulty;
  words: string[];
  icon: React.ElementType;
};

type Puzzle = {
  id: string;
  categories: Category[];
};

const PUZZLES: Puzzle[] = [
  {
    id: "puzzle1",
    categories: [
      { name: "FRUIT", level: "yellow", words: ["APPLE", "BANANA", "ORANGE", "GRAPE"], icon: Apple },
      { name: "WEB BROWSERS", level: "green", words: ["CHROME", "EDGE", "SAFARI", "FIREFOX"], icon: Globe },
      { name: "CRYPTOCURRENCIES", level: "blue", words: ["BITCOIN", "ETHEREUM", "DOGE", "SOLANA"], icon: Coins },
      { name: "START WITH CAR", level: "purple", words: ["CARROT", "CARPET", "CARTON", "CARNIVAL"], icon: Car }
    ]
  },
  {
    id: "puzzle2",
    categories: [
      { name: "COLORS", level: "yellow", words: ["RED", "BLUE", "GREEN", "YELLOW"], icon: Palette },
      { name: "SOCIAL MEDIA", level: "green", words: ["X", "FACEBOOK", "INSTAGRAM", "TIKTOK"], icon: MessageCircle },
      { name: "CODING LANGUAGES", level: "blue", words: ["PYTHON", "JAVA", "RUST", "TYPESCRIPT"], icon: Terminal },
      { name: "THINGS WITH KEYS", level: "purple", words: ["PIANO", "KEYBOARD", "MAP", "FLORIDA"], icon: Map }
    ]
  },
  {
    id: "puzzle3",
    categories: [
      { name: "FURNITURE", level: "yellow", words: ["CHAIR", "TABLE", "COUCH", "DESK"], icon: Sofa },
      { name: "CLOUD PROVIDERS", level: "green", words: ["AWS", "AZURE", "GCP", "ORACLE"], icon: Cloud },
      { name: "VIDEO GAMES", level: "blue", words: ["MINECRAFT", "FORTNITE", "ROBLOX", "TETRIS"], icon: Gamepad2 },
      { name: "TYPES OF BEARS", level: "purple", words: ["POLAR", "GRIZZLY", "PANDA", "GUMMY"], icon: Dog }
    ]
  },
  {
    id: "puzzle4",
    categories: [
      { name: "APPLE PRODUCTS", level: "yellow", words: ["MAC", "PAD", "WATCH", "VISION"], icon: Apple },
      { name: "TYPES OF BEANS", level: "green", words: ["LIMA", "PINTO", "BLACK", "COFFEE"], icon: Coffee },
      { name: "SHAPES", level: "blue", words: ["CIRCLE", "SQUARE", "TRIANGLE", "HEXAGON"], icon: Hexagon },
      { name: "THINGS YOU LOSE", level: "purple", words: ["MIND", "KEYS", "WALLET", "PATIENCE"], icon: Heart }
    ]
  },
  {
    id: "puzzle5",
    categories: [
      { name: "WEATHER", level: "yellow", words: ["RAIN", "SNOW", "WIND", "HAIL"], icon: Sun },
      { name: "PLANETS", level: "green", words: ["MARS", "VENUS", "JUPITER", "SATURN"], icon: Globe },
      { name: "MUSIC GENRES", level: "blue", words: ["ROCK", "POP", "JAZZ", "HIPHOP"], icon: Music },
      { name: "DOUBLE O", level: "purple", words: ["BOOK", "LOOK", "MOON", "NOON"], icon: Book }
    ]
  },
  {
    id: "puzzle6",
    categories: [
      { name: "PETS", level: "yellow", words: ["DOG", "CAT", "BIRD", "FISH"], icon: Dog },
      { name: "FAST FOOD", level: "green", words: ["BURGER", "FRIES", "PIZZA", "TACO"], icon: Pizza },
      { name: "SUPERHEROES", level: "blue", words: ["BATMAN", "SUPERMAN", "FLASH", "THOR"], icon: Shield },
      { name: "BRIGHT THINGS", level: "purple", words: ["SUN", "STAR", "BULB", "SMILE"], icon: Zap }
    ]
  }
];

const WORD_EMOJIS: Record<string, string> = {
  "APPLE": "🍎", "BANANA": "🍌", "ORANGE": "🍊", "GRAPE": "🍇",
  "CHROME": "🌍", "EDGE": "🌊", "SAFARI": "🧭", "FIREFOX": "🦊",
  "BITCOIN": "🪙", "ETHEREUM": "🔷", "DOGE": "🐕", "SOLANA": "☀️",
  "CARROT": "🥕", "CARPET": "🧶", "CARTON": "📦", "CARNIVAL": "🎪",
  
  "RED": "🔴", "BLUE": "🔵", "GREEN": "🟢", "YELLOW": "🟡",
  "X": "✖️", "FACEBOOK": "📘", "INSTAGRAM": "📸", "TIKTOK": "🎵",
  "PYTHON": "🐍", "JAVA": "☕", "RUST": "🦀", "TYPESCRIPT": "📘",
  "PIANO": "🎹", "KEYBOARD": "⌨️", "MAP": "🗺️", "FLORIDA": "🐊",
  
  "CHAIR": "🪑", "TABLE": "🪵", "COUCH": "🛋️", "DESK": "🗄️",
  "AWS": "☁️", "AZURE": "💧", "GCP": "🔍", "ORACLE": "🔮",
  "MINECRAFT": "⛏️", "FORTNITE": "🪂", "ROBLOX": "🧱", "TETRIS": "🧩",
  "POLAR": "🐻‍❄️", "GRIZZLY": "🐻", "PANDA": "🐼", "GUMMY": "🍬",
  
  "MAC": "💻", "PAD": "📱", "WATCH": "⌚", "VISION": "🥽",
  "LIMA": "🫘", "PINTO": "🫘", "BLACK": "🕳️", "COFFEE": "☕",
  "CIRCLE": "⭕", "SQUARE": "🟩", "TRIANGLE": "🔺", "HEXAGON": "⬡",
  "MIND": "🧠", "KEYS": "🔑", "WALLET": "💳", "PATIENCE": "⏳",
  
  "RAIN": "🌧️", "SNOW": "❄️", "WIND": "💨", "HAIL": "🧊",
  "MARS": "🔴", "VENUS": "⭐", "JUPITER": "🪐", "SATURN": "🪐",
  "ROCK": "🎸", "POP": "🎤", "JAZZ": "🎷", "HIPHOP": "🎧",
  "BOOK": "📖", "LOOK": "👀", "MOON": "🌕", "NOON": "🕛",
  
  "DOG": "🐶", "CAT": "🐱", "BIRD": "🐦", "FISH": "🐟",
  "BURGER": "🍔", "FRIES": "🍟", "PIZZA": "🍕", "TACO": "🌮",
  "BATMAN": "🦇", "SUPERMAN": "🦸‍♂️", "FLASH": "⚡", "THOR": "🔨",
  "SUN": "☀️", "STAR": "⭐", "BULB": "💡", "SMILE": "😊"
};

const COLORS = {
  yellow: "bg-[#f9df6d] text-black",
  green: "bg-[#a0c35a] text-black",
  blue: "bg-[#b0c4ef] text-black",
  purple: "bg-[#ba81c5] text-black",
};

export default function ConnectionsPage() {
  const [loaded, setLoaded] = useState(false);
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  
  const [board, setBoard] = useState<string[]>([]);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [solvedCategories, setSolvedCategories] = useState<Category[]>([]);
  const [guessHistory, setGuessHistory] = useState<Difficulty[][]>([]);
  const [lives, setLives] = useState(4);
  const [isEasyMode, setIsEasyMode] = useState(false);
  
  const [message, setMessage] = useState("");
  const [invalidShake, setInvalidShake] = useState(false);

  const puzzle = PUZZLES[puzzleIndex];

  useEffect(() => {
    // Deterministic daily puzzle
    const epoch = new Date("2026-01-01").getTime();
    const now = new Date().getTime();
    const day = Math.floor((now - epoch) / (1000 * 60 * 60 * 24));
    const pid = day % PUZZLES.length;
    setPuzzleIndex(pid);

    const initialWords = PUZZLES[pid].categories.flatMap(c => c.words);
    
    // Shuffle words
    setBoard(initialWords.sort(() => Math.random() - 0.5));
    setLoaded(true);
  }, []);

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 2000);
  };

  const toggleWord = (word: string) => {
    if (selectedWords.includes(word)) {
      setSelectedWords(prev => prev.filter(w => w !== word));
    } else {
      if (selectedWords.length < 4) {
        setSelectedWords(prev => [...prev, word]);
      }
    }
  };

  const handleShuffle = () => {
    setBoard(prev => [...prev].sort(() => Math.random() - 0.5));
  };

  const handleDeselectAll = () => {
    setSelectedWords([]);
  };

  const handleSubmit = () => {
    if (selectedWords.length !== 4) return;

    // Record guess history
    const guessLevels = selectedWords.map(word => {
      const cat = puzzle.categories.find(c => c.words.includes(word));
      return cat!.level;
    });
    setGuessHistory(prev => [...prev, guessLevels]);

    // Check if the 4 selected words match exactly any category
    for (const cat of puzzle.categories) {
      const matchCount = selectedWords.filter(w => cat.words.includes(w)).length;
      
      if (matchCount === 4) {
        // Correct guess!
        setSolvedCategories(prev => [...prev, cat]);
        setBoard(prev => prev.filter(w => !selectedWords.includes(w)));
        setSelectedWords([]);
        
        if (solvedCategories.length === 3) {
           showMessage("Perfect!");
        }
        return;
      } else if (matchCount === 3) {
        // One away
        showMessage("One away!");
        setInvalidShake(true);
        setTimeout(() => setInvalidShake(false), 500);
        
        setLives(prev => Math.max(0, prev - 1));
        return;
      }
    }

    // Completely wrong
    showMessage("Incorrect");
    setInvalidShake(true);
    setTimeout(() => setInvalidShake(false), 500);
    setLives(prev => Math.max(0, prev - 1));
  };

  const handleShare = () => {
    const EMOJIS: Record<Difficulty, string> = {
      yellow: "🟨", green: "🟩", blue: "🟦", purple: "🟪"
    };
    const grid = guessHistory.map(row => row.map(color => EMOJIS[color]).join("")).join("\n");
    const text = `Connect Game\nPuzzle #${puzzleIndex + 1}\n\n${grid}`;
    navigator.clipboard.writeText(text);
    showMessage("Copied to clipboard!");
  };

  if (!loaded) return null;

  const isGameOver = lives === 0;
  const isWon = solvedCategories.length === 4;
  const unsolvedCategories = puzzle.categories.filter(c => !solvedCategories.includes(c));

  return (
    <ToolLayout
      title="Connect Game"
      description="Group words that share a common thread. Find the 4 secret categories in this viral puzzle clone."
      slug="connections"
      howToUse={[
        "Find groups of 4 words that share something in common.",
        "Select 4 words and tap 'Submit' to check if your guess is correct.",
        "Find the categories without making 4 mistakes!"
      ]}
      features={[
        "Daily Puzzles: A handcrafted grid of 16 words every day.",
        "Difficulty Colors: Yellow is straightforward, Green is normal, Blue is hard, and Purple is tricky.",
        "One Away Hint: The game tells you if you are exactly one word away from a correct category."
      ]}
      faqs={[
        {
          question: "What do the colors mean?",
          answer: "Categories are grouped by difficulty. Yellow represents the most obvious connections, while Purple represents the trickiest wordplay."
        }
      ]}
    >
      <div className="max-w-2xl mx-auto pb-20 px-4 flex flex-col items-center">

        <div className="flex items-center justify-between w-full mb-8">
          <p className="text-lg font-medium text-zinc-600 dark:text-zinc-400">
            Create four groups of four!
          </p>
          
          <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-full border border-zinc-200 dark:border-zinc-700">
            <button 
              onClick={() => setIsEasyMode(false)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${!isEasyMode ? 'bg-white dark:bg-zinc-700 shadow-sm' : 'text-zinc-500'}`}
            >
              Normal
            </button>
            <button 
              onClick={() => setIsEasyMode(true)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${isEasyMode ? 'bg-white dark:bg-zinc-700 shadow-sm text-yellow-600 dark:text-yellow-400' : 'text-zinc-500'}`}
            >
              Kids Mode 🧸
            </button>
          </div>
        </div>

        {/* Board Container */}
        <div className="w-full relative min-h-[400px] mb-8">
          
          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -20, x: "-50%" }}
                animate={{ opacity: 1, y: 0, x: "-50%" }}
                exit={{ opacity: 0, scale: 0.9, x: "-50%" }}
                className="absolute top-[-40px] left-1/2 z-50 bg-black dark:bg-white text-white dark:text-black px-6 py-2 rounded-xl text-sm font-bold tracking-widest uppercase shadow-lg whitespace-nowrap"
              >
                {message}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div 
            animate={invalidShake ? { x: [-10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-2"
          >
            {/* Render Solved Categories First */}
            {solvedCategories.map((cat, i) => {
              const IconComponent = cat.icon;
              return (
                <motion.div
                  key={cat.name}
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`w-full p-4 rounded-xl flex flex-col items-center justify-center text-center shadow-sm min-h-[80px] ${COLORS[cat.level]}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <IconComponent className="w-5 h-5 opacity-80" />
                    <h3 className="font-black tracking-widest text-lg uppercase">{cat.name}</h3>
                  </div>
                  <p className="text-sm font-medium uppercase">{cat.words.join(", ")}</p>
                </motion.div>
              );
            })}

            {/* Game Over: Reveal Unsolved Categories */}
            {isGameOver && unsolvedCategories.map((cat, i) => {
              const IconComponent = cat.icon;
              return (
                <motion.div
                  key={cat.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.2 }}
                  className={`w-full p-4 rounded-xl flex flex-col items-center justify-center text-center shadow-sm min-h-[80px] ${COLORS[cat.level]} opacity-90`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <IconComponent className="w-5 h-5 opacity-80" />
                    <h3 className="font-black tracking-widest text-lg uppercase">{cat.name}</h3>
                  </div>
                  <p className="text-sm font-medium uppercase">{cat.words.join(", ")}</p>
                </motion.div>
              );
            })}

            {/* Render Remaining Words as 4x4 grid */}
            {!isGameOver && (
              <div className="grid grid-cols-4 gap-2">
              {board.map((word) => {
                const isSelected = selectedWords.includes(word);
                return (
                  <motion.button
                    layout
                    key={word}
                    onClick={() => !isGameOver && !isWon && toggleWord(word)}
                    disabled={isGameOver || isWon}
                    className={`
                      aspect-[2/1] rounded-xl flex items-center justify-center font-bold text-sm sm:text-base uppercase transition-colors shadow-sm select-none p-2 text-center leading-tight
                      ${isSelected 
                        ? 'bg-[#5a594e] text-white' 
                        : 'bg-[#efefe6] text-black hover:bg-[#e3e3d9] dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700'
                      }
                    `}
                  >
                    <div className="flex flex-col items-center gap-1">
                      {isEasyMode && <span className="text-2xl">{WORD_EMOJIS[word] || "❓"}</span>}
                      <span>{word}</span>
                    </div>
                  </motion.button>
                );
              })}
              </div>
            )}
          </motion.div>
        </div>

        {/* Lives / Mistakes Remaining */}
        {!isWon && !isGameOver && (
          <div className="flex items-center gap-3 mb-8">
            <span className="font-medium text-zinc-500">Mistakes remaining:</span>
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ scale: i < lives ? 1 : 0, opacity: i < lives ? 1 : 0 }}
                  className="w-4 h-4 bg-zinc-500 rounded-full"
                />
              ))}
            </div>
          </div>
        )}

        {/* Game Over Messages */}
        {isGameOver && (
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black mb-4">Game Over!</h2>
            <div className="flex justify-center gap-3">
              <button 
                onClick={handleShare}
                className="bg-black dark:bg-white text-white dark:text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <Copy className="w-5 h-5" /> Share
              </button>
            </div>
          </div>
        )}

        {isWon && (
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black mb-4">Perfect!</h2>
            <div className="flex justify-center gap-3">
              <button 
                onClick={handleShare}
                className="bg-black dark:bg-white text-white dark:text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <Copy className="w-5 h-5" /> Share
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        {!isGameOver && !isWon && (
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              onClick={handleShuffle}
              className="px-6 py-3 rounded-full border-2 border-zinc-300 dark:border-zinc-700 font-bold uppercase tracking-wider hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Shuffle
            </button>
            <button
              onClick={handleDeselectAll}
              disabled={selectedWords.length === 0}
              className="px-6 py-3 rounded-full border-2 border-zinc-300 dark:border-zinc-700 font-bold uppercase tracking-wider hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
            >
              Deselect All
            </button>
            <button
              onClick={handleSubmit}
              disabled={selectedWords.length !== 4}
              className={`
                px-6 py-3 rounded-full font-bold uppercase tracking-wider transition-colors border-2
                ${selectedWords.length === 4 
                  ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black hover:scale-105' 
                  : 'border-zinc-300 text-zinc-400 dark:border-zinc-700 dark:text-zinc-600'}
              `}
            >
              Submit
            </button>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
