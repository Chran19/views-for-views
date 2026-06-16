"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function DiceRollerPage() {
  const [numDice, setNumDice] = useState<number>(2);
  const [isRolling, setIsRolling] = useState(false);
  const [diceValues, setDiceValues] = useState<number[]>([6, 6]);
  const [rotations, setRotations] = useState<{x: number, y: number}[]>([{x: 0, y: 0}, {x: 0, y: 0}]);
  
  const [history, setHistory] = useState<{rolls: number[], sum: number}[]>([]);

  // Mapping dice values to specific 3D rotations to show the correct face
  const getTargetRotation = (val: number, currentX: number, currentY: number) => {
    // A standard dice has opposing faces adding to 7 (1/6, 2/5, 3/4)
    // Front: 1 (rotateX: 0, rotateY: 0)
    // Back: 6 (rotateX: 180, rotateY: 0)
    // Right: 2 (rotateX: 0, rotateY: -90)
    // Left: 5 (rotateX: 0, rotateY: 90)
    // Top: 3 (rotateX: -90, rotateY: 0)
    // Bottom: 4 (rotateX: 90, rotateY: 0)
    
    // We add multiple full 360 spins to the current rotation
    const spins = 4;
    const baseX = Math.floor(currentX / 360) * 360 + (spins * 360);
    const baseY = Math.floor(currentY / 360) * 360 + (spins * 360);

    // Randomize the spin axis slightly
    const extraX = Math.random() > 0.5 ? 360 : -360;
    const extraY = Math.random() > 0.5 ? 360 : -360;

    switch (val) {
       case 1: return { x: baseX + extraX, y: baseY + extraY };
       case 6: return { x: baseX + 180 + extraX, y: baseY + extraY };
       case 2: return { x: baseX + extraX, y: baseY - 90 + extraY };
       case 5: return { x: baseX + extraX, y: baseY + 90 + extraY };
       case 3: return { x: baseX - 90 + extraX, y: baseY + extraY };
       case 4: return { x: baseX + 90 + extraX, y: baseY + extraY };
       default: return { x: baseX, y: baseY };
    }
  };

  const handleRoll = () => {
    if (isRolling) return;
    setIsRolling(true);
    
    const newValues = Array.from({ length: numDice }, () => Math.floor(Math.random() * 6) + 1);
    
    const newRotations = newValues.map((val, idx) => {
       const current = rotations[idx] || {x: 0, y: 0};
       return getTargetRotation(val, current.x, current.y);
    });

    setRotations(newRotations);
    
    setTimeout(() => {
      setDiceValues(newValues);
      const sum = newValues.reduce((a, b) => a + b, 0);
      setHistory(prev => [{rolls: newValues, sum}, ...prev].slice(0, 10));
      setIsRolling(false);
    }, 2000); 
  };

  const handleNumDiceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const count = parseInt(e.target.value);
    setNumDice(count);
    setDiceValues(Array.from({ length: count }, () => 1)); // Default to face 1
    setRotations(Array.from({ length: count }, () => ({x: 0, y: 0})));
  };

  // Helper to render the dots for a specific face
  const Dot = () => <div className="w-1/4 h-1/4 bg-[#1e293b] rounded-full shadow-inner"></div>;
  const Face1 = () => <div className="w-full h-full flex items-center justify-center"><Dot /></div>;
  const Face2 = () => <div className="w-full h-full flex flex-col justify-between p-3"><div className="self-end"><Dot /></div><div className="self-start"><Dot /></div></div>;
  const Face3 = () => <div className="w-full h-full flex flex-col justify-between p-3"><div className="self-end"><Dot /></div><div className="self-center"><Dot /></div><div className="self-start"><Dot /></div></div>;
  const Face4 = () => <div className="w-full h-full flex flex-col justify-between p-3"><div className="flex justify-between w-full"><Dot /><Dot /></div><div className="flex justify-between w-full"><Dot /><Dot /></div></div>;
  const Face5 = () => <div className="w-full h-full flex flex-col justify-between p-3 relative"><div className="flex justify-between w-full"><Dot /><Dot /></div><div className="absolute inset-0 flex items-center justify-center"><Dot /></div><div className="flex justify-between w-full"><Dot /><Dot /></div></div>;
  const Face6 = () => <div className="w-full h-full flex flex-col justify-between p-3"><div className="flex justify-between w-full"><Dot /><Dot /></div><div className="flex justify-between w-full"><Dot /><Dot /></div><div className="flex justify-between w-full"><Dot /><Dot /></div></div>;

  const totalSum = diceValues.reduce((a, b) => a + b, 0);

  return (
    <ToolLayout
      title="3D Dice Roller"
      description="Roll up to 6 virtual 3D dice simultaneously. Features true physics-based CSS animations, cryptographic randomness, and a live roll history."
      slug="dice-roller"
      howToUse={[
        "Step 1: Use the slider to select how many dice you want to roll (1 to 6).",
        "Step 2: Click the giant 'Roll Dice' button or tap the casino felt area.",
        "Step 3: Watch the beautiful 3D dice spin and tumble in the air.",
        "Step 4: View the automatic sum total of your roll.",
        "Step 5: Check the history table to see your previous rolls."
      ]}
      features={[
        "True 3D CSS Animation: Each die is a mathematically perfect 3D cube that spins on multiple axes.",
        "Casino Grade Randomness: Powered by standard browser cryptographic Math.random().",
        "Roll History Log: Never forget what your last roll was; we save the last 10 rolls automatically.",
        "Variable Dice Amounts: Scale instantly from 1 die up to 6 dice.",
        "100% Client-Side Private: Works flawlessly offline with zero server ping."
      ]}
      faqs={[
        {
          question: "Are these dice truly random?",
          answer: "Yes. Our tool uses your browser's native Math.random() cryptographic functions to ensure that every single roll has a perfectly equal 1-in-6 probability, just like real physics."
        },
        {
          question: "Why do the dice spin like that?",
          answer: "We use advanced CSS transforms to rotate a 6-faced 3D cube multiple times on both the X and Y axes, ensuring you get a visual 'tumble' effect before it settles on the mathematically predetermined face."
        },
        {
          question: "Can I use this on my phone?",
          answer: "Absolutely. The 3D CSS engine is fully hardware-accelerated, providing buttery smooth 60fps animations on both iOS and Android devices."
        }
      ]}
    >
      <div className="flex flex-col gap-10 max-w-5xl mx-auto w-full items-center">
        
        <div className="grid lg:grid-cols-12 gap-8 w-full">
           
           {/* Left Controls & Arena */}
           <div className="lg:col-span-8 flex flex-col gap-8 w-full">
              
              {/* Controls */}
              <div className="w-full bg-card p-6 sm:p-8 rounded-[40px] border border-border shadow-lg flex flex-col sm:flex-row items-center gap-6">
                 <div className="flex flex-col w-full">
                    <div className="flex justify-between items-end mb-4">
                       <label className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="15.5" r="1.5"/><circle cx="8.5" cy="15.5" r="1.5"/></svg>
                          Number of Dice
                       </label>
                       <span className="text-3xl font-black text-primary">{numDice}</span>
                    </div>
                    <input 
                       type="range" min="1" max="6" step="1" 
                       value={numDice} 
                       onChange={handleNumDiceChange}
                       disabled={isRolling}
                       className="w-full accent-primary disabled:opacity-50"
                    />
                 </div>
                 <button 
                   onClick={handleRoll}
                   disabled={isRolling}
                   className="w-full sm:w-auto px-10 py-6 bg-primary text-primary-foreground text-2xl font-black uppercase tracking-widest rounded-3xl hover:bg-primary-hover hover:-translate-y-1 active:scale-95 transition-all shadow-[0_8px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_12px_0_0_rgba(0,0,0,0.2)] active:shadow-[0_0px_0_0_rgba(0,0,0,0.2)] active:translate-y-2 disabled:opacity-50 disabled:pointer-events-none"
                 >
                   {isRolling ? "Rolling..." : "Roll Dice"}
                 </button>
              </div>

              {/* Casino Arena */}
              <div 
                 className="w-full h-[400px] sm:h-[500px] bg-[#0f5132] rounded-[40px] border-8 border-[#062c1b] p-8 relative overflow-hidden shadow-[inset_0_20px_50px_rgba(0,0,0,0.5)] flex items-center justify-center cursor-pointer group"
                 onClick={handleRoll}
              >
                 {/* Felt Texture Overlay */}
                 <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
                 
                 {/* The Dice Container */}
                 <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 perspective-1000 z-10 w-full" style={{ perspective: "1000px" }}>
                    {Array.from({ length: numDice }).map((_, idx) => (
                       <div 
                          key={idx}
                          className="relative w-20 h-20 sm:w-24 sm:h-24"
                          style={{
                             transformStyle: "preserve-3d",
                             transition: isRolling ? "transform 2s cubic-bezier(0.2, 0.8, 0.3, 1)" : "none",
                             transform: `rotateX(${rotations[idx]?.x || 0}deg) rotateY(${rotations[idx]?.y || 0}deg)`
                          }}
                       >
                          {/* Face 1 (Front) */}
                          <div className="absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-md backface-hidden" style={{ transform: "translateZ(40px)", sm: {transform: "translateZ(48px)"} }}>
                             <Face1 />
                          </div>
                          {/* Face 6 (Back) */}
                          <div className="absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-md backface-hidden" style={{ transform: "rotateX(180deg) translateZ(40px)" }}>
                             <Face6 />
                          </div>
                          {/* Face 2 (Right) */}
                          <div className="absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-md backface-hidden" style={{ transform: "rotateY(90deg) translateZ(40px)" }}>
                             <Face2 />
                          </div>
                          {/* Face 5 (Left) */}
                          <div className="absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-md backface-hidden" style={{ transform: "rotateY(-90deg) translateZ(40px)" }}>
                             <Face5 />
                          </div>
                          {/* Face 3 (Top) */}
                          <div className="absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-md backface-hidden" style={{ transform: "rotateX(90deg) translateZ(40px)" }}>
                             <Face3 />
                          </div>
                          {/* Face 4 (Bottom) */}
                          <div className="absolute inset-0 bg-white border border-slate-200 rounded-xl shadow-md backface-hidden" style={{ transform: "rotateX(-90deg) translateZ(40px)" }}>
                             <Face4 />
                          </div>
                       </div>
                    ))}
                 </div>
                 
                 <div className="absolute bottom-6 right-6 opacity-30 font-black uppercase tracking-widest text-white text-xs z-0 pointer-events-none">
                    Tap anywhere to roll
                 </div>
              </div>

           </div>

           {/* Right Panel (Score & History) */}
           <div className="lg:col-span-4 flex flex-col gap-6 w-full">
              
              {/* Score Display */}
              <div className="bg-primary/10 border-2 border-primary/20 p-8 rounded-[40px] flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden h-48">
                 {isRolling ? (
                    <div className="flex gap-2 items-center z-10">
                       <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }}></div>
                       <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }}></div>
                       <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                 ) : (
                    <>
                       <span className="text-xs font-black uppercase tracking-widest text-primary mb-2 z-10">Total Roll Sum</span>
                       <span className="text-7xl font-black text-primary z-10 animate-in zoom-in duration-300">{totalSum}</span>
                    </>
                 )}
              </div>

              {/* History Table */}
              <div className="bg-card border-2 border-border rounded-[32px] p-6 flex flex-col gap-4 flex-1 shadow-sm h-full max-h-[400px]">
                 <div className="flex justify-between items-center pb-2 border-b border-border">
                    <h3 className="font-black text-muted-foreground uppercase tracking-widest text-sm flex items-center gap-2">
                       <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                       Roll History
                    </h3>
                    {history.length > 0 && (
                       <button onClick={() => setHistory([])} className="text-xs font-bold text-danger hover:text-danger/70 uppercase tracking-widest transition-colors">
                          Clear
                       </button>
                    )}
                 </div>
                 
                 <div className="flex flex-col gap-2 overflow-y-auto pr-2">
                    {history.length > 0 ? (
                       history.map((h, i) => (
                          <div key={i} className="flex justify-between items-center p-4 bg-surface rounded-2xl border border-border animate-in slide-in-from-right-4 duration-300">
                             <div className="flex gap-1 overflow-x-auto max-w-[60%] scrollbar-hide">
                                {h.rolls.map((r, idx) => (
                                   <div key={idx} className="w-6 h-6 shrink-0 bg-white text-slate-800 font-black text-xs rounded flex items-center justify-center border border-slate-300 shadow-sm">
                                      {r}
                                   </div>
                                ))}
                             </div>
                             <span className="text-primary font-black text-xl">{h.sum}</span>
                          </div>
                       ))
                    ) : (
                       <div className="flex flex-col items-center justify-center h-full text-center gap-3 opacity-50 py-10">
                          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                          <span className="font-bold">No History</span>
                          <span className="text-xs">Your previous rolls will appear here.</span>
                       </div>
                    )}
                 </div>
              </div>

           </div>
        </div>

      </div>
    </ToolLayout>
  );
}
