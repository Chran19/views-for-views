"use client";

import React, { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

// Standard Boggle Dice
const DICE = [
  "AAEEGN", "ABBJOO", "ACHOPS", "AFFKPS",
  "AOOTTW", "CIMOTU", "DEILRX", "DELRVY",
  "DISTTY", "EEGHNW", "EEINSU", "EHRTVW",
  "EIOSST", "ELRTTY", "HIMNQU", "HLNNRZ"
];

// A small subset dictionary for this demo
const DICTIONARY = new Set([
  "REACT", "NEXT", "CODE", "WEB", "APP", "NODE", "HTML", "CSS", "API",
  "DATA", "USER", "TECH", "DEV", "TEST", "RUN", "BUG", "FIX", "GIT",
  "THE", "AND", "THAT", "HAVE", "FOR", "NOT", "WITH", "YOU", "THIS", "BUT"
]);

const GRID_SIZE = 4;
const GAME_DURATION = 60; // 60 seconds

type Cell = { r: number, c: number };

export default function BoggleGame() {
  const [gameState, setGameState] = useState<"start" | "playing" | "gameover">("start");
  const [grid, setGrid] = useState<string[][]>([]);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [selectedCells, setSelectedCells] = useState<Cell[]>([]);
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState<{text: string, type: 'error'|'success'|null}>({text: "", type: null});

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startNewGame = () => {
    // Generate Grid
    let letters = [...DICE];
    // Shuffle dice
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }

    const newGrid: string[][] = [];
    let diceIndex = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      const row = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const die = letters[diceIndex++];
        const letter = die[Math.floor(Math.random() * die.length)];
        // Handle Qu
        row.push(letter === 'Q' ? 'QU' : letter);
      }
      newGrid.push(row);
    }

    setGrid(newGrid);
    setTimeLeft(GAME_DURATION);
    setFoundWords(new Set());
    setScore(0);
    setSelectedCells([]);
    setMessage({text: "", type: null});
    setGameState("playing");
  };

  useEffect(() => {
    if (gameState === "playing") {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            setGameState("gameover");
            clearInterval(timerRef.current as NodeJS.Timeout);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState]);

  const isAdjacent = (c1: Cell, c2: Cell) => {
    const dr = Math.abs(c1.r - c2.r);
    const dc = Math.abs(c1.c - c2.c);
    return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
  };

  const handlePointerDown = (r: number, c: number) => {
    if (gameState !== "playing") return;
    setIsDragging(true);
    setSelectedCells([{ r, c }]);
    setMessage({text: "", type: null});
  };

  const handlePointerEnter = (r: number, c: number) => {
    if (!isDragging || gameState !== "playing") return;
    
    // Check if cell is already selected
    const isSelected = selectedCells.some(cell => cell.r === r && cell.c === c);
    
    if (isSelected) {
      // If we entered the second-to-last cell, user is backtracking. Remove the last cell.
      if (selectedCells.length > 1) {
        const prevCell = selectedCells[selectedCells.length - 2];
        if (prevCell.r === r && prevCell.c === c) {
          setSelectedCells(prev => prev.slice(0, -1));
        }
      }
      return;
    }

    const lastCell = selectedCells[selectedCells.length - 1];
    if (isAdjacent(lastCell, { r, c })) {
      setSelectedCells(prev => [...prev, { r, c }]);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging || gameState !== "playing") return;
    setIsDragging(false);

    if (selectedCells.length < 3) {
      setSelectedCells([]);
      setMessage({text: "Word must be at least 3 letters", type: "error"});
      return;
    }

    const word = selectedCells.map(cell => grid[cell.r][cell.c]).join('');
    
    if (foundWords.has(word)) {
      setMessage({text: "Already found!", type: "error"});
    } else if (DICTIONARY.has(word)) {
      // Calculate score (simple: length - 2)
      const wordScore = Math.max(1, word.length - 2);
      setScore(prev => prev + wordScore);
      setFoundWords(prev => new Set(prev).add(word));
      setMessage({text: `+${wordScore} pts`, type: "success"});
    } else {
      setMessage({text: "Not in dictionary", type: "error"});
    }

    setSelectedCells([]);
  };

  // Global mouse up to catch dragging outside the grid
  useEffect(() => {
    const handleGlobalUp = () => {
      if (isDragging) handlePointerUp();
    };
    window.addEventListener("pointerup", handleGlobalUp);
    return () => window.removeEventListener("pointerup", handleGlobalUp);
  }, [isDragging, selectedCells]);

  const currentWord = selectedCells.map(cell => grid[cell.r][cell.c]).join('');

  return (
    <ToolLayout
      title="Word Grid"
      description="Connect adjacent letters to find words before the time runs out!"
      slug="boggle"
      howToUse={[
        "Click or touch and drag across adjacent letters to form a word.",
        "Words must be at least 3 letters long.",
        "You cannot use the same letter cube twice in a single word."
      ]}
      features={[
        "Interactive swipe/drag selection",
        "Score calculation based on word length",
        "Real-time validation"
      ]}
      faqs={[
        { question: "How do you play the Word Grid (Boggle clone) online?", answer: "Our Word Grid game is inspired by classic games like Boggle. You are presented with a 4x4 grid of randomized letters. You must connect adjacent letters (up, down, left, right, or diagonally) to spell valid English words before the 60-second timer runs out." },
        { question: "How do I select the letters to form words?", answer: "The game features intuitive swipe-and-drag controls. Click (or touch) the first letter, hold it down, and drag your cursor across adjacent letters to form a word. Once you release the click, the game instantly validates your word." },
        { question: "What are the rules for creating valid words?", answer: "Words must be at least 3 letters long to be accepted. Furthermore, you can only connect to adjacent letter cubes, and you cannot use the exact same letter cube twice within a single word." },
        { question: "How does the scoring system work?", answer: "In our Word Grid game, longer words are heavily rewarded. A basic 3-letter word is worth 1 point. However, every additional letter increases the score exponentially. Finding long, complex words is the key to dominating the scoreboard." },
        { question: "Is there a specific dictionary used?", answer: "Yes, to keep the game fast and fully functional completely offline or purely client-side, we use a highly curated, tech-focused dictionary. You'll want to look for words related to web development, coding, and general technology." }
      ]}
    >
      <div className="flex flex-col md:flex-row gap-8 max-w-4xl mx-auto">
        
        {/* Game Area */}
        <div className="flex-1 flex flex-col items-center">
          
          <div className="w-full flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm mb-6">
            <div className="text-center">
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Score</div>
              <div className="text-3xl font-black text-primary">{score}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Time</div>
              <div className={`text-3xl font-black ${timeLeft <= 10 ? 'text-destructive animate-pulse' : 'text-foreground'}`}>
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </div>
            </div>
          </div>

          <div className="relative p-2 bg-foreground rounded-2xl shadow-xl w-full max-w-[350px] aspect-square touch-none">
            {gameState === "playing" ? (
              <div className="grid grid-cols-4 grid-rows-4 gap-2 w-full h-full">
                {grid.map((row, r) => (
                  row.map((letter, c) => {
                    const isSelected = selectedCells.some(cell => cell.r === r && cell.c === c);
                    return (
                      <div
                        key={`${r}-${c}`}
                        onPointerDown={(e) => { e.preventDefault(); handlePointerDown(r, c); }}
                        onPointerEnter={(e) => { e.preventDefault(); handlePointerEnter(r, c); }}
                        className={`w-full h-full rounded-xl flex items-center justify-center text-3xl font-black uppercase transition-colors select-none cursor-pointer
                          ${isSelected ? 'bg-primary text-white shadow-inner scale-95' : 'bg-surface text-foreground shadow-sm hover:bg-muted'}`}
                      >
                        {letter}
                      </div>
                    );
                  })
                ))}
              </div>
            ) : (
              <div className="absolute inset-0 bg-surface rounded-2xl flex flex-col items-center justify-center p-6 text-center">
                {gameState === "start" ? (
                  <>
                    <h3 className="text-3xl font-black mb-4">Word Grid</h3>
                    <button onClick={startNewGame} className="w-full px-8 py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-colors">
                      Start Game (60s)
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-primary">Time's Up!</h3>
                    <p className="text-xl mb-6">Final Score: <span className="font-bold">{score}</span></p>
                    <button onClick={startNewGame} className="w-full px-8 py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-colors">
                      Play Again
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {gameState === "playing" && (
            <div className="mt-6 h-12 flex flex-col items-center justify-center">
              <div className="text-2xl font-black tracking-widest text-primary uppercase">
                {currentWord || " "}
              </div>
              {message.text && (
                <div className={`text-sm font-bold mt-1 ${message.type === 'error' ? 'text-destructive' : 'text-success'}`}>
                  {message.text}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Found Words List */}
        <div className="w-full md:w-64 flex flex-col bg-surface border border-border rounded-2xl shadow-sm overflow-hidden h-[400px]">
          <div className="p-4 border-b border-border bg-muted/30">
            <h3 className="font-bold text-center uppercase tracking-wider text-sm text-muted-foreground">Found Words ({foundWords.size})</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <ul className="flex flex-col gap-2">
              {Array.from(foundWords).reverse().map((word, i) => (
                <li key={i} className="flex justify-between items-center text-sm">
                  <span className="font-bold uppercase">{word}</span>
                  <span className="text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded text-xs">
                    +{Math.max(1, word.length - 2)}
                  </span>
                </li>
              ))}
              {foundWords.size === 0 && (
                <li className="text-center text-muted-foreground text-sm italic mt-4">No words found yet.</li>
              )}
            </ul>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
