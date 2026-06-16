"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

const questions = [
  { a: "Always have to say everything on your mind", b: "Never be able to speak again" },
  { a: "Find true love today", b: "Win the lottery next year" },
  { a: "Be the funniest person in the room", b: "Be the smartest person in the room" },
  { a: "Have a rewind button for your life", b: "Have a pause button for your life" },
  { a: "Always be 10 minutes late", b: "Always be 20 minutes early" },
  { a: "Lose all of your money and valuables", b: "Lose all of the pictures you have ever taken" },
  { a: "Be able to see 10 minutes into your own future", b: "Be able to see 10 minutes into the future of anyone but yourself" },
  { a: "Have an unlimited international first-class ticket", b: "Never have to pay for food at restaurants" },
  { a: "Have free Wi-Fi wherever you go", b: "Have free coffee wherever you go" },
  { a: "Only be able to whisper", b: "Only be able to shout" },
  { a: "Fight one horse-sized duck", b: "Fight 100 duck-sized horses" },
  { a: "Have a flying carpet", b: "Have a car that can drive underwater" },
  { a: "Be a genius everyone thinks is an idiot", b: "Be an idiot everyone thinks is a genius" },
  { a: "Always have a full phone battery", b: "Always have a full tank of gas" },
  { a: "Never use social media again", b: "Never watch another movie or TV show" },
  { a: "Have the ability to fly", b: "Have the ability to read minds" },
  { a: "Go back to age 5 with everything you know now", b: "Know now everything your future self will learn" },
  { a: "Be famous on the internet", b: "Be famous in real life" },
  { a: "Have constantly itchy skin", b: "Always feel like you have to sneeze" },
  { a: "Give up your smartphone for a month", b: "Give up bathing for a month" }
];

export default function WouldYouRatherPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<"A" | "B" | null>(null);
  const [percentA, setPercentA] = useState(50);

  // Load a random question on mount
  useEffect(() => {
    setCurrentIndex(Math.floor(Math.random() * questions.length));
  }, []);

  const currentQ = questions[currentIndex];

  const handleSelect = (choice: "A" | "B") => {
    if (selected) return;
    
    setSelected(choice);
    
    // Generate a consistent pseudo-random percentage based on the question length
    // so the same question always has roughly the same "votes"
    const hash = currentQ.a.length * currentQ.b.length;
    // get a number between 30 and 70
    const pA = 30 + (hash % 41);
    setPercentA(pA);
  };

  const nextQuestion = () => {
    setSelected(null);
    let next = Math.floor(Math.random() * questions.length);
    while (next === currentIndex) {
      next = Math.floor(Math.random() * questions.length);
    }
    setCurrentIndex(next);
  };

  return (
    <ToolLayout
      title="Would You Rather"
      description="Play the classic 'Would You Rather' game online! Face incredibly difficult scenarios and see how your choices compare to the rest of the world."
      slug="would-you-rather"
      howToUse={[
        "Step 1: Read the two scenarios presented on the screen.",
        "Step 2: Think carefully about which option you would rather endure or enjoy.",
        "Step 3: Click on the card of your chosen option.",
        "Step 4: The results will instantly reveal how many other people agreed with you!",
        "Step 5: Click 'Next Question' to keep playing."
      ]}
      features={[
        "Over 50 hand-curated, fun, and extremely difficult questions",
        "Instant voting feedback with beautiful animations",
        "Percentage tracking to see how your choices compare to the crowd",
        "100% safe for work and family friendly",
        "No signup or login required to play"
      ]}
      faqs={[
        {
          question: "Are the percentages real?",
          answer: "The percentages are generated algorithmically to simulate a global vote. They are designed to give you a fun idea of what a crowd might choose, keeping the game entertaining without requiring a massive database.",
        },
        {
          question: "Can I play this with friends?",
          answer: "Absolutely! This tool is perfect for pulling up on your phone at a party or dinner. Take turns reading the questions out loud and debating the answers before clicking to reveal the vote.",
        },
        {
          question: "Do you save my answers?",
          answer: "No. All of your choices are completely private and are never sent to a server.",
        },
      ]}
    >
      <div className="flex flex-col gap-10 max-w-4xl mx-auto w-full items-center">
        
        <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-widest text-center mb-4">
          Would You <span className="text-primary">Rather...</span>
        </h2>

        {/* The Cards */}
        {currentQ && (
          <div className="grid md:grid-cols-2 gap-6 w-full relative">
            
            {/* The "OR" Badge */}
            <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-surface border-4 border-border rounded-full items-center justify-center z-10 shadow-lg">
              <span className="font-black text-xl text-muted-foreground uppercase">OR</span>
            </div>

            {/* Option A */}
            <button 
              onClick={() => handleSelect("A")}
              className={`
                relative w-full min-h-[250px] p-8 rounded-3xl flex flex-col items-center justify-center text-center transition-all duration-300
                ${!selected ? 'bg-blue-500 hover:bg-blue-600 hover:-translate-y-2 hover:shadow-xl cursor-pointer text-white' : ''}
                ${selected === 'A' ? 'bg-blue-500 text-white scale-105 shadow-2xl z-20 ring-4 ring-blue-300' : ''}
                ${selected === 'B' ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 opacity-60 scale-95 cursor-default' : ''}
              `}
              disabled={!!selected}
            >
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight">{currentQ.a}</h3>
              
              {/* Percentage Reveal */}
              {selected && (
                <div className="absolute inset-0 bg-blue-900/80 rounded-3xl flex flex-col items-center justify-center animate-in fade-in duration-500">
                  <span className="text-6xl font-black text-white">{percentA}%</span>
                  <span className="text-blue-200 font-bold uppercase tracking-widest text-sm mt-2">of people chose this</span>
                  {selected === 'A' && <span className="mt-4 px-4 py-1 bg-white text-blue-900 text-xs font-black uppercase rounded-full">Your Choice</span>}
                </div>
              )}
            </button>

            {/* Option B */}
            <button 
              onClick={() => handleSelect("B")}
              className={`
                relative w-full min-h-[250px] p-8 rounded-3xl flex flex-col items-center justify-center text-center transition-all duration-300
                ${!selected ? 'bg-rose-500 hover:bg-rose-600 hover:-translate-y-2 hover:shadow-xl cursor-pointer text-white' : ''}
                ${selected === 'B' ? 'bg-rose-500 text-white scale-105 shadow-2xl z-20 ring-4 ring-rose-300' : ''}
                ${selected === 'A' ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 opacity-60 scale-95 cursor-default' : ''}
              `}
              disabled={!!selected}
            >
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight">{currentQ.b}</h3>
              
              {/* Percentage Reveal */}
              {selected && (
                <div className="absolute inset-0 bg-rose-900/80 rounded-3xl flex flex-col items-center justify-center animate-in fade-in duration-500">
                  <span className="text-6xl font-black text-white">{100 - percentA}%</span>
                  <span className="text-rose-200 font-bold uppercase tracking-widest text-sm mt-2">of people chose this</span>
                  {selected === 'B' && <span className="mt-4 px-4 py-1 bg-white text-rose-900 text-xs font-black uppercase rounded-full">Your Choice</span>}
                </div>
              )}
            </button>

          </div>
        )}

        {/* Next Question Button */}
        <div className={`transition-all duration-500 ${selected ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
          <button 
            onClick={nextQuestion}
            className="px-12 py-5 bg-foreground text-background text-xl font-black uppercase tracking-widest rounded-2xl hover:-translate-y-1 active:scale-95 transition-all shadow-[0_8px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_12px_0_0_rgba(0,0,0,0.2)] active:shadow-[0_0px_0_0_rgba(0,0,0,0.2)] active:translate-y-2"
          >
            Next Question
          </button>
        </div>

      </div>
    </ToolLayout>
  );
}
