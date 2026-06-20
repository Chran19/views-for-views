"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

const WORD_LIST = [
  "REACT", "NEXTJS", "TAILWIND", "TYPESCRIPT", "JAVASCRIPT",
  "COMPONENT", "HOOKS", "FRONTEND", "DEVELOPER", "SERVER",
  "BROWSER", "PROGRAMMING", "APPLICATION", "WEBSITE", "DATABASE"
];

const MAX_MISTAKES = 6;

export default function HangmanGame() {
  const [word, setWord] = useState("");
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");

  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    const randomWord = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
    setWord(randomWord);
    setGuessedLetters(new Set());
    setMistakes(0);
    setStatus("playing");
  };

  const guessLetter = (letter: string) => {
    if (status !== "playing" || guessedLetters.has(letter)) return;

    const newGuessed = new Set(guessedLetters).add(letter);
    setGuessedLetters(newGuessed);

    if (!word.includes(letter)) {
      const newMistakes = mistakes + 1;
      setMistakes(newMistakes);
      if (newMistakes >= MAX_MISTAKES) {
        setStatus("lost");
      }
    } else {
      // Check win
      const isWon = word.split('').every(char => newGuessed.has(char));
      if (isWon) {
        setStatus("won");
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
      title="Hangman"
      description="Classic word guessing game. Guess the word before you run out of lives!"
      slug="hangman"
      howToUse={[
        "Use your keyboard or tap the letters to guess.",
        "Each incorrect guess draws a part of the hangman.",
        "Solve the word before the drawing is complete (6 mistakes)."
      ]}
      features={[
        "Clean, responsive UI",
        "Keyboard support",
        "Tech-focused word list"
      ]}
      faqs={[
        { question: "How do you play the Hangman word game online?", answer: "Hangman is a classic word-guessing puzzle. You are presented with a series of blank spaces representing a hidden word. You must guess letters one by one. If you guess correctly, the letter fills in the blanks. If you guess incorrectly, a part of a stick figure is drawn." },
        { question: "What happens if I make too many wrong guesses?", answer: "You have a strict limit of 6 incorrect guesses. Each mistake adds a body part to the gallows (head, body, left arm, right arm, left leg, right leg). If the drawing is completed before you guess the word, you lose the game." },
        { question: "What kind of vocabulary is used in this game?", answer: "Our version of Hangman features a curated dictionary of words specifically related to technology, programming, and web development. It's a great educational tool for developers and tech enthusiasts to test their industry vocabulary." },
        { question: "Is there a strategy to winning Hangman?", answer: "A common and highly effective strategy is to guess vowels first (A, E, I, O, U) since almost every word contains at least one. Once you have the vowels, try common consonants like T, N, S, R, and H to narrow down the possibilities." },
        { question: "Can I play this on mobile?", answer: "Yes! Our Hangman game features a fully interactive on-screen keyboard, making it incredibly easy and intuitive to play on mobile phones and tablets without needing your device's native keyboard." }
      ]}
    >
      <div className="flex flex-col items-center gap-8 max-w-2xl mx-auto">
        
        {/* Gallows SVG */}
        <div className="w-48 h-48 sm:w-64 sm:h-64 relative border-4 border-border rounded-xl bg-surface p-4 flex items-end justify-center">
          <svg viewBox="0 0 200 200" className="w-full h-full stroke-foreground fill-none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            {/* Base */}
            <line x1="20" y1="180" x2="100" y2="180" />
            <line x1="60" y1="180" x2="60" y2="20" />
            <line x1="60" y1="20" x2="140" y2="20" />
            <line x1="140" y1="20" x2="140" y2="50" />
            
            {/* Hangman parts based on mistakes */}
            {mistakes > 0 && <circle cx="140" cy="70" r="20" />} {/* Head */}
            {mistakes > 1 && <line x1="140" y1="90" x2="140" y2="130" />} {/* Body */}
            {mistakes > 2 && <line x1="140" y1="100" x2="120" y2="120" />} {/* Left Arm */}
            {mistakes > 3 && <line x1="140" y1="100" x2="160" y2="120" />} {/* Right Arm */}
            {mistakes > 4 && <line x1="140" y1="130" x2="120" y2="160" />} {/* Left Leg */}
            {mistakes > 5 && <line x1="140" y1="130" x2="160" y2="160" />} {/* Right Leg */}
          </svg>
        </div>

        {/* Word Display */}
        <div className="flex gap-2 sm:gap-4 flex-wrap justify-center">
          {word.split('').map((char, index) => (
            <div 
              key={index} 
              className={`w-10 h-12 sm:w-14 sm:h-16 flex items-center justify-center text-2xl sm:text-4xl font-black uppercase border-b-4 
                ${status === 'lost' && !guessedLetters.has(char) ? 'border-destructive text-destructive' : 'border-foreground text-foreground'}`}
            >
              {(guessedLetters.has(char) || status === "lost") ? char : ""}
            </div>
          ))}
        </div>

        {/* Status Message */}
        {status !== "playing" && (
          <div className={`text-2xl font-bold ${status === 'won' ? 'text-success' : 'text-destructive'}`}>
            {status === 'won' ? 'You Won!' : 'Game Over!'}
          </div>
        )}

        {/* Keyboard */}
        <div className="w-full flex flex-col gap-2">
          {keyboardRows.map((row, i) => (
            <div key={i} className="flex justify-center gap-1 sm:gap-2">
              {row.map(key => {
                const isGuessed = guessedLetters.has(key);
                const isCorrect = isGuessed && word.includes(key);
                const isWrong = isGuessed && !word.includes(key);
                
                let btnClass = "bg-surface hover:bg-muted border border-border text-foreground";
                if (isCorrect) btnClass = "bg-success text-white border-success";
                if (isWrong) btnClass = "bg-destructive/20 text-destructive border-destructive/50 opacity-50";

                return (
                  <button
                    key={key}
                    disabled={isGuessed || status !== "playing"}
                    onClick={() => guessLetter(key)}
                    className={`w-8 h-10 sm:w-12 sm:h-14 rounded-lg font-bold text-sm sm:text-lg transition-colors ${btnClass}`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Restart Button */}
        {status !== "playing" && (
          <button 
            onClick={startNewGame}
            className="mt-4 px-8 py-3 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-colors"
          >
            Play Again
          </button>
        )}

      </div>
    </ToolLayout>
  );
}
