"use client";

import { useState, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion } from "framer-motion";
import { BarChart2, Settings, HelpCircle, Plus, Infinity, CalendarDays, KeySquare, HelpCircleIcon } from "lucide-react";
import Link from "next/link";

const WORD_LIST = [
  { word: "APPLE", hint: "A red or green fruit." },
  { word: "RIVER", hint: "A large natural stream of water." },
  { word: "GHOST", hint: "An apparition of a dead person." },
  { word: "TRAIN", hint: "A series of connected vehicles." },
  { word: "PLANT", hint: "A living organism like a tree or shrub." },
  { word: "SHARK", hint: "A large marine predator." },
  { word: "SPACE", hint: "The physical universe beyond the earth's atmosphere." },
  { word: "CLOCK", hint: "A mechanical or electrical device for measuring time." },
  { word: "HEART", hint: "A hollow muscular organ that pumps the blood." },
  { word: "MUSIC", hint: "Vocal or instrumental sounds." },
  { word: "BRICK", hint: "A small rectangular block used in building." },
  { word: "SMILE", hint: "Form one's features into a pleased expression." },
  { word: "WORLD", hint: "The earth, together with all of its countries." },
  { word: "BREAD", hint: "Food made of flour, water, and yeast." },
  { word: "MOUSE", hint: "A small rodent, or a computer peripheral." },
  { word: "SMART", hint: "Having or showing a quick-witted intelligence." },
  { word: "CLEAN", hint: "Free from dirt, marks, or stains." },
  { word: "WATER", hint: "A colorless, transparent, odorless liquid." },
  { word: "LIGHT", hint: "The natural agent that stimulates sight." },
  { word: "EARTH", hint: "The planet on which we live." },
];

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
];

type GameState = {
  guesses: string[];
  status: 'playing' | 'won' | 'lost';
  hintRevealed: boolean;
};

// Returns a deterministic word based on the date
const getDailyWord = () => {
  const epoch = new Date("2026-01-01T00:00:00").getTime();
  const now = new Date().getTime();
  const daysPassed = Math.floor((now - epoch) / (1000 * 60 * 60 * 24));
  return WORD_LIST[daysPassed % WORD_LIST.length];
};

const getRandomWord = () => {
  return WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
};

export default function WordleClonePage() {
  const [mode, setMode] = useState<'daily' | 'unlimited'>('daily');
  const [targetWord, setTargetWord] = useState(WORD_LIST[0]);
  
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState("");
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [hintRevealed, setHintRevealed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  
  const [invalidShake, setInvalidShake] = useState(false);

  // Initialize Game
  useEffect(() => {
    loadGame(mode);
    setLoaded(true);
  }, [mode]);

  const loadGame = (currentMode: 'daily' | 'unlimited') => {
    let target = currentMode === 'daily' ? getDailyWord() : getRandomWord();
    
    // Load from local storage for daily mode
    if (currentMode === 'daily') {
      const saved = localStorage.getItem(`wordle_daily_${new Date().toDateString()}`);
      if (saved) {
        const parsed = JSON.parse(saved) as GameState;
        setGuesses(parsed.guesses);
        setStatus(parsed.status);
        setHintRevealed(parsed.hintRevealed);
        setTargetWord(target);
        return;
      }
    }
    
    // Fresh start
    setTargetWord(target);
    setGuesses([]);
    setCurrentGuess("");
    setStatus('playing');
    setHintRevealed(false);
  };

  const saveGame = (newState: GameState) => {
    if (mode === 'daily') {
      localStorage.setItem(`wordle_daily_${new Date().toDateString()}`, JSON.stringify(newState));
    }
  };

  const handleKeyPress = useCallback((key: string) => {
    if (status !== 'playing') return;

    if (key === 'ENTER') {
      if (currentGuess.length !== 5) {
        setInvalidShake(true);
        setTimeout(() => setInvalidShake(false), 500);
        return;
      }
      
      const newGuesses = [...guesses, currentGuess];
      let newStatus: 'playing' | 'won' | 'lost' = status;
      
      if (currentGuess === targetWord.word) {
        newStatus = 'won';
      } else if (newGuesses.length === 6) {
        newStatus = 'lost';
      }
      
      setGuesses(newGuesses);
      setCurrentGuess("");
      setStatus(newStatus);
      
      saveGame({ guesses: newGuesses, status: newStatus, hintRevealed });
      
    } else if (key === 'BACKSPACE') {
      setCurrentGuess(prev => prev.slice(0, -1));
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
      setCurrentGuess(prev => prev + key);
    }
  }, [currentGuess, guesses, status, targetWord, hintRevealed, mode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') handleKeyPress('ENTER');
      else if (e.key === 'Backspace') handleKeyPress('BACKSPACE');
      else {
        const key = e.key.toUpperCase();
        if (/^[A-Z]$/.test(key)) handleKeyPress(key);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyPress]);

  // Derived state for key colors
  const keyColors: Record<string, string> = {};
  guesses.forEach(guess => {
    for (let i = 0; i < 5; i++) {
      const letter = guess[i];
      if (targetWord.word[i] === letter) {
        keyColors[letter] = "bg-[#6aaa64] text-white border-[#6aaa64]"; // Correct
      } else if (targetWord.word.includes(letter) && keyColors[letter] !== "bg-[#6aaa64] text-white border-[#6aaa64]") {
        keyColors[letter] = "bg-[#c9b458] text-white border-[#c9b458]"; // Present
      } else if (!keyColors[letter]) {
        keyColors[letter] = "bg-[#787c7e] text-white border-[#787c7e]"; // Absent
      }
    }
  });

  const getTileColor = (letter: string, index: number, guess: string) => {
    if (targetWord.word[index] === letter) return "bg-[#6aaa64] text-white border-[#6aaa64]"; // Green
    if (targetWord.word.includes(letter)) return "bg-[#c9b458] text-white border-[#c9b458]"; // Yellow
    return "bg-[#787c7e] text-white border-[#787c7e]"; // Dark Gray
  };

  const revealHint = () => {
    setHintRevealed(true);
    saveGame({ guesses, status, hintRevealed: true });
  };

  if (!loaded) return null;

  return (
    <ToolLayout
      title="Wordle Clone"
      description="A premium daily word puzzle game with unlimited modes and semantic hints."
      slug="wordle"
      howToUse={[
        "Type your first guess: Use the on-screen keyboard or your physical keyboard to enter a 5-letter word.",
        "Check the colors: Green means the letter is in the correct spot. Yellow means it's in the word but wrong spot. Dark Gray means it's not in the word.",
        "Keep guessing: You have 6 attempts to guess the hidden word.",
        "Use hints: If you're stuck, click 'Reveal Hint' to see a semantic definition of the target word."
      ]}
      features={[
        "Daily Challenge: A unique word every day that everyone on the platform shares.",
        "Unlimited Mode: Keep playing with random words from the dictionary.",
        "Semantic Hints: Helpful crossword-style clues instead of just revealing a letter.",
        "Cross-platform Sync: Your daily game state is saved locally so you can refresh without losing progress."
      ]}
      faqs={[
        {
          question: "When does the daily word reset?",
          answer: "The daily word resets exactly at midnight your local time!"
        },
        {
          question: "Can I play previous daily words?",
          answer: "Currently, you can only play today's word. If you miss one, use the Unlimited Mode to keep practicing!"
        }
      ]}
    >
      <div className="max-w-3xl mx-auto flex flex-col items-center pb-20">
        
        {/* Top Header Mode Toggle */}
        <div className="flex gap-2 p-1 bg-zinc-200 dark:bg-zinc-800 rounded-full mb-8">
          <button
            onClick={() => setMode('daily')}
            className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold transition-all ${
              mode === 'daily' ? 'bg-white dark:bg-zinc-700 shadow-md text-black dark:text-white' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Daily
          </button>
          <button
            onClick={() => setMode('unlimited')}
            className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold transition-all ${
              mode === 'unlimited' ? 'bg-white dark:bg-zinc-700 shadow-md text-black dark:text-white' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            <Infinity className="w-4 h-4" /> Unlimited
          </button>
        </div>

        {/* Top Utilities (Language, Stats, Settings) */}
        <div className="w-full max-w-[500px] flex justify-between items-center mb-6 px-4">
          <div className="flex gap-2">
             <button onClick={() => alert("Currently only English (EN) is supported.")} className="bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-lg flex items-center gap-2 font-bold text-sm border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700">
                🇺🇸 EN
             </button>
             <button onClick={() => alert("Kaizer Premium features coming soon!")} className="bg-zinc-100 dark:bg-zinc-800 p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700">
                <Plus className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
             </button>
          </div>
          <div className="flex gap-2">
             <button onClick={() => alert(`Stats (Current Session):\nGuesses Made: ${guesses.length}\nHint Used: ${hintRevealed ? 'Yes' : 'No'}`)} className="bg-zinc-100 dark:bg-zinc-800 p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700">
                <BarChart2 className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
             </button>
             <button onClick={() => alert("Settings modal coming soon.")} className="bg-zinc-100 dark:bg-zinc-800 p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700">
                <Settings className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
             </button>
             <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="bg-zinc-100 dark:bg-zinc-800 p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700">
                <HelpCircle className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
             </button>
          </div>
        </div>

        {/* Hint Bar */}
        <div className="w-full max-w-[350px] mb-6">
          {hintRevealed ? (
            <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 p-3 rounded-xl text-center text-sm font-medium flex items-center justify-center gap-2">
              <HelpCircleIcon className="w-4 h-4" /> {targetWord.hint}
            </div>
          ) : (
            <button 
              onClick={revealHint}
              className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700 p-2 rounded-xl text-zinc-500 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            >
              Reveal Hint
            </button>
          )}
        </div>

        {/* Game Grid */}
        <motion.div 
          animate={invalidShake ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="grid grid-rows-6 gap-2 mb-10 w-full max-w-[350px]"
        >
          {Array.from({ length: 6 }).map((_, rowIndex) => {
            const isCurrentRow = rowIndex === guesses.length;
            const guess = guesses[rowIndex] || (isCurrentRow ? currentGuess : "");
            
            return (
              <div key={rowIndex} className="grid grid-cols-5 gap-2">
                {Array.from({ length: 5 }).map((_, colIndex) => {
                  const letter = guess[colIndex] || "";
                  const isSubmitted = rowIndex < guesses.length;
                  
                  let colors = "bg-transparent border-zinc-300 dark:border-zinc-600 text-black dark:text-white";
                  if (isSubmitted) {
                    colors = getTileColor(letter, colIndex, guess);
                  } else if (letter) {
                    colors = "bg-transparent border-zinc-500 dark:border-zinc-400 text-black dark:text-white";
                  }

                  return (
                    <motion.div
                      key={colIndex}
                      initial={false}
                      animate={isSubmitted ? { rotateX: [0, 90, 0] } : letter ? { scale: [1, 1.1, 1] } : {}}
                      transition={{ duration: isSubmitted ? 0.5 : 0.1, delay: isSubmitted ? colIndex * 0.1 : 0 }}
                      className={`w-full aspect-square border-2 flex items-center justify-center text-3xl font-black uppercase ${colors}`}
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      {letter}
                    </motion.div>
                  );
                })}
              </div>
            );
          })}
        </motion.div>

        {/* Status Message */}
        {status !== 'playing' && (
          <div className="mb-6 text-center">
            <h2 className="text-3xl font-black mb-2">
              {status === 'won' ? 'Splendid!' : 'Game Over'}
            </h2>
            <p className="text-xl mb-4">
              The word was <strong className="uppercase">{targetWord.word}</strong>
            </p>
            {mode === 'unlimited' && (
              <button 
                onClick={() => loadGame('unlimited')}
                className="bg-black dark:bg-white text-white dark:text-black px-6 py-3 rounded-xl font-bold hover:scale-105 transition-transform"
              >
                Play Again
              </button>
            )}
            {mode === 'daily' && (
               <div className="bg-zinc-100 dark:bg-zinc-800 p-4 rounded-xl text-zinc-500 font-medium border border-zinc-200 dark:border-zinc-700">
                 Come back tomorrow for a new word!
               </div>
            )}
          </div>
        )}

        {/* Keyboard */}
        <div className="w-full max-w-[500px] flex flex-col gap-2">
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-1.5 md:gap-2">
              {row.map(key => {
                const isAction = key === 'ENTER' || key === 'BACKSPACE';
                const colorClass = keyColors[key] || "bg-zinc-200 dark:bg-zinc-700 text-black dark:text-white";
                
                return (
                  <button
                    key={key}
                    onClick={() => handleKeyPress(key)}
                    className={`
                      ${isAction ? 'px-2 md:px-4 text-xs md:text-sm flex-1' : 'w-8 md:w-11'} 
                      h-14 rounded-md font-bold uppercase flex items-center justify-center transition-colors select-none
                      ${colorClass}
                      hover:opacity-80 active:scale-95
                    `}
                  >
                    {key === 'BACKSPACE' ? '⌫' : key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>



      </div>
    </ToolLayout>
  );
}
