"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Trophy, Heart, Flame, Lightbulb } from "lucide-react";

// --- Data & Constants ---
const WORD_CATEGORIES = {
  normal: { label: "General & Wild West", words: ["SHERIFF", "BOUNTY", "SALOON", "DESERT", "OUTLAW", "WANTED", "HORSESHOE", "COWBOY", "RANCH", "CACTUS", "STALLION", "REVOLVER"] },
  tech: { label: "Tech & Coding", words: ["REACT", "NEXTJS", "TAILWIND", "TYPESCRIPT", "JAVASCRIPT", "COMPONENT", "HOOKS", "FRONTEND", "DEVELOPER", "SERVER", "BROWSER", "PROGRAMMING", "APPLICATION", "WEBSITE", "DATABASE", "DOCKER", "KUBERNETES", "PYTHON", "ALGORITHM"] },
  anime: { label: "Anime & Manga", words: ["SHONEN", "HOKAGE", "BANKAI", "CHAKRA", "SAIYAN", "SHINIGAMI", "ALCHEMIST", "JUTSU", "OTSUTSUKI", "NAKAMA", "SAMURAI", "NINJA", "TITAN", "BRAWLER", "MECHA", "DEMON", "HERO"] },
  scifi: { label: "Sci-Fi & Heroes", words: ["VIGILANTE", "MULTIVERSE", "STARSHIP", "CYBORG", "KRYPTON", "SIDEKICK", "TELEPORT", "GALAXY", "MUTANT", "SYMBIOTE", "INFINITY", "DIMENSION", "COSMIC", "ASTEROID", "ORBIT"] },
  gaming: { label: "Gaming", words: ["RESPAWN", "SPEEDRUN", "LOOTBOX", "BOSSFIGHT", "SANDBOX", "DUNGEON", "RETRO", "MULTIPLAYER", "CONSOLE", "GLITCH", "CHECKPOINT", "JOYSTICK", "ACHIEVEMENT", "ARCADE", "QUEST"] }
};

const THEMES = [
  { id: "wildwest", label: "Wild West (Normal)" },
  { id: "ninja", label: "Shadow Shinobi" },
  { id: "mecha", label: "Cyber Mecha" },
  { id: "astronaut", label: "Astro Balloonist" }
] as const;

type ThemeID = typeof THEMES[number]["id"];
const MAX_MISTAKES = 6;

// --- SVG Theme Components ---

const WildWestSVG = ({ mistakes, status }: { mistakes: number, status: string }) => {
  return (
      <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-orange-400 to-amber-200">
      <div className="absolute top-10 right-20 w-24 h-24 rounded-full bg-[#fef08a] blur-sm" />
      <motion.div animate={{ x: ["100vw", "-100vw"] }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} className="absolute top-20 left-0 w-32 h-8 bg-white/40 rounded-full blur-md" />
      <motion.div animate={{ x: ["100vw", "-100vw"] }} transition={{ duration: 25, repeat: Infinity, ease: "linear", delay: 5 }} className="absolute top-10 left-40 w-48 h-12 bg-white/30 rounded-full blur-md" />
      
      <svg viewBox="0 0 200 200" className="w-full h-full absolute inset-0 drop-shadow-md">
        <path d="M 0 160 Q 50 140 100 160 T 200 160 L 200 200 L 0 200 Z" fill="#d97706" />
        <path d="M 20 170 L 20 40 L 100 40 L 100 60" stroke="#78350f" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 20 70 L 50 40" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
        
        {status === 'lost' ? (
          <g className="animate-in fade-in zoom-in duration-500">
            <rect x="60" y="80" width="80" height="80" fill="#a1a1aa" stroke="#3f3f46" strokeWidth="4" />
            <rect x="65" y="85" width="70" height="70" fill="#27272a" />
            <line x1="75" y1="85" x2="75" y2="155" stroke="#71717a" strokeWidth="4" />
            <line x1="95" y1="85" x2="95" y2="155" stroke="#71717a" strokeWidth="4" />
            <line x1="115" y1="85" x2="115" y2="155" stroke="#71717a" strokeWidth="4" />
            <circle cx="100" cy="120" r="15" fill="#fcd34d" />
            <path d="M 95 125 Q 100 120 105 125" stroke="#1c1917" strokeWidth="2" fill="none" />
            <circle cx="95" cy="115" r="2" fill="#1c1917" />
            <circle cx="105" cy="115" r="2" fill="#1c1917" />
            <text x="100" y="70" textAnchor="middle" fill="#dc2626" fontSize="16" fontWeight="bold" className="drop-shadow-md">BUSTED!</text>
          </g>
        ) : (
          <g className={`transition-all duration-300 ${status === 'won' ? 'translate-y-10 scale-110' : ''}`}>
            <line x1="100" y1="60" x2="100" y2="85" stroke="#b45309" strokeWidth="2" />
            {mistakes > 0 && (
               <g>
                 <circle cx="100" cy="95" r="12" fill="#fcd34d" />
                 <circle cx="95" cy="92" r="2" fill="#1c1917" />
                 <circle cx="105" cy="92" r="2" fill="#1c1917" />
                 {mistakes >= 5 ? (
                   <circle cx="100" cy="100" r="3" fill="#1c1917" />
                 ) : (
                   <path d="M 96 100 Q 100 104 104 100" stroke="#1c1917" strokeWidth="1.5" fill="none" />
                 )}
               </g>
            )}
            {mistakes < 1 && <path d="M 82 85 L 118 85 Q 100 70 82 85 Z" fill="#78350f" />}
            {mistakes > 1 && <rect x="95" y="107" width="10" height="25" fill="#3b82f6" />}
            {mistakes > 2 && (
               <g>
                 <line x1="95" y1="110" x2="80" y2="125" stroke="#fcd34d" strokeWidth="3" strokeLinecap="round" />
                 <line x1="105" y1="110" x2="120" y2="125" stroke="#fcd34d" strokeWidth="3" strokeLinecap="round" />
               </g>
            )}
            {mistakes > 1 && mistakes < 4 && (
               <polygon points="100,110 102,113 105,113 102,116 103,119 100,117 97,119 98,116 95,113 98,113" fill="#fbbf24" />
            )}
            {mistakes > 4 && (
               <g>
                 <line x1="97" y1="132" x2="90" y2="155" stroke="#1d4ed8" strokeWidth="4" strokeLinecap="round" />
                 <line x1="103" y1="132" x2="110" y2="155" stroke="#1d4ed8" strokeWidth="4" strokeLinecap="round" />
               </g>
            )}
            {mistakes > 4 && status !== 'lost' && (
               <g>
                 <rect x="85" y="152" width="8" height="6" fill="#78350f" />
                 <rect x="107" y="152" width="8" height="6" fill="#78350f" />
               </g>
            )}
          </g>
        )}
      </svg>
      
      <motion.div animate={{ x: ["-10vw", "110vw"], rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }} className="absolute bottom-4 left-0 text-amber-900 opacity-60">
        <svg width="40" height="40" viewBox="0 0 40 40"><path d="M20 5 C 10 10, 30 15, 20 35 C 5 20, 35 25, 20 5 Z" stroke="currentColor" strokeWidth="2" fill="none" /><circle cx="20" cy="20" r="10" stroke="currentColor" strokeWidth="1" fill="none" /></svg>
      </motion.div>
    </div>
  );
};

const NinjaSVG = ({ mistakes, status }: { mistakes: number, status: string }) => {
  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-900">
      <div className="absolute top-10 right-10 w-40 h-40 rounded-full bg-red-600/80 blur-[2px]" />
      
      {Array.from({ length: 15 }).map((_, i) => (
        <motion.div 
          key={i} 
          animate={{ y: ["-20px", "600px"], x: [Math.random() * 100, Math.random() * 300], rotate: 360 }} 
          transition={{ duration: 5 + Math.random() * 5, repeat: Infinity, ease: "linear", delay: Math.random() * 5 }} 
          className="absolute top-0 left-0 w-3 h-3 bg-pink-400 rounded-tl-full rounded-br-full opacity-60" 
        />
      ))}
      
      <svg viewBox="0 0 200 200" className="w-full h-full absolute inset-0 drop-shadow-md">
        <path d="M 30 140 L 30 200 M 170 140 L 170 200 M 20 150 L 180 150 M 40 160 L 160 160 M 100 160 L 100 200" stroke="#450a0a" strokeWidth="8" fill="none" opacity="0.4" />
        <path d="M 10 30 L 140 30 L 140 50" stroke="#27272a" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M 140 40 L 140 80" stroke="#71717a" strokeWidth="4" strokeDasharray={mistakes >= 4 ? "4 2" : "none"} />
        
        {status === 'lost' ? (
          <g className="animate-in fade-in duration-500">
            <rect x="120" y="80" width="40" height="70" rx="8" fill="#52525b" stroke="#27272a" strokeWidth="3" />
            <ellipse cx="140" cy="80" rx="20" ry="6" fill="#71717a" />
            <path d="M 125 100 L 155 100 M 125 120 L 155 120" stroke="#3f3f46" strokeWidth="3" />
            <text x="140" y="165" textAnchor="middle" fill="#f87171" fontSize="12" fontWeight="bold">KAWARIMI!</text>
            <circle cx="100" cy="110" r="25" fill="rgba(255,255,255,0.2)" className="animate-pulse" />
            <circle cx="170" cy="115" r="28" fill="rgba(255,255,255,0.2)" className="animate-pulse" />
            <circle cx="140" cy="120" r="35" fill="rgba(255,255,255,0.3)" className="animate-pulse" />
          </g>
        ) : (
          <g className={`transition-all duration-300 ${status === 'won' ? 'translate-y-[-10px]' : ''}`}>
             {mistakes > 0 && (
               <g>
                 <circle cx="140" cy="95" r="22" fill="#18181b" />
                 <ellipse cx="140" cy="98" rx="16" ry="10" fill="#fcd34d" />
                 <path d="M 124 98 Q 140 112 156 98 L 156 108 Q 140 120 124 108 Z" fill="#09090b" />
                 <rect x="122" y="80" width="36" height="8" rx="2" fill="#52525b" />
                 <circle cx="140" cy="84" r="2" fill="#3f3f46" />
                 <ellipse cx="132" cy="94" rx={status === 'won' ? 5 : 4} ry={status === 'won' ? 2 : 3} fill="#f87171" />
                 <ellipse cx="148" cy="94" rx={status === 'won' ? 5 : 4} ry={status === 'won' ? 2 : 3} fill="#f87171" />
                 {mistakes >= 4 && <path d="M 118 84 C 118 88 116 90 114 90 C 112 90 112 88 114 84 Z" fill="#60a5fa" className="animate-bounce" />}
               </g>
             )}
             {mistakes > 1 && (
               <g>
                 <path d="M 125 116 L 155 116 L 158 145 L 122 145 Z" fill="#18181b" />
                 <path d="M 125 116 Q 100 122 80 114 Q 100 129 125 122 Z" fill="#b91c1c" className={status !== 'won' ? "animate-pulse" : ""} />
               </g>
             )}
             {mistakes > 2 && <path d="M 125 120 L 115 95 A 5 5 0 0 1 125 90 L 132 116 Z" fill="#27272a" />}
             {mistakes > 3 && <path d="M 155 120 L 175 135 A 5 5 0 0 1 170 143 L 150 125 Z" fill="#27272a" />}
             {mistakes > 4 && (
               <g>
                 <rect x="125" y="145" width="10" height="20" rx="3" fill="#09090b" />
                 <rect x="145" y="145" width="10" height="20" rx="3" fill="#09090b" />
                 <rect x="124" y="160" width="12" height="5" fill="#f4f4f5" />
                 <rect x="144" y="160" width="12" height="5" fill="#f4f4f5" />
               </g>
             )}
          </g>
        )}
      </svg>
    </div>
  );
};

const MechaSVG = ({ mistakes, status }: { mistakes: number, status: string }) => {
  return (
    <div className="w-full h-full relative overflow-hidden bg-black">
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(6, 182, 212, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(6, 182, 212, 0.5) 1px, transparent 1px)', backgroundSize: '40px 40px', transform: 'perspective(500px) rotateX(60deg)', transformOrigin: 'bottom' }} />
      {Array.from({ length: 12 }).map((_, i) => (
        <motion.div key={i} animate={{ y: ["-20px", "600px"] }} transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, ease: "linear" }} className="absolute text-cyan-500/30 font-mono text-xs" style={{ left: `${Math.random() * 100}%` }}>
          1010<br/>0101
        </motion.div>
      ))}

      <svg viewBox="0 0 200 200" className="w-full h-full absolute inset-0 drop-shadow-lg">
        <rect x="50" y="20" width="100" height="160" rx="15" stroke="#0891b2" strokeWidth="4" fill="none" opacity={status === 'lost' ? "0.8" : "0.3"} strokeDasharray={status === 'lost' ? "none" : "10 5"} className={status === 'playing' ? "animate-pulse" : ""} />
        <rect x="85" y="110" width="30" height="40" rx="5" fill="#1e293b" />
        <circle cx="100" cy="75" r="18" fill="#1e293b" />
        <rect x="90" y="90" width="20" height="25" fill="#334155" />
        <g className={`transition-all duration-500 ${status === 'lost' ? 'translate-y-10 opacity-50' : status === 'won' ? 'translate-y-[-20px] scale-110' : ''}`}>
          {mistakes < 6 && (
            <g>
              <path d="M 80 75 A 20 20 0 0 1 120 75 L 120 90 A 10 10 0 0 1 80 90 Z" fill="#0f172a" />
              {mistakes < 5 ? (
                <rect x="85" y="72" width="30" height="8" rx="4" fill="#22d3ee" className="animate-pulse" />
              ) : (
                <g>
                  <circle cx="92" cy="76" r="3" fill="#ef4444" />
                  <circle cx="108" cy="76" r="3" fill="#ef4444" />
                  <path d="M 95 85 Q 100 80 105 85" stroke="#ef4444" strokeWidth="2" fill="none" />
                </g>
              )}
            </g>
          )}
          {mistakes < 6 && (
            <g>
              <path d="M 75 100 L 125 100 L 115 130 L 85 130 Z" fill="#1e293b" />
              <circle cx="100" cy="115" r="10" fill={mistakes < 4 ? "#22d3ee" : "#ef4444"} className={mistakes < 4 ? "animate-pulse" : "animate-bounce"} />
            </g>
          )}
          {mistakes < 3 && (
            <g>
              <path d="M 75 100 L 55 120 L 65 130 L 85 110 Z" fill="#334155" />
              <circle cx="60" cy="125" r="6" fill="#22d3ee" />
            </g>
          )}
          {mistakes < 4 && (
            <g>
              <path d="M 125 100 L 145 120 L 135 130 L 115 110 Z" fill="#334155" />
              <circle cx="140" cy="125" r="6" fill="#22d3ee" />
            </g>
          )}
          {mistakes < 5 && (
            <g>
              <rect x="82" y="130" width="12" height="30" rx="3" fill="#334155" />
              <rect x="106" y="130" width="12" height="30" rx="3" fill="#334155" />
              {status !== 'lost' && (
                <g className="animate-pulse">
                  <polygon points="82,160 94,160 88,180" fill="#f59e0b" />
                  <polygon points="106,160 118,160 112,180" fill="#f59e0b" />
                </g>
              )}
            </g>
          )}
          {mistakes < 1 && status === 'playing' && (
            <circle cx="100" cy="105" r="55" fill="rgba(34, 211, 238, 0.15)" stroke="#22d3ee" strokeWidth="2" className="animate-pulse" />
          )}
        </g>
        {status === 'lost' && (
          <g className="animate-in fade-in duration-500">
            <line x1="50" y1="50" x2="150" y2="50" stroke="#ef4444" strokeWidth="3" opacity="0.8" />
            <line x1="50" y1="90" x2="150" y2="90" stroke="#ef4444" strokeWidth="3" opacity="0.8" />
            <line x1="50" y1="130" x2="150" y2="130" stroke="#ef4444" strokeWidth="3" opacity="0.8" />
            <line x1="50" y1="170" x2="150" y2="170" stroke="#ef4444" strokeWidth="3" opacity="0.8" />
            <text x="100" y="100" textAnchor="middle" fill="#ef4444" fontSize="18" fontWeight="bold" transform="rotate(-30 100 100)">LOCKED</text>
          </g>
        )}
      </svg>
    </div>
  );
};

const AstronautSVG = ({ mistakes, status }: { mistakes: number, status: string }) => {
  const balloons = [
    { cx: 80, cy: 30, color: "#ef4444", drop: 1 },
    { cx: 120, cy: 30, color: "#3b82f6", drop: 2 },
    { cx: 60, cy: 50, color: "#10b981", drop: 3 },
    { cx: 140, cy: 50, color: "#f59e0b", drop: 4 },
    { cx: 90, cy: 15, color: "#8b5cf6", drop: 5 },
    { cx: 110, cy: 15, color: "#ec4899", drop: 6 },
  ];
  const fallSpeed = status === 'lost' ? 0.3 : Math.max(0.5, 3 - mistakes * 0.4);

  return (
    <div className={`w-full h-full relative overflow-hidden transition-colors duration-1000 ${status === 'lost' ? 'bg-amber-100' : (mistakes > 3 ? 'bg-blue-300' : 'bg-slate-900')}`}>
      {mistakes <= 3 && Array.from({ length: 15 }).map((_, i) => (
        <motion.div key={`star-${i}`} animate={{ y: ["-10px", "600px"] }} transition={{ duration: fallSpeed + Math.random()*2, repeat: Infinity, ease: "linear" }} className="absolute bg-white rounded-full opacity-60" style={{ left: `${Math.random() * 100}%`, width: `${Math.random()*3+1}px`, height: `${Math.random()*3+1}px` }} />
      ))}
      {mistakes > 1 && Array.from({ length: 8 }).map((_, i) => (
        <motion.div key={`cloud-${i}`} animate={{ y: ["-50px", "600px"] }} transition={{ duration: fallSpeed, repeat: Infinity, ease: "linear", delay: Math.random() }} className="absolute bg-white/40 rounded-full blur-md w-32 h-10" style={{ left: `${Math.random() * 80}%` }} />
      ))}

      {status === 'lost' && (
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-amber-600 rounded-t-[50%] flex items-center justify-center animate-in slide-in-from-bottom duration-300 z-10">
           <div className="w-40 h-16 bg-amber-800 rounded-[50%] flex items-center justify-center -mt-16 relative">
              <span className="text-yellow-300 font-black text-3xl italic drop-shadow-md rotate-[-10deg]">BONK!</span>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0 bg-white/50 rounded-full blur-lg" />
           </div>
        </div>
      )}

      <svg viewBox="0 0 200 200" className="w-full h-full absolute inset-0 drop-shadow-md z-20">
        <g className={`transition-all duration-700 ${status === 'lost' ? 'translate-y-[100px] rotate-[160deg]' : status === 'won' ? 'translate-y-[-20px] scale-110' : 'translate-y-0'}`}>
          {balloons.map((b, i) => (
            mistakes < b.drop && <line key={`line-${i}`} x1={b.cx} y1={b.cy + 15} x2="100" y2="100" stroke="#cbd5e1" strokeWidth="1.5" />
          ))}
          <rect x="85" y="105" width="30" height="35" rx="8" fill="#f8fafc" />
          <path d="M 85 115 L 75 135 A 5 5 0 0 0 85 135 L 90 120 Z" fill="#e2e8f0" />
          <path d="M 115 115 L 125 135 A 5 5 0 0 1 115 135 L 110 120 Z" fill="#e2e8f0" />
          <rect x="88" y="140" width="10" height="15" rx="4" fill="#f8fafc" />
          <rect x="102" y="140" width="10" height="15" rx="4" fill="#f8fafc" />
          <rect x="87" y="150" width="12" height="8" rx="2" fill="#ef4444" />
          <rect x="101" y="150" width="12" height="8" rx="2" fill="#ef4444" />
          {status === 'won' && (
            <g>
              <rect x="75" y="110" width="50" height="25" rx="4" fill="#cbd5e1" />
              <polygon points="85,135 95,135 90,150" fill="#f59e0b" className="animate-pulse" />
              <polygon points="105,135 115,135 110,150" fill="#f59e0b" className="animate-pulse" />
            </g>
          )}
          <circle cx="100" cy="90" r="22" fill="#f8fafc" />
          <ellipse cx="100" cy="92" rx="16" ry="12" fill="#0f172a" />
          {status === 'lost' ? (
            <g>
              <path d="M 92 88 L 98 94 M 98 88 L 92 94" stroke="#fff" strokeWidth="2" />
              <path d="M 102 88 L 108 94 M 108 88 L 102 94" stroke="#fff" strokeWidth="2" />
              <circle cx="100" cy="100" r="3" fill="#fff" />
            </g>
          ) : (
            <g>
              <ellipse cx="94" cy="92" rx="3" ry="4" fill="#fff" />
              <ellipse cx="106" cy="92" rx="3" ry="4" fill="#fff" />
              {mistakes >= 4 ? (
                <path d="M 96 98 Q 100 95 104 98" stroke="#fff" strokeWidth="1.5" fill="none" />
              ) : (
                <path d="M 96 98 Q 100 102 104 98" stroke="#fff" strokeWidth="1.5" fill="none" />
              )}
            </g>
          )}
        </g>
        {status !== 'lost' && balloons.map((b, i) => (
          <g key={`balloon-${i}`} className={`transition-all duration-300 ${mistakes >= b.drop ? 'opacity-0 scale-50' : 'opacity-100 scale-100'}`}>
            <ellipse cx={b.cx} cy={b.cy} rx="14" ry="18" fill={b.color} />
            <ellipse cx={b.cx - 4} cy={b.cy - 6} rx="3" ry="5" fill="rgba(255,255,255,0.4)" transform={`rotate(-30 ${b.cx - 4} ${b.cy - 6})`} />
            <polygon points={`${b.cx - 3},${b.cy + 17} ${b.cx + 3},${b.cy + 17} ${b.cx},${b.cy + 22}`} fill={b.color} />
          </g>
        ))}
      </svg>
    </div>
  );
};


// --- Main Component ---

export default function HangmanGame() {
  const [category, setCategory] = useState<keyof typeof WORD_CATEGORIES>("normal");
  const [theme, setTheme] = useState<ThemeID>("wildwest");
  const [word, setWord] = useState("");
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);

  useEffect(() => {
    const savedScore = localStorage.getItem("hangman_highscore");
    if (savedScore) setHighScore(parseInt(savedScore, 10));
    startNewGame();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startNewGame = (cat?: keyof typeof WORD_CATEGORIES) => {
    const selectedCat = cat || category;
    const wordsList = WORD_CATEGORIES[selectedCat].words;
    const randomWord = wordsList[Math.floor(Math.random() * wordsList.length)];
    
    setWord(randomWord);
    setGuessedLetters(new Set());
    setMistakes(0);
    setStatus("playing");
    setHintUsed(false);
  };

  const handleCategoryChange = (cat: keyof typeof WORD_CATEGORIES) => {
    setCategory(cat);
    startNewGame(cat);
    setStreak(0);
    setScore(0);
  };

  const useHint = () => {
    if (status !== "playing" || hintUsed) return;
    const unrevealed = word.split('').filter(char => !guessedLetters.has(char));
    if (unrevealed.length > 0) {
      const hintLetter = unrevealed[Math.floor(Math.random() * unrevealed.length)];
      setHintUsed(true);
      guessLetter(hintLetter, true);
    }
  };

  const guessLetter = (letter: string, isHint = false) => {
    if (status !== "playing" || guessedLetters.has(letter)) return;

    const newGuessed = new Set(guessedLetters).add(letter);
    setGuessedLetters(newGuessed);

    if (!word.includes(letter)) {
      const newMistakes = mistakes + 1;
      setMistakes(newMistakes);
      
      if (newMistakes >= MAX_MISTAKES) {
        setStatus("lost");
        setStreak(0);
      }
    } else {
      const isWon = word.split('').every(char => newGuessed.has(char));
      if (isWon) {
        setStatus("won");
        
        let points = 100 + ((MAX_MISTAKES - mistakes) * 20);
        if (isHint) points -= 50;
        
        const newScore = score + points;
        const newStreak = streak + 1;
        setScore(newScore);
        setStreak(newStreak);
        
        if (newScore > highScore) {
          setHighScore(newScore);
          localStorage.setItem("hangman_highscore", String(newScore));
        }

        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#06b6d4', '#8b5cf6', '#ec4899']
        });
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        guessLetter(key);
      } else if (e.key === "Enter" && status !== "playing") {
        startNewGame();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guessedLetters, status, word]);

  const keyboardRows = [
    "QWERTYUIOP".split(""),
    "ASDFGHJKL".split(""),
    "ZXCVBNM".split("")
  ];

  return (
    <ToolLayout
      title="Hangman Hero"
      description="Interactive word guessing game. Choose your theme, unlock streaks, and guess the word before time runs out!"
      slug="hangman"
      howToUse={[
        "Select your favorite word category and character theme.",
        "Use your keyboard or tap the letters to guess.",
        "Each incorrect guess damages your character.",
        "Solve the word before the drawing is complete to save them!"
      ]}
      features={[
        "Original Anime, Cyber, and Wild West UI Themes",
        "Multiple categories (Tech, Gaming, Anime, Sci-Fi)",
        "Score & Streak tracking",
        "Fully animated interactive backgrounds"
      ]}
      faqs={[
        { question: "How do you play the Hangman word game online?", answer: "Hangman is a classic word-guessing puzzle. You must guess letters one by one. If you guess incorrectly, your character loses health or falls further." },
        { question: "What happens if I make too many wrong guesses?", answer: "You have a strict limit of 6 incorrect guesses. If you reach 6 mistakes, your character is defeated and you lose your win streak." },
        { question: "Can I use hints?", answer: "Yes, you can click the Hint button to reveal one correct letter, but it will reduce your score reward for winning that round." }
      ]}
    >
      <div className="w-full max-w-6xl mx-auto font-sans">
        
        {/* HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl border border-border mb-6">
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-1.5 text-success font-bold text-lg">
              <Trophy className="w-6 h-6" />
              <span>Score: {score}</span>
            </div>
            <div className="flex items-center gap-1.5 text-orange-500 font-bold text-lg">
              <Flame className="w-6 h-6" />
              <span>Streak: {streak}</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground bg-background px-4 py-2 rounded-full border border-border font-bold">
            <span>Best: {highScore}</span>
          </div>
        </div>

        {/* 2-Column Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          
          {/* LEFT COLUMN: ANIMATED SCENE */}
          <div className="lg:col-span-5 relative w-full h-[400px] lg:h-[600px] rounded-3xl border-4 bg-background border-border overflow-hidden shadow-2xl flex flex-col items-center justify-center">
            
            {/* Health Indicators Overlay */}
            <div className="absolute top-4 right-4 flex gap-1 z-30">
               {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
                 <Heart key={i} className={`w-6 h-6 transition-all duration-300 ${i < (MAX_MISTAKES - mistakes) ? 'text-red-500 fill-red-500 scale-100 drop-shadow-md' : 'text-white/30 fill-none scale-75 opacity-50'}`} />
               ))}
            </div>

            {/* Scene Selectors */}
            {theme === "wildwest" && <WildWestSVG mistakes={mistakes} status={status} />}
            {theme === "ninja" && <NinjaSVG mistakes={mistakes} status={status} />}
            {theme === "mecha" && <MechaSVG mistakes={mistakes} status={status} />}
            {theme === "astronaut" && <AstronautSVG mistakes={mistakes} status={status} />}
            
            {status !== "playing" && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-6 z-40"
              >
                <div className={`text-5xl font-black ${status === 'won' ? 'text-green-400' : 'text-red-400'} drop-shadow-2xl`}>
                  {status === 'won' ? 'VICTORY!' : 'DEFEATED'}
                </div>
                <button 
                  onClick={() => startNewGame()}
                  className="px-8 py-4 bg-white text-black font-black text-xl rounded-full hover:scale-105 active:scale-95 transition-transform shadow-xl"
                >
                  Play Again
                </button>
              </motion.div>
            )}
          </div>

          {/* RIGHT COLUMN: CONTROLS & KEYBOARD */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Word Category</label>
                <select 
                  value={category} 
                  onChange={(e) => handleCategoryChange(e.target.value as any)}
                  className="w-full bg-card border border-border text-foreground text-base rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary appearance-none font-bold cursor-pointer shadow-sm transition-shadow hover:shadow-md"
                >
                  {(Object.keys(WORD_CATEGORIES) as Array<keyof typeof WORD_CATEGORIES>).map((cat) => (
                    <option key={cat} value={cat}>{WORD_CATEGORIES[cat].label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Visual Theme</label>
                <select 
                  value={theme} 
                  onChange={(e) => setTheme(e.target.value as ThemeID)}
                  className="w-full bg-card border border-border text-foreground text-base rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary appearance-none font-bold cursor-pointer shadow-sm transition-shadow hover:shadow-md"
                >
                  {THEMES.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Word Display */}
            <div className="flex gap-2 flex-wrap justify-center min-h-[6rem] my-2 p-6 bg-muted/20 rounded-3xl border border-border shadow-inner">
              <AnimatePresence mode="popLayout">
                {word.split('').map((char, index) => {
                  const isRevealed = guessedLetters.has(char);
                  const isLost = status === "lost";
                  const showChar = isRevealed || isLost;
                  
                  return (
                    <motion.div 
                      key={`${index}-${char}`}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className={`relative w-12 h-16 sm:w-16 sm:h-20 flex items-center justify-center text-4xl sm:text-5xl font-black uppercase rounded-2xl border-b-[6px] 
                        ${isLost && !isRevealed ? 'border-red-600 bg-red-500/10 text-red-500' : 'border-primary/60 bg-card text-foreground shadow-sm'}`}
                    >
                      {showChar && (
                        <motion.span
                          initial={{ y: 10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          className={isLost && !isRevealed ? 'opacity-70' : ''}
                        >
                          {char}
                        </motion.span>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Hint Button */}
            <div className="w-full flex justify-end">
              <button 
                onClick={useHint} 
                disabled={status !== "playing" || hintUsed}
                className="flex items-center gap-2 text-sm font-bold text-foreground hover:bg-muted disabled:opacity-30 transition-colors cursor-pointer bg-muted/50 px-5 py-2.5 rounded-full border border-border shadow-sm"
              >
                <Lightbulb className="w-5 h-5" />
                <span>{hintUsed ? 'Hint Used' : 'Use Hint (-50 pts)'}</span>
              </button>
            </div>

            {/* Keyboard */}
            <div className="w-full flex flex-col gap-2 sm:gap-3 mt-2">
              {keyboardRows.map((row, i) => (
                <div key={i} className="flex justify-center gap-1.5 sm:gap-2">
                  {row.map(key => {
                    const isGuessed = guessedLetters.has(key);
                    const isCorrect = isGuessed && word.includes(key);
                    const isWrong = isGuessed && !word.includes(key);
                    
                    let btnClass = "bg-card hover:bg-muted border-2 border-border text-foreground shadow-md cursor-pointer hover:-translate-y-1";
                    if (isCorrect) btnClass = "bg-green-500 text-white border-green-600 shadow-green-500/30 -translate-y-1";
                    if (isWrong) btnClass = "bg-red-500/10 text-red-400 border-red-500/30 opacity-50 shadow-none cursor-not-allowed";

                    return (
                      <button
                        key={key}
                        disabled={isGuessed || status !== "playing"}
                        onClick={() => guessLetter(key)}
                        className={`w-9 h-12 sm:w-14 sm:h-16 rounded-xl font-black text-lg sm:text-2xl transition-all active:scale-95 ${btnClass}`}
                      >
                        {key}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
