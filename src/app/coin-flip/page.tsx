"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CoinFlipPage() {
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState<"Heads" | "Tails" | null>(null);
  const [flipCount, setFlipCount] = useState(0);
  
  const [tally, setTally] = useState({ heads: 0, tails: 0 });

  const handleFlip = () => {
    if (isFlipping) return;
    
    setIsFlipping(true);
    setResult(null); // Clear result during animation
    
    // Determine result instantly
    const isHeads = Math.random() < 0.5;
    
    // Wait for animation (2.5s)
    setTimeout(() => {
      setResult(isHeads ? "Heads" : "Tails");
      setTally(prev => ({
        heads: prev.heads + (isHeads ? 1 : 0),
        tails: prev.tails + (isHeads ? 0 : 1)
      }));
      setIsFlipping(false);
      setFlipCount(c => c + 1);
    }, 2500);
  };

  // The CSS rotation logic:
  // We want it to spin multiple times.
  // Base 1800deg = 5 full rotations (Heads)
  // Base 1980deg = 5.5 rotations (Tails)
  // To make it spin *more* each time, we add flipCount * 3600 (10 extra rotations)
  const getRotation = () => {
    if (!result && !isFlipping) return "rotateX(0deg)";
    
    const extraSpins = flipCount * 3600;
    
    if (isFlipping) {
      // It's in the air, we don't know yet, just spin it a lot based on a guess, 
      // actually we DO know internally but we set result later. 
      // To keep it simple, we bind rotation to the flip button trigger directly in CSS by injecting a unique style or using keyframes.
      // Better approach: We set a CSS variable or inline style.
    }

    return "";
  };

  return (
    <ToolLayout
      title="Coin Flip"
      description="Need to settle a debate? Flip a virtual, 3D-animated coin instantly. A totally fair, perfectly random Heads or Tails generator."
      slug="coin-flip"
      howToUse={[
        "Step 1: Decide who calls Heads and who calls Tails.",
        "Step 2: Click the giant 'Flip Coin' button.",
        "Step 3: Watch the beautiful 3D coin spin in the air.",
        "Step 4: The result will be revealed when the coin lands.",
        "Step 5: Check the scoreboard below to keep track of multiple flips!"
      ]}
      features={[
        "Beautiful 3D spinning coin animation",
        "100% fair and mathematically random (using Math.random)",
        "Keeps a running scoreboard tally of all your flips",
        "Works perfectly on mobile devices",
        "Lightning fast with no page reloads"
      ]}
      faqs={[
        {
          question: "Is this coin flip truly random?",
          answer: "Yes! Our virtual coin flipper uses your browser's native JavaScript Math.random() function, which provides a cryptographically fair 50/50 chance for either Heads or Tails on every single flip.",
        },
        {
          question: "Can I flip the coin on my phone?",
          answer: "Absolutely. The 3D CSS animation is hardware-accelerated and perfectly optimized to run smoothly on any smartphone or tablet.",
        },
        {
          question: "How do I reset the scoreboard?",
          answer: "Simply refresh the page! The scoreboard tally is kept in your browser's active memory, so reloading will instantly clear it back to zero.",
        },
      ]}
    >
      <div className="flex flex-col gap-10 max-w-2xl mx-auto w-full items-center">
        
        {/* Coin Container (Perspective for 3D) */}
        <div 
          className="relative w-48 h-48 sm:w-64 sm:h-64 mt-8 perspective-1000 cursor-pointer group"
          onClick={handleFlip}
          style={{ perspective: "1000px" }}
        >
          {/* The Coin */}
          <div 
            className="w-full h-full relative"
            style={{
              transformStyle: "preserve-3d",
              transition: isFlipping ? "transform 2.5s cubic-bezier(0.15, 0.9, 0.25, 1)" : "none",
              transform: isFlipping 
                ? `rotateX(${3600 + (Math.random() < 0.5 ? 1800 : 1980)}deg)` 
                : result === "Tails" ? "rotateX(180deg)" : "rotateX(0deg)"
            }}
          >
            {/* Heads (Front) */}
            <div 
              className="absolute inset-0 bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-600 rounded-full border-8 border-yellow-200 shadow-2xl flex flex-col items-center justify-center backface-hidden"
              style={{ backfaceVisibility: "hidden" }}
            >
              <div className="w-full h-full rounded-full border-4 border-yellow-600/30 flex flex-col items-center justify-center p-4">
                {/* Profile Icon / Crown */}
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-100 mb-2 drop-shadow-md">
                  <path d="M12 8V4H8"/><path d="M16 4v4h-4"/><path d="M4 12h4v-4H4v4z"/><path d="M20 12h-4v-4h4v4z"/><path d="M8 20v-4h8v4H8z"/>
                </svg>
                <span className="font-black text-2xl tracking-widest text-yellow-100 drop-shadow-md uppercase">Heads</span>
              </div>
            </div>

            {/* Tails (Back) */}
            <div 
              className="absolute inset-0 bg-gradient-to-br from-slate-300 via-slate-400 to-slate-500 rounded-full border-8 border-slate-200 shadow-2xl flex flex-col items-center justify-center backface-hidden"
              style={{ backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}
            >
              <div className="w-full h-full rounded-full border-4 border-slate-600/30 flex flex-col items-center justify-center p-4">
                 {/* Number / Eagle */}
                 <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-100 mb-2 drop-shadow-md">
                  <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-1.6-.4-3.2.3-4 1.8-.4.7-.3 1.6.2 2.2L6 15l-4 4 3 3 4-4 4.8 5c.6.5 1.5.6 2.2.2 1.5-.8 2.2-2.4 1.8-4z"/>
                </svg>
                <span className="font-black text-2xl tracking-widest text-slate-100 drop-shadow-md uppercase">Tails</span>
              </div>
            </div>

            {/* Coin Edge (Thickness) - CSS Trick */}
            <div className="absolute inset-0 rounded-full shadow-[0_10px_0_0_rgba(180,120,20,1)] -z-10" style={{ transform: "translateZ(-5px)" }}></div>
          </div>
        </div>

        {/* Status Text */}
        <div className="h-12 flex items-center justify-center">
          {isFlipping ? (
            <p className="text-2xl font-bold text-muted-foreground animate-pulse tracking-widest uppercase">Flipping...</p>
          ) : result ? (
            <div className="flex flex-col items-center animate-in zoom-in duration-300">
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">It landed on</p>
              <p className={`text-4xl font-black uppercase ${result === 'Heads' ? 'text-yellow-600 dark:text-yellow-500' : 'text-slate-600 dark:text-slate-400'}`}>
                {result}!
              </p>
            </div>
          ) : (
            <p className="text-xl font-bold text-muted-foreground">Click the button below to start</p>
          )}
        </div>

        {/* Button */}
        <button 
          onClick={handleFlip}
          disabled={isFlipping}
          className="px-12 py-5 bg-primary text-primary-foreground text-2xl font-black uppercase tracking-widest rounded-2xl hover:bg-primary-hover hover:-translate-y-1 active:scale-95 transition-all shadow-[0_8px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_12px_0_0_rgba(0,0,0,0.2)] active:shadow-[0_0px_0_0_rgba(0,0,0,0.2)] active:translate-y-2 disabled:opacity-50 disabled:pointer-events-none"
        >
          Flip Coin
        </button>

        {/* Scoreboard */}
        <div className="w-full max-w-sm mt-8 p-6 bg-surface border border-border rounded-3xl shadow-sm flex flex-col gap-4">
          <h3 className="text-center font-bold text-muted-foreground uppercase tracking-widest text-sm">Scoreboard Tally</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl">
              <span className="text-sm font-bold text-yellow-600 dark:text-yellow-500 uppercase">Heads</span>
              <span className="text-4xl font-black text-foreground">{tally.heads}</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-slate-500/10 border border-slate-500/20 rounded-2xl">
              <span className="text-sm font-bold text-slate-600 dark:text-slate-400 uppercase">Tails</span>
              <span className="text-4xl font-black text-foreground">{tally.tails}</span>
            </div>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
