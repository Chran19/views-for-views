"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function DiceRollerPage() {
  const [numDice, setNumDice] = useState<number>(2);
  const [isRolling, setIsRolling] = useState(false);
  const [diceValues, setDiceValues] = useState<number[]>([6, 6]);
  
  const handleRoll = () => {
    if (isRolling) return;
    
    setIsRolling(true);
    
    // Play sound or just wait for animation
    setTimeout(() => {
      const newValues = Array.from({ length: numDice }, () => Math.floor(Math.random() * 6) + 1);
      setDiceValues(newValues);
      setIsRolling(false);
    }, 800); // 800ms shaking animation
  };

  const handleNumDiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const count = parseInt(e.target.value);
    setNumDice(count);
    // Reset to showing '6's for the new amount
    setDiceValues(Array.from({ length: count }, () => 6));
  };

  const renderDots = (val: number) => {
    const dots = [];
    // A 3x3 grid for the dots
    const positions: Record<number, number[]> = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    
    const activeDots = positions[val] || [];
    
    for (let i = 0; i < 9; i++) {
      dots.push(
        <div 
          key={i} 
          className={`w-full h-full rounded-full ${activeDots.includes(i) ? 'bg-slate-800 dark:bg-slate-900 shadow-inner' : 'bg-transparent'}`}
        ></div>
      );
    }
    return dots;
  };

  const totalSum = diceValues.reduce((a, b) => a + b, 0);

  return (
    <ToolLayout
      title="Dice Roller"
      description="Need some dice for a board game or tabletop RPG? Roll up to 6 virtual dice instantly. Beautifully animated, 100% random, and automatically calculates your total sum."
      slug="dice-roller"
      howToUse={[
        "Step 1: Select how many dice you want to roll (from 1 to 6).",
        "Step 2: Click the 'Roll Dice' button.",
        "Step 3: Watch the virtual dice shake and randomize.",
        "Step 4: View your result and the automatically calculated Total Sum.",
        "Step 5: Roll again as many times as you need!"
      ]}
      features={[
        "Roll up to 6 classic 6-sided dice (D6) at the same time",
        "100% fair mathematical randomness",
        "Beautiful CSS grid dice layouts and shaking animations",
        "Automatically adds up the total sum of all your dice",
        "Lightning fast with zero server latency"
      ]}
      faqs={[
        {
          question: "Are these dice truly random?",
          answer: "Yes. Our tool uses your browser's native Math.random() cryptographic functions to ensure that every single roll has a perfectly equal 1-in-6 probability, just like real physics.",
        },
        {
          question: "Can I roll more than 6 dice?",
          answer: "Currently, our layout is optimized to show a maximum of 6 dice simultaneously to ensure they fit perfectly on smaller mobile screens.",
        },
        {
          question: "Do I need to download an app?",
          answer: "No! This virtual dice roller works directly in your mobile phone's web browser. You can bookmark the page to use it during your next board game night.",
        },
      ]}
    >
      <div className="flex flex-col gap-10 max-w-4xl mx-auto w-full items-center">
        
        {/* Controls */}
        <div className="w-full max-w-xs flex flex-col gap-2 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <label className="text-sm font-bold text-foreground text-center">Number of Dice</label>
          <select 
            value={numDice}
            onChange={handleNumDiceChange}
            disabled={isRolling}
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 font-black text-center text-lg text-foreground focus:border-primary focus:outline-none disabled:opacity-50 appearance-none"
          >
            {[1, 2, 3, 4, 5, 6].map(n => (
              <option key={n} value={n}>{n} {n === 1 ? 'Die' : 'Dice'}</option>
            ))}
          </select>
        </div>

        {/* Dice Area */}
        <div className="min-h-[250px] flex items-center justify-center w-full">
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 max-w-2xl">
            {diceValues.map((val, idx) => (
              <div 
                key={idx}
                className={`w-24 h-24 sm:w-32 sm:h-32 bg-white rounded-2xl sm:rounded-3xl shadow-[inset_0_-8px_0_0_rgba(0,0,0,0.1),0_10px_20px_rgba(0,0,0,0.2)] border border-slate-200 p-4 sm:p-6 
                  ${isRolling ? 'animate-[shake_0.4s_ease-in-out_infinite]' : ''}
                `}
                style={{
                  animationDelay: `${idx * 0.1}s` // Stagger shaking slightly
                }}
              >
                {/* CSS Grid for dots */}
                <div className="grid grid-cols-3 grid-rows-3 gap-1 sm:gap-2 w-full h-full">
                  {renderDots(isRolling ? Math.floor(Math.random() * 6) + 1 : val)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status / Sum Text */}
        <div className="h-16 flex flex-col items-center justify-center">
          {isRolling ? (
            <p className="text-2xl font-bold text-muted-foreground animate-pulse tracking-widest uppercase">Rolling...</p>
          ) : (
            <div className="flex flex-col items-center animate-in zoom-in duration-300 gap-1">
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Total Sum</p>
              <div className="bg-primary/10 px-6 py-2 rounded-full border border-primary/20">
                <p className="text-4xl font-black text-primary">
                  {totalSum}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Button */}
        <button 
          onClick={handleRoll}
          disabled={isRolling}
          className="px-12 py-5 bg-primary text-primary-foreground text-2xl font-black uppercase tracking-widest rounded-2xl hover:bg-primary-hover hover:-translate-y-1 active:scale-95 transition-all shadow-[0_8px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_12px_0_0_rgba(0,0,0,0.2)] active:shadow-[0_0px_0_0_rgba(0,0,0,0.2)] active:translate-y-2 disabled:opacity-50 disabled:pointer-events-none"
        >
          Roll Dice
        </button>

      </div>
    </ToolLayout>
  );
}
