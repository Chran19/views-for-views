"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

const WORD_PAIRS = [
  { word: "REACT", hint: "A popular UI library" },
  { word: "NEXTJS", hint: "A React framework" },
  { word: "TAILWIND", hint: "A utility-first CSS framework" },
  { word: "TYPESCRIPT", hint: "JavaScript with syntax for types" },
  { word: "COMPONENT", hint: "Reusable piece of UI" },
  { word: "BROWSER", hint: "Software to access the internet" },
  { word: "DATABASE", hint: "Organized collection of data" },
  { word: "FRONTEND", hint: "The part of the web users see" },
  { word: "BACKEND", hint: "The server side of an application" },
  { word: "DEBUGGING", hint: "Finding and resolving bugs" }
];

export default function AnagramGame() {
  const [gameState, setGameState] = useState<"start" | "playing" | "won">("start");
  const [currentPair, setCurrentPair] = useState(WORD_PAIRS[0]);
  const [scrambled, setScrambled] = useState("");
  const [userInput, setUserInput] = useState("");
  const [score, setScore] = useState(0);
  const [error, setError] = useState(false);

  const scrambleWord = (word: string) => {
    const arr = word.split('');
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    // Prevent scrambling being the same as the word
    if (arr.join('') === word && word.length > 1) {
      return scrambleWord(word);
    }
    return arr.join('');
  };

  const startNewGame = () => {
    setScore(0);
    nextWord();
    setGameState("playing");
  };

  const nextWord = () => {
    const pair = WORD_PAIRS[Math.floor(Math.random() * WORD_PAIRS.length)];
    setCurrentPair(pair);
    setScrambled(scrambleWord(pair.word));
    setUserInput("");
    setError(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInput.toUpperCase() === currentPair.word) {
      setScore(score + 100);
      nextWord();
    } else {
      setError(true);
      setTimeout(() => setError(false), 800); // clear error animation
    }
  };

  return (
    <ToolLayout
      title="Anagram Scramble"
      description="Unscramble the tech-related words. Test your developer vocabulary!"
      slug="anagram"
      howToUse={[
        "Look at the scrambled letters and the hint.",
        "Type your answer in the box.",
        "Press Enter or click Submit to check your guess."
      ]}
      features={[
        "Instant validation",
        "Score tracking",
        "Helpful hints"
      ]}
      faqs={[
        { question: "What is an Anagram Game and how do I play?", answer: "An anagram is a word or phrase formed by rearranging the letters of a different word. In our interactive game, you are presented with a scrambled word. Your task is to mentally unscramble the letters, type the correct original word into the input box, and submit it for points." },
        { question: "What should I do if I get completely stuck?", answer: "Don't worry! Every scrambled puzzle comes with a contextual 'Hint' to help point you in the right direction. If you are still completely stumped after reading the hint, you can always click the 'Skip this word' link to move on to a fresh puzzle without losing points." },
        { question: "What kind of vocabulary does the game use?", answer: "This specific anagram game focuses on a developer-centric dictionary. You will be unscrambling words related to programming languages, software development concepts, and web architecture. It's the perfect brain-teaser for tech enthusiasts." },
        { question: "Are there penalties for wrong guesses?", answer: "No! If you type an incorrect guess, the input box will flash red to let you know, but you are not penalized. You can try as many times as you want until you find the correct answer." },
        { question: "Is this a useful tool for brain training?", answer: "Absolutely. Anagrams and word scrambles are highly effective for improving vocabulary, pattern recognition, and cognitive flexibility. Playing regularly is a great way to keep your mind sharp." }
      ]}
    >
      <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto">
        
        {gameState === "start" ? (
          <div className="bg-surface border border-border p-10 rounded-3xl text-center w-full shadow-sm">
            <h3 className="text-3xl font-black mb-4">Anagram Scramble</h3>
            <p className="text-muted-foreground mb-8">Unscramble the letters to find the tech word.</p>
            <button onClick={startNewGame} className="w-full sm:w-auto px-10 py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-colors">
              Play Now
            </button>
          </div>
        ) : (
          <div className="w-full">
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-muted-foreground">Tech Anagrams</span>
              <span className="font-bold text-primary">Score: {score}</span>
            </div>

            <div className="bg-surface border border-border p-6 sm:p-10 rounded-3xl shadow-sm w-full text-center">
              <div className="mb-2 text-sm font-bold text-muted-foreground uppercase tracking-widest">Scrambled Word</div>
              <h2 className="text-4xl sm:text-6xl font-black mb-6 tracking-widest text-primary break-all">
                {scrambled}
              </h2>
              
              <div className="mb-8 text-lg bg-muted p-4 rounded-xl inline-block">
                <strong>Hint:</strong> {currentPair.hint}
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value.toUpperCase())}
                  placeholder="Type your answer..."
                  autoFocus
                  className={`flex-1 p-4 rounded-xl border-2 bg-background text-lg font-bold uppercase transition-colors outline-none
                    ${error ? 'border-destructive text-destructive animate-pulse' : 'border-border focus:border-primary'}`}
                />
                <button 
                  type="submit"
                  disabled={!userInput}
                  className="px-8 py-4 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold rounded-xl transition-colors shrink-0"
                >
                  Submit
                </button>
              </form>
            </div>
            
            <div className="mt-4 flex justify-center">
              <button onClick={nextWord} className="text-muted-foreground hover:text-foreground font-medium underline underline-offset-4">
                Skip this word
              </button>
            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
