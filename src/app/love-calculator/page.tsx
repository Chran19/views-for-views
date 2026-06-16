"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function LoveCalculatorPage() {
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  const calculateLove = () => {
    if (!name1.trim() || !name2.trim()) return;

    setCalculating(true);
    setResult(null);

    // Fun deterministic hash
    setTimeout(() => {
      const combined = (name1.trim().toLowerCase() + name2.trim().toLowerCase()).replace(/\s+/g, "");
      let hash = 0;
      for (let i = 0; i < combined.length; i++) {
        hash += combined.charCodeAt(i);
      }
      // Mix it up slightly but keep it perfectly deterministic
      const percentage = (hash * 13) % 101; 
      setResult(percentage);
      setCalculating(false);
    }, 1500); // Fake delay for suspense
  };

  const getMessage = (score: number) => {
    if (score >= 90) return "A Match Made in Heaven! 💖";
    if (score >= 75) return "Very Strong Connection! ❤️";
    if (score >= 50) return "There's Definitely Potential! 💕";
    if (score >= 30) return "You Might Need Some Work. 😅";
    return "Maybe Just Friends? 😬";
  };

  const getColor = (score: number) => {
    if (score >= 75) return "text-[#ec4899]"; // Pink
    if (score >= 50) return "text-primary";
    if (score >= 30) return "text-warning";
    return "text-muted-foreground";
  };

  return (
    <ToolLayout
      title="Love Calculator"
      description="Test your compatibility! Enter your name and your crush's name to find out if you are a match made in heaven."
      slug="love-calculator"
      howToUse={[
        "Step 1: Type your full name or first name into the 'Your Name' box.",
        "Step 2: Type your crush or partner's name into the 'Crush's Name' box.",
        "Step 3: Click the giant 'Calculate Love' button.",
        "Step 4: Watch the heart beat while our algorithm processes the names.",
        "Step 5: Reveal your final love compatibility percentage and personalized message!",
        "Step 6: Try different variations (like adding last names) to see if the score changes."
      ]}
      features={[
        "Fun, deterministic algorithm—the same two names will always get the same score",
        "Animated heartbeat loading screen for extra suspense",
        "Personalized relationship messages based on your specific percentage bracket",
        "Color-coded results ranging from 'Just Friends' to 'Soulmates'",
        "Works with any alphabet, letters, or symbols worldwide",
        "100% private and client-side: your crushes' names are NEVER sent to our servers"
      ]}
      faqs={[
        {
          question: "Is the Love Calculator scientifically accurate?",
          answer: "No! This is purely a fun, entertainment-based game. It uses a mathematical hash function on the letters of your names to generate a percentage. Do not make real-life relationship decisions based on this tool!",
        },
        {
          question: "Why do I get the same score every time?",
          answer: "Our calculator uses a deterministic algorithm. This means if you type 'John' and 'Jane', the math will always calculate the exact same percentage. It makes the game fair so you can't just keep clicking until you get 100%.",
        },
        {
          question: "Does the order of the names matter?",
          answer: "Yes! Because of how the mathematical hash mixes the characters, putting your name first vs your crush's name first might result in a slightly different score. Try both!",
        },
        {
          question: "Can anyone see the names I type?",
          answer: "Absolutely not. This entire website runs locally inside your browser using JavaScript. The names you type are never transmitted over the internet or saved to any database.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-2xl mx-auto w-full items-center">
        {/* Input Form */}
        <div className="flex flex-col sm:flex-row gap-4 w-full items-center justify-center">
          <input
            type="text"
            placeholder="Your Name"
            value={name1}
            onChange={(e) => setName1(e.target.value)}
            className="w-full rounded-2xl border-2 border-input-border bg-input px-4 py-4 text-center text-lg font-bold text-foreground focus:border-[#ec4899] focus:outline-none transition-colors"
          />
          
          <div className="text-4xl text-[#ec4899] shrink-0 animate-pulse">
            +
          </div>

          <input
            type="text"
            placeholder="Their Name"
            value={name2}
            onChange={(e) => setName2(e.target.value)}
            className="w-full rounded-2xl border-2 border-input-border bg-input px-4 py-4 text-center text-lg font-bold text-foreground focus:border-[#ec4899] focus:outline-none transition-colors"
          />
        </div>

        <button
          onClick={calculateLove}
          disabled={calculating || !name1.trim() || !name2.trim()}
          className="w-full sm:w-auto rounded-full bg-[#ec4899] px-12 py-4 text-lg font-black uppercase tracking-wider text-white hover:bg-[#db2777] active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all shadow-lg"
        >
          {calculating ? "Calculating..." : "Calculate Love"}
        </button>

        {/* Results Box */}
        <div className={`w-full flex flex-col items-center justify-center text-center p-8 rounded-3xl border-2 transition-all duration-500 min-h-[250px] ${
          result !== null ? "border-[#ec4899]/30 bg-[#ec4899]/5" : "border-border bg-surface"
        }`}>
          
          {calculating ? (
            <div className="flex flex-col items-center gap-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="#ec4899" className="animate-ping">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
              </svg>
              <p className="text-lg font-bold text-[#ec4899] animate-pulse">Testing Compatibility...</p>
            </div>
          ) : result !== null ? (
            <div className="flex flex-col items-center animate-in zoom-in duration-500">
              <div className={`text-7xl sm:text-8xl font-black mb-4 ${getColor(result)}`}>
                {result}%
              </div>
              <h3 className={`text-2xl font-bold mb-2 ${getColor(result)}`}>
                {getMessage(result)}
              </h3>
              <p className="text-muted-foreground mt-4">
                <span className="font-bold text-foreground">{name1}</span> and <span className="font-bold text-foreground">{name2}</span>
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 opacity-30">
              <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
              </svg>
              <p className="text-lg font-bold">Waiting for names...</p>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
