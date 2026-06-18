"use client";

import { useState, useEffect, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Delete, CornerDownLeft, Award, List, X, Flame } from "lucide-react";

type Puzzle = {
  id: string;
  center: string;
  outer: string[];
  validWords: string[];
  pangrams: string[];
};

const PUZZLES: Puzzle[] = [
  {
    id: "lemonade",
    center: "L",
    outer: ["E", "M", "O", "N", "A", "D"],
    validWords: [
      "LEMONADE", "LEMON", "MELON", "MODEL", "DOLL", "LONE", "LOAN", 
      "MOLD", "MOLE", "LAME", "LANE", "LEAD", "DEAL", "LOAD", "ALONE", 
      "LLAMA", "MODAL", "NODDLE", "NOODLE", "LADEN", "MAMMAL", "OLDEN",
      "DOME", "DEMON", "MOAN", "NAME", "MANE", "MEAN", "AMEND", "DEDAL", "ODAL"
    ].filter(w => w.includes("L") && w.length >= 4), // Safety check
    pangrams: ["LEMONADE"]
  },
  {
    id: "cabinet",
    center: "B",
    outer: ["C", "A", "I", "N", "E", "T"],
    validWords: [
      "CABINET", "CABIN", "BITE", "BEAT", "BENT", "BAIT", "BANE", "BEAN", 
      "BABE", "ABBA", "BICE", "CABBAGE", "NIBBLE", "BABBITT", "TENT", "CANE"
    ].filter(w => w.includes("B") && w.length >= 4),
    pangrams: ["CABINET"]
  },
  {
    id: "camping",
    center: "P",
    outer: ["C", "A", "M", "I", "N", "G"],
    validWords: [
      "CAMPING", "CAMP", "PACING", "PING", "PANG", "NAPPING", "CAPPING", 
      "MAPPING", "PANIC", "PICA", "APING", "PIMP", "PIGGY"
    ].filter(w => w.includes("P") && w.length >= 4),
    pangrams: ["CAMPING"]
  }
];

const RANKS = [
  { name: "Beginner", minPercent: 0 },
  { name: "Good Start", minPercent: 5 },
  { name: "Moving Up", minPercent: 10 },
  { name: "Good", minPercent: 20 },
  { name: "Solid", minPercent: 30 },
  { name: "Nice", minPercent: 50 },
  { name: "Great", minPercent: 60 },
  { name: "Amazing", minPercent: 70 },
  { name: "Genius", minPercent: 85 },
  { name: "Queen Bee", minPercent: 100 }
];

export default function SpellBeePage() {
  const [loaded, setLoaded] = useState(false);
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [outerLetters, setOuterLetters] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  
  // UI State
  const [message, setMessage] = useState("");
  const [invalidShake, setInvalidShake] = useState(false);
  const [showWordList, setShowWordList] = useState(false);

  const puzzle = PUZZLES[puzzleIndex];
  
  // Calculate max score
  const maxScore = puzzle.validWords.reduce((total, word) => {
    if (word.length === 4) return total + 1;
    let pts = word.length;
    if (puzzle.pangrams.includes(word)) pts += 7;
    return total + pts;
  }, 0);

  const scorePercent = Math.min(100, Math.floor((score / maxScore) * 100));
  const currentRank = [...RANKS].reverse().find(r => scorePercent >= r.minPercent) || RANKS[0];
  const nextRank = RANKS[RANKS.indexOf(currentRank) + 1];

  useEffect(() => {
    // Load daily based on date
    const epoch = new Date("2026-01-01").getTime();
    const now = new Date().getTime();
    const day = Math.floor((now - epoch) / (1000 * 60 * 60 * 24));
    const pid = day % PUZZLES.length;
    
    setPuzzleIndex(pid);
    setOuterLetters(PUZZLES[pid].outer);
    
    // Load local storage
    const saved = localStorage.getItem(`spellbee_${PUZZLES[pid].id}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setFoundWords(parsed.foundWords || []);
      setScore(parsed.score || 0);
    }
    
    setLoaded(true);
  }, []);

  const saveState = (words: string[], currentScore: number) => {
    localStorage.setItem(`spellbee_${puzzle.id}`, JSON.stringify({
      foundWords: words,
      score: currentScore
    }));
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 2000);
  };

  const handleInput = (letter: string) => {
    if (input.length < 15) {
      setInput(prev => prev + letter);
    }
  };

  const handleDelete = useCallback(() => {
    setInput(prev => prev.slice(0, -1));
  }, []);

  const handleEnter = useCallback(() => {
    if (input.length === 0) return;

    if (input.length < 4) {
      showMessage("Too short");
      setInvalidShake(true);
      setTimeout(() => setInvalidShake(false), 400);
      return;
    }

    if (!input.includes(puzzle.center)) {
      showMessage("Missing center letter");
      setInvalidShake(true);
      setTimeout(() => setInvalidShake(false), 400);
      return;
    }

    const invalidLetter = input.split('').find(l => l !== puzzle.center && !puzzle.outer.includes(l));
    if (invalidLetter) {
      showMessage("Bad letters");
      setInvalidShake(true);
      setTimeout(() => setInvalidShake(false), 400);
      return;
    }

    if (foundWords.includes(input)) {
      showMessage("Already found");
      setInvalidShake(true);
      setTimeout(() => setInvalidShake(false), 400);
      return;
    }

    if (!puzzle.validWords.includes(input)) {
      showMessage("Not in word list");
      setInvalidShake(true);
      setTimeout(() => setInvalidShake(false), 400);
      return;
    }

    // Valid word!
    const isPangram = puzzle.pangrams.includes(input);
    let pts = input.length === 4 ? 1 : input.length;
    if (isPangram) pts += 7;

    const newWords = [...foundWords, input].sort();
    const newScore = score + pts;

    setFoundWords(newWords);
    setScore(newScore);
    setInput("");
    saveState(newWords, newScore);

    if (isPangram) {
      showMessage("PANGRAM! 🐝");
    } else {
      showMessage(`Awesome! +${pts}`);
    }
  }, [input, puzzle, foundWords, score]);

  const handleShuffle = () => {
    const shuffled = [...outerLetters].sort(() => Math.random() - 0.5);
    setOuterLetters(shuffled);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleEnter();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else {
        const char = e.key.toUpperCase();
        if (/^[A-Z]$/.test(char)) {
          if (char === puzzle.center || puzzle.outer.includes(char)) {
            handleInput(char);
          } else {
            // Shake if wrong letter typed
            setInvalidShake(true);
            setTimeout(() => setInvalidShake(false), 400);
          }
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleEnter, handleDelete, puzzle]);

  if (!loaded) return null;

  // Honeycomb math
  // Top, TopRight, BottomRight, Bottom, BottomLeft, TopLeft
  const hexRadius = 55;
  const positions = [
    { x: 0, y: -hexRadius * 1.8 },
    { x: hexRadius * 1.5, y: -hexRadius * 0.9 },
    { x: hexRadius * 1.5, y: hexRadius * 0.9 },
    { x: 0, y: hexRadius * 1.8 },
    { x: -hexRadius * 1.5, y: hexRadius * 0.9 },
    { x: -hexRadius * 1.5, y: -hexRadius * 0.9 },
  ];

  return (
    <ToolLayout
      title="SpellBee Clone"
      description="Make as many words as possible from 7 letters in a honeycomb grid. Find the pangram!"
      slug="spellbee"
      howToUse={[
        "Create words using letters from the honeycomb.",
        "Words must contain at least 4 letters.",
        "Words MUST include the center letter.",
        "Our word list does not include words that are obscure, hyphenated, or proper nouns.",
        "Letters can be used more than once."
      ]}
      features={[
        "Daily Puzzles: A curated honeycomb every single day.",
        "Pangrams: Every puzzle has at least one pangram (uses all 7 letters) for +7 bonus points.",
        "Progression Ranks: Level up from Beginner to Queen Bee based on your percentage of total points.",
        "Local Storage: Your found words are saved so you can come back later in the day."
      ]}
      faqs={[
        {
          question: "How is the score calculated?",
          answer: "4-letter words are 1 point. 5-letter words are 5 points, 6-letter words are 6 points, etc. A pangram gets an additional 7 bonus points!"
        },
        {
          question: "What is a Pangram?",
          answer: "A pangram is a word that uses every single letter in the honeycomb at least once."
        }
      ]}
    >
      <div className="max-w-4xl mx-auto pb-20 relative">

        {/* Top Header / Progress */}
        <div className="flex flex-col items-center mb-10">
          <div className="flex items-center justify-between w-full max-w-[400px] mb-4 bg-zinc-100 dark:bg-zinc-800 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-700 shadow-sm">
             <div className="flex items-center gap-3">
               <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center text-2xl shadow-inner">
                 🐝
               </div>
               <div>
                 <h2 className="font-black text-xl leading-tight">{currentRank.name}</h2>
                 <p className="text-sm font-bold text-zinc-500">
                   {score} <span className="opacity-60">pts</span>
                 </p>
               </div>
             </div>
             
             <div className="text-right">
               <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">Rank Progress</p>
               <div className="flex items-center gap-2">
                 <div className="w-24 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                     style={{ width: `${scorePercent}%` }}
                   />
                 </div>
                 <span className="text-xs font-bold w-8">{scorePercent}%</span>
               </div>
             </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-start justify-center gap-12">
          
          {/* Game Board Column */}
          <div className="flex flex-col items-center w-full lg:w-auto order-2 lg:order-1 relative">
            
            {/* Input Display */}
            <div className="h-16 mb-6 flex items-center justify-center relative w-full">
              <AnimatePresence>
                {message && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute z-10 bg-black text-white px-4 py-2 rounded-xl text-sm font-bold tracking-widest uppercase shadow-lg"
                  >
                    {message}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div 
                animate={invalidShake ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
                className={`text-4xl font-black tracking-widest uppercase transition-opacity ${message ? 'opacity-0' : 'opacity-100'}`}
              >
                {input ? (
                  <span className="flex">
                    {input.split('').map((char, i) => (
                      <span key={i} className={char === puzzle.center ? "text-yellow-500" : "text-black dark:text-white"}>
                        {char}
                      </span>
                    ))}
                    <span className="w-1 h-10 bg-yellow-400 ml-1 animate-pulse" />
                  </span>
                ) : (
                  <span className="w-1 h-10 bg-yellow-400 animate-pulse inline-block" />
                )}
              </motion.div>
            </div>

            {/* Honeycomb */}
            <div className="relative w-[300px] h-[300px] flex items-center justify-center">
              
              {/* Center Letter */}
              <button
                onClick={() => handleInput(puzzle.center)}
                className="absolute z-10 hover:scale-105 active:scale-95 transition-transform"
                style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
              >
                <div className="w-[100px] h-[115px] bg-yellow-400 flex items-center justify-center shadow-inner">
                  <span className="text-4xl font-black text-black">{puzzle.center}</span>
                </div>
              </button>

              {/* Outer Letters */}
              {outerLetters.map((letter, i) => (
                <button
                  key={letter}
                  onClick={() => handleInput(letter)}
                  className="absolute hover:scale-105 active:scale-95 transition-all duration-300"
                  style={{ 
                    clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                    transform: `translate(${positions[i].x}px, ${positions[i].y}px)`
                  }}
                >
                  <div className="w-[100px] h-[115px] bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center shadow-inner">
                    <span className="text-4xl font-black text-black dark:text-white">{letter}</span>
                  </div>
                </button>
              ))}

            </div>

            {/* Controls */}
            <div className="flex items-center gap-4 mt-12">
              <button 
                onClick={handleDelete}
                className="w-20 h-14 rounded-full border-2 border-zinc-200 dark:border-zinc-700 font-bold uppercase tracking-wider hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center justify-center"
              >
                Delete
              </button>
              <button 
                onClick={handleShuffle}
                className="w-14 h-14 rounded-full border-2 border-zinc-200 dark:border-zinc-700 font-bold uppercase hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center justify-center"
              >
                <RefreshCw className="w-5 h-5 text-black dark:text-white" />
              </button>
              <button 
                onClick={handleEnter}
                className="w-20 h-14 rounded-full border-2 border-zinc-200 dark:border-zinc-700 font-bold uppercase tracking-wider hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center justify-center"
              >
                Enter
              </button>
            </div>

          </div>

          {/* Found Words Column (Desktop) */}
          <div className="hidden lg:flex flex-col w-[300px] bg-zinc-50 dark:bg-zinc-900/50 rounded-3xl border-2 border-zinc-100 dark:border-zinc-800 overflow-hidden h-[500px] order-1 lg:order-2">
            <div className="p-4 border-b-2 border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-900">
               <h3 className="font-bold">Words Found</h3>
               <span className="bg-yellow-400 text-black px-2 py-0.5 rounded-full text-xs font-black">{foundWords.length}</span>
            </div>
            <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-2">
              {foundWords.length === 0 ? (
                <div className="text-zinc-400 text-sm italic text-center mt-10">Your words will appear here...</div>
              ) : (
                [...foundWords].reverse().map(word => (
                  <div key={word} className="text-lg font-bold border-b border-zinc-100 dark:border-zinc-800/50 pb-2 flex items-center gap-2">
                    {puzzle.pangrams.includes(word) && <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />}
                    <span className={puzzle.pangrams.includes(word) ? "text-orange-500" : ""}>{word}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Mobile Found Words Button */}
          <div className="lg:hidden w-full flex justify-center order-1 mb-8">
            <button 
              onClick={() => setShowWordList(true)}
              className="bg-white dark:bg-zinc-800 border-2 border-zinc-200 dark:border-zinc-700 px-6 py-3 rounded-full font-bold flex items-center gap-3 shadow-sm w-full max-w-[300px] justify-between"
            >
              <span>View Found Words</span>
              <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-sm font-black">{foundWords.length}</span>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Word List Modal */}
      <AnimatePresence>
        {showWordList && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed inset-0 z-50 bg-white dark:bg-zinc-900 flex flex-col"
          >
            <div className="p-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
              <div className="font-black text-xl">Words Found ({foundWords.length})</div>
              <button 
                onClick={() => setShowWordList(false)}
                className="w-10 h-10 bg-zinc-200 dark:bg-zinc-800 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="columns-2 gap-6">
                {[...foundWords].reverse().map(word => (
                  <div key={word} className="text-lg font-bold border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-3 flex items-center gap-2">
                    {puzzle.pangrams.includes(word) && <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />}
                    <span className={puzzle.pangrams.includes(word) ? "text-orange-500" : ""}>{word}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </ToolLayout>
  );
}
