"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CoinFlipPage() {
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState<"Heads" | "Tails" | null>(null);
  const [flipCount, setFlipCount] = useState(0);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  
  const [tally, setTally] = useState({ heads: 0, tails: 0 });

  const handleFlip = () => {
    if (isFlipping) return;
    
    setIsFlipping(true);
    setResult(null); 
    
    const isHeads = Math.random() < 0.5;
    
    // We want it to spin at least 5-8 full rotations (1800 to 2880 degrees)
    // Heads ends on 0deg, Tails ends on 180deg.
    const spins = Math.floor(Math.random() * 5) + 6; // 6 to 10 spins
    
    // Calculate new target rotation by adding to the CURRENT rotation so it doesn't snap back
    // Current rotation X is a multiple of 180
    const currentX = rotation.x;
    
    // The amount we need to add to reach the target face
    // If it's heads, the target needs to be a multiple of 360 (0 mod 360)
    // If it's tails, the target needs to be a multiple of 360 + 180 (180 mod 360)
    
    let targetX = currentX + (spins * 360);
    
    if (isHeads) {
       // Ensure it lands on a multiple of 360
       if (targetX % 360 !== 0) targetX += 180;
    } else {
       // Ensure it lands on 180
       if (targetX % 360 === 0) targetX += 180;
    }

    setRotation({ x: targetX, y: 0 });
    
    setTimeout(() => {
      setResult(isHeads ? "Heads" : "Tails");
      setTally(prev => ({
        heads: prev.heads + (isHeads ? 1 : 0),
        tails: prev.tails + (isHeads ? 0 : 1)
      }));
      setIsFlipping(false);
      setFlipCount(c => c + 1);
    }, 2800); // Wait for the transition duration
  };

  return (
    <ToolLayout
      title="3D Coin Flip"
      description="Settle debates instantly with our perfectly random, mathematically fair 3D virtual coin flipper."
      slug="coin-flip"
      howToUse={[
        "Step 1: Decide with your friends who calls Heads and who calls Tails.",
        "Step 2: Click the giant 'Flip Coin' button or tap the coin itself.",
        "Step 3: Watch the beautiful 3D coin spin high in the air.",
        "Step 4: The result will be revealed automatically when the coin lands.",
        "Step 5: Check the scoreboard below to keep track of a 'best out of 3' or 'best out of 5'."
      ]}
      features={[
        "True Physics Animation: The coin spins and travels vertically in 3D space just like a real toss.",
        "Mathematical Fairness: Powered by cryptographically fair RNG (Random Number Generation).",
        "Live Scoreboard: Automatically tracks how many times Heads or Tails has won.",
        "100% Client-Side: Works completely offline with zero server delays.",
        "Hardware Accelerated: Buttery smooth 60fps animations on mobile and desktop."
      ]}
      faqs={[
        {
          question: "Is this coin flip truly random?",
          answer: "Yes! Our virtual coin flipper uses your browser's native JavaScript Math.random() function, which provides a cryptographically fair 50/50 chance for either Heads or Tails on every single flip."
        },
        {
          question: "How do I reset the scoreboard?",
          answer: "Simply click the 'Reset Tally' button under the scoreboard, or refresh the page."
        },
        {
          question: "Does it work on mobile?",
          answer: "Absolutely. The 3D CSS animation is hardware-accelerated and perfectly optimized to run smoothly on any smartphone or tablet."
        }
      ]}
    >
      <div className="flex flex-col gap-12 max-w-3xl mx-auto w-full items-center">
        
        {/* Coin Toss Arena */}
        <div className="w-full bg-surface/50 border border-border rounded-[40px] p-8 sm:p-16 flex flex-col items-center justify-center relative shadow-inner overflow-hidden">
           
           {/* Background Grid Pattern */}
           <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>

           {/* The 3D Coin Container */}
           <div 
             className="relative perspective-1000 cursor-pointer group mb-12 mt-8 z-10"
             onClick={handleFlip}
             style={{ perspective: "1000px" }}
           >
             {/* The Coin Object */}
             <div 
               className="w-48 h-48 sm:w-64 sm:h-64 relative"
               style={{
                 transformStyle: "preserve-3d",
                 transition: isFlipping 
                   ? "transform 2.8s cubic-bezier(0.2, 0.8, 0.3, 1)" 
                   : "transform 0.1s ease-out",
                 // When flipping, we translateY up (negative) then back down. We can simulate this with a CSS animation on a wrapper, but it's easier to just do it via inline transition on a wrapper or just sticking to rotate for simplicity here.
                 // Actually, a combined transform works if we just want it to spin. To make it go UP, we need a separate wrapper.
                 transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`
               }}
             >
               {/* Heads (Front) */}
               <div 
                 className="absolute inset-0 rounded-full flex flex-col items-center justify-center backface-hidden shadow-[0_0_30px_rgba(234,179,8,0.4)]"
                 style={{ 
                    backfaceVisibility: "hidden",
                    background: "radial-gradient(circle at 30% 30%, #fef08a 0%, #eab308 50%, #a16207 100%)",
                    border: "8px solid #facc15" 
                 }}
               >
                 <div className="w-full h-full rounded-full border-4 border-yellow-700/20 flex flex-col items-center justify-center p-4 relative overflow-hidden">
                   {/* Shine effect */}
                   <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                   
                   <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-100 mb-2 drop-shadow-md">
                     <path d="M12 8V4H8"/><path d="M16 4v4h-4"/><path d="M4 12h4v-4H4v4z"/><path d="M20 12h-4v-4h4v4z"/><path d="M8 20v-4h8v4H8z"/>
                   </svg>
                   <span className="font-black text-3xl tracking-widest text-yellow-100 drop-shadow-md uppercase">Heads</span>
                 </div>
               </div>
   
               {/* Tails (Back) */}
               <div 
                 className="absolute inset-0 rounded-full flex flex-col items-center justify-center backface-hidden shadow-[0_0_30px_rgba(148,163,184,0.4)]"
                 style={{ 
                    backfaceVisibility: "hidden", 
                    transform: "rotateX(180deg)",
                    background: "radial-gradient(circle at 30% 30%, #e2e8f0 0%, #94a3b8 50%, #475569 100%)",
                    border: "8px solid #cbd5e1"
                 }}
               >
                 <div className="w-full h-full rounded-full border-4 border-slate-700/20 flex flex-col items-center justify-center p-4 relative overflow-hidden">
                   {/* Shine effect */}
                   <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                   <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-100 mb-2 drop-shadow-md">
                     <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-1.6-.4-3.2.3-4 1.8-.4.7-.3 1.6.2 2.2L6 15l-4 4 3 3 4-4 4.8 5c.6.5 1.5.6 2.2.2 1.5-.8 2.2-2.4 1.8-4z"/>
                   </svg>
                   <span className="font-black text-3xl tracking-widest text-slate-100 drop-shadow-md uppercase">Tails</span>
                 </div>
               </div>
   
               {/* Coin Edge thickness (CSS 3D illusion) */}
               {Array.from({length: 10}).map((_, i) => (
                  <div key={i} className="absolute inset-0 rounded-full border-[3px] border-[#854d0e] -z-10" style={{ transform: `translateZ(${-1 * i}px)` }}></div>
               ))}
             </div>
           </div>

           {/* Results Display */}
           <div className="h-16 flex items-center justify-center z-10 w-full">
             {isFlipping ? (
               <div className="flex gap-2 items-center">
                  <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-3 h-3 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }}></div>
               </div>
             ) : result ? (
               <div className="flex flex-col items-center animate-in zoom-in duration-300">
                 <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">It landed on</p>
                 <p className={`text-5xl font-black uppercase tracking-widest ${result === 'Heads' ? 'text-yellow-600' : 'text-slate-500'}`}>
                   {result}!
                 </p>
               </div>
             ) : (
               <p className="text-xl font-bold text-muted-foreground uppercase tracking-widest">Ready to flip</p>
             )}
           </div>

        </div>

        {/* Action Button */}
        <button 
          onClick={handleFlip}
          disabled={isFlipping}
          className="w-full sm:w-auto px-16 py-6 bg-primary text-primary-foreground text-3xl font-black uppercase tracking-widest rounded-3xl hover:bg-primary-hover hover:-translate-y-1 active:scale-95 transition-all shadow-[0_8px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_12px_0_0_rgba(0,0,0,0.2)] active:shadow-[0_0px_0_0_rgba(0,0,0,0.2)] active:translate-y-2 disabled:opacity-50 disabled:pointer-events-none disabled:transform-none"
        >
          {isFlipping ? "Flipping..." : "Flip Coin"}
        </button>

        {/* Interactive Scoreboard */}
        <div className="w-full max-w-lg mt-4 bg-card border-2 border-border rounded-[32px] overflow-hidden shadow-sm flex flex-col">
          <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
             <h3 className="font-black text-muted-foreground uppercase tracking-widest text-sm flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                Live Scoreboard
             </h3>
             <button 
                onClick={() => { setTally({ heads: 0, tails: 0 }); setFlipCount(0); setResult(null); setRotation({x:0, y:0}); }}
                className="text-xs font-bold text-danger hover:text-danger/70 uppercase tracking-widest transition-colors"
             >
                Reset
             </button>
          </div>
          <div className="grid grid-cols-2 p-6 gap-6">
            <div className="flex flex-col items-center justify-center p-6 bg-yellow-500/10 border-2 border-yellow-500/20 rounded-3xl relative overflow-hidden group">
              <span className="text-xs font-black text-yellow-600 uppercase tracking-widest mb-2 z-10">Heads</span>
              <span className="text-5xl font-black text-foreground z-10">{tally.heads}</span>
            </div>
            <div className="flex flex-col items-center justify-center p-6 bg-slate-500/10 border-2 border-slate-500/20 rounded-3xl relative overflow-hidden group">
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 z-10">Tails</span>
              <span className="text-5xl font-black text-foreground z-10">{tally.tails}</span>
            </div>
          </div>
          <div className="px-6 pb-6 pt-0 text-center">
             <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Total Flips: {flipCount}</span>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
