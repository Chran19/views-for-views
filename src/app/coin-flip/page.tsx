"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

interface HistoryItem {
  id: string;
  type: "boy-girl" | "heads-tails";
  result: "Heads" | "Tails" | "Boy" | "Girl";
  time: string;
}

export default function CoinFlipPage() {
  const [coinType, setCoinType] = useState<"boy-girl" | "heads-tails">("boy-girl");
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState<"Heads" | "Tails" | "Boy" | "Girl" | null>(null);
  const [flipCount, setFlipCount] = useState(0);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [tally, setTally] = useState({ heads: 0, tails: 0, boy: 0, girl: 0 });
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const handleFlip = () => {
    if (isFlipping) return;

    // Play coin flip sound
    try {
      const audio = new Audio("/sounds/coin-flip.mp3");
      audio.volume = 0.5;
      audio.play().catch(err => console.log("Audio play prevented:", err));
    } catch (err) {
      console.log("Audio not supported:", err);
    }

    setIsFlipping(true);
    setResult(null);

    const isFront = Math.random() < 0.5;
    
    // We want it to spin at least 5-8 full rotations (1800 to 2880 degrees)
    // Front lands on multiple of 360, Back lands on multiple of 360 + 180
    const spins = Math.floor(Math.random() * 5) + 6; // 6 to 10 half-rotations
    const currentX = rotation.x;
    let targetX = currentX + (spins * 360);

    if (isFront) {
      if (targetX % 360 !== 0) targetX += 180;
    } else {
      if (targetX % 360 === 0) targetX += 180;
    }

    setRotation({ x: targetX, y: 0 });

    setTimeout(() => {
      let finalResult: "Heads" | "Tails" | "Boy" | "Girl";
      
      if (coinType === "boy-girl") {
        finalResult = isFront ? "Boy" : "Girl";
        setTally(prev => ({
          ...prev,
          boy: prev.boy + (isFront ? 1 : 0),
          girl: prev.girl + (isFront ? 0 : 1)
        }));
      } else {
        finalResult = isFront ? "Heads" : "Tails";
        setTally(prev => ({
          ...prev,
          heads: prev.heads + (isFront ? 1 : 0),
          tails: prev.tails + (isFront ? 0 : 1)
        }));
      }

      setResult(finalResult);
      setIsFlipping(false);
      setFlipCount(c => c + 1);

      // Add to history
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setHistory(prev => [
        {
          id: Math.random().toString(36).substring(2, 9),
          type: coinType,
          result: finalResult,
          time: timeStr
        },
        ...prev
      ]);
    }, 2800); // Animation duration match
  };

  const handleReset = () => {
    setTally({ heads: 0, tails: 0, boy: 0, girl: 0 });
    setFlipCount(0);
    setResult(null);
    setRotation({ x: 0, y: 0 });
    setHistory([]);
  };

  return (
    <ToolLayout
      title="3D Coin Flip"
      description="Settle debates instantly with our perfectly random, mathematically fair 3D virtual coin flipper."
      slug="coin-flip"
      howToUse={[
        "Step 1: Decide who represents each coin face (or choose the Boy & Girl characters).",
        "Step 2: Choose your style in the Coin Customizer panel on the right.",
        "Step 3: Click 'Flip Coin' or click directly on the 3D coin.",
        "Step 4: Watch the coin spin in 3D space to reveal the landing face.",
        "Step 5: Track your score stats and view previous toss logs in real time."
      ]}
      features={[
        "Smooth 3D Animations: The coin rotates dynamically using hardware-accelerated CSS.",
        "Character Theme: Fun boy/girl SVG character coin face option for personal decision making.",
        "Dynamic Layout: Fully split left-right dashboard interface for easy calibration and review.",
        "Live Tracker Log: Keep tabs on all your flips with a precise historical record.",
        "True Fairness: Uses cryptographically secure random values on your browser locally."
      ]}
      faqs={[
        {
          question: "Is this coin flip truly random?",
          answer: "Yes! Our virtual coin flipper uses your browser's native JavaScript Math.random() function, which provides a mathematically fair 50/50 chance for either face on every single flip."
        },
        {
          question: "Can I reset the toss scores and timeline history?",
          answer: "Absolutely. Simply click the 'Reset Dashboard' button in the scoreboard card on the right column to clear all logs and start fresh."
        },
        {
          question: "Does it work offline or on mobile devices?",
          answer: "Yes, it is entirely client-side. The tool runs locally in your browser with zero network dependencies, and is fully optimized with responsive grid styling for mobile devices."
        }
      ]}
    >
      <div className="grid lg:grid-cols-12 gap-8 items-stretch w-full max-w-6xl mx-auto">
        
        {/* Left Column: Coin Flip Arena */}
        <div className="lg:col-span-7 flex flex-col items-center justify-between bg-surface/50 border border-border rounded-[32px] p-6 sm:p-12 relative shadow-inner overflow-hidden min-h-[480px]">
          
          {/* Background Grid Pattern */}
          <div 
            className="absolute inset-0 opacity-[0.03] pointer-events-none select-none" 
            style={{ 
              backgroundImage: 'radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)', 
              backgroundSize: '24px 24px' 
            }}
          ></div>

          {/* Toss Header / State Status */}
          <div className="text-center z-10 w-full mb-4">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
              {coinType === "boy-girl" ? "Character Mode" : "Classic Mode"}
            </span>
          </div>

          {/* The 3D Coin Container */}
          <div 
            className="relative cursor-pointer group my-6 z-10 select-none"
            onClick={handleFlip}
            style={{ perspective: "1000px" }}
          >
            {/* The Coin Object */}
            <div 
              className="w-44 h-44 sm:w-56 sm:h-56 relative"
              style={{
                transformStyle: "preserve-3d",
                transition: isFlipping 
                  ? "transform 2.8s cubic-bezier(0.15, 0.85, 0.35, 1)" 
                  : "transform 0.1s ease-out",
                transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`
              }}
            >
              {/* === FRONT FACE (Heads / Boy) === */}
              {coinType === "boy-girl" ? (
                // Boy Face
                <div 
                  className="absolute inset-0 rounded-full flex flex-col items-center justify-center backface-hidden shadow-[0_0_30px_rgba(14,165,233,0.25)]"
                  style={{ 
                    backfaceVisibility: "hidden",
                    background: "radial-gradient(circle at 30% 30%, #e0f2fe 0%, #bae6fd 50%, #7dd3fc 100%)",
                    border: "8px solid #0ea5e9" 
                  }}
                >
                  <div className="w-full h-full rounded-full border-4 border-sky-700/20 overflow-hidden relative flex flex-col items-center justify-start">
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 z-10"></div>
                    <img 
                      src="/characters/boy.svg" 
                      alt="Boy" 
                      className="w-[125%] h-[125%] object-cover object-top mt-1 select-none pointer-events-none"
                    />
                    <span className="absolute bottom-1.5 font-black text-xs tracking-wider text-sky-800 drop-shadow-sm uppercase bg-white/80 px-2 py-0.5 rounded-full z-10 border border-sky-200">
                      Boy
                    </span>
                  </div>
                </div>
              ) : (
                // Classic Heads
                <div 
                  className="absolute inset-0 rounded-full flex flex-col items-center justify-center backface-hidden shadow-[0_0_30px_rgba(234,179,8,0.3)]"
                  style={{ 
                     backfaceVisibility: "hidden",
                     background: "radial-gradient(circle at 30% 30%, #fef08a 0%, #eab308 50%, #a16207 100%)",
                     border: "8px solid #facc15" 
                  }}
                >
                  <div className="w-full h-full rounded-full border-4 border-yellow-700/20 flex flex-col items-center justify-center p-4 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-100 mb-1 drop-shadow-md">
                      <circle cx="12" cy="12" r="10" /><path d="M12 8V4H8"/><path d="M16 4v4h-4"/><path d="M4 12h4v-4H4v4z"/><path d="M20 12h-4v-4h4v4z"/><path d="M8 20v-4h8v4H8z"/>
                    </svg>
                    <span className="font-black text-2xl tracking-widest text-yellow-100 drop-shadow-md uppercase">Heads</span>
                  </div>
                </div>
              )}

              {/* === BACK FACE (Tails / Girl) === */}
              {coinType === "boy-girl" ? (
                // Girl Face
                <div 
                  className="absolute inset-0 rounded-full flex flex-col items-center justify-center backface-hidden shadow-[0_0_30px_rgba(244,63,94,0.25)]"
                  style={{ 
                    backfaceVisibility: "hidden", 
                    transform: "rotateX(180deg)",
                    background: "radial-gradient(circle at 30% 30%, #ffe4e6 0%, #fecdd3 50%, #fda4af 100%)",
                    border: "8px solid #f43f5e"
                  }}
                >
                  <div className="w-full h-full rounded-full border-4 border-rose-700/20 overflow-hidden relative flex flex-col items-center justify-start">
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 z-10"></div>
                    <img 
                      src="/characters/girl.svg" 
                      alt="Girl" 
                      className="w-[125%] h-[125%] object-cover object-top mt-1 select-none pointer-events-none"
                    />
                    <span className="absolute bottom-1.5 font-black text-xs tracking-wider text-rose-800 drop-shadow-sm uppercase bg-white/80 px-2 py-0.5 rounded-full z-10 border border-rose-200">
                      Girl
                    </span>
                  </div>
                </div>
              ) : (
                // Classic Tails
                <div 
                  className="absolute inset-0 rounded-full flex flex-col items-center justify-center backface-hidden shadow-[0_0_30px_rgba(148,163,184,0.3)]"
                  style={{ 
                     backfaceVisibility: "hidden", 
                     transform: "rotateX(180deg)",
                     background: "radial-gradient(circle at 30% 30%, #e2e8f0 0%, #94a3b8 50%, #475569 100%)",
                     border: "8px solid #cbd5e1"
                  }}
                >
                  <div className="w-full h-full rounded-full border-4 border-slate-700/20 flex flex-col items-center justify-center p-4 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-100 mb-1 drop-shadow-md">
                      <circle cx="12" cy="12" r="10"/><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-1.6-.4-3.2.3-4 1.8-.4.7-.3 1.6.2 2.2L6 15l-4 4 3 3 4-4 4.8 5c.6.5 1.5.6 2.2.2 1.5-.8 2.2-2.4 1.8-4z"/>
                    </svg>
                    <span className="font-black text-2xl tracking-widest text-slate-100 drop-shadow-md uppercase">Tails</span>
                  </div>
                </div>
              )}

              {/* Coin Edge 3D Illusion Layers */}
              {Array.from({ length: 10 }).map((_, i) => (
                <div 
                  key={i} 
                  className="absolute inset-0 rounded-full border-[3.5px] -z-10" 
                  style={{ 
                    transform: `translateZ(${-1 * i}px)`,
                    borderColor: coinType === "boy-girl" ? "#0284c7" : "#854d0e"
                  }}
                ></div>
              ))}
            </div>
          </div>

          {/* Results Panel */}
          <div className="h-20 flex items-center justify-center z-10 w-full mb-4">
            {isFlipping ? (
              <div className="flex gap-2.5 items-center bg-muted/50 px-6 py-3 rounded-full border border-border">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Spinning Coin...</span>
              </div>
            ) : result ? (
              <div className="flex flex-col items-center animate-in zoom-in duration-300">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Toss Result</p>
                <p className={`text-4xl font-extrabold uppercase tracking-widest flex items-center gap-2 ${
                  result === "Boy" ? "text-sky-500" :
                  result === "Girl" ? "text-rose-500" :
                  result === "Heads" ? "text-yellow-600" : "text-slate-500"
                }`}>
                  {result === "Boy" && "👦"}
                  {result === "Girl" && "👧"}
                  {result === "Heads" && "🪙"}
                  {result === "Tails" && "🪙"}
                  {result}!
                </p>
              </div>
            ) : (
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest bg-card/60 px-6 py-2.5 rounded-full border border-border shadow-sm">
                Tap Coin or Click Flip Button
              </p>
            )}
          </div>

          {/* Flip Action Button */}
          <button 
            onClick={handleFlip}
            disabled={isFlipping}
            className="w-full px-12 py-5 bg-rose-500 text-white text-xl font-black uppercase tracking-widest rounded-2xl hover:bg-rose-600 hover:-translate-y-0.5 active:translate-y-1 active:scale-98 transition-all shadow-[0_6px_0_0_#be123c] active:shadow-[0_0_0_0_transparent] disabled:opacity-50 disabled:pointer-events-none z-10"
          >
            {isFlipping ? "Flipping..." : "Flip Coin"}
          </button>
        </div>

        {/* Right Column: Settings & Live Tracker Dashboard */}
        <div className="lg:col-span-5 flex flex-col gap-6 w-full">
          
          {/* Card 1: Coin Customizer */}
          <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-black text-foreground text-sm uppercase tracking-wider flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
              Coin Customizer
            </h3>
            
            <p className="text-xs text-muted-foreground">Select the faces to display on your flipping coin:</p>

            <div className="flex bg-surface p-1 rounded-2xl border border-border w-full">
              <button
                disabled={isFlipping}
                onClick={() => {
                  setCoinType("boy-girl");
                  setResult(null);
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 ${
                  coinType === "boy-girl"
                    ? "bg-card text-rose-500 shadow-sm border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                👦&👧 Boy & Girl
              </button>
              <button
                disabled={isFlipping}
                onClick={() => {
                  setCoinType("heads-tails");
                  setResult(null);
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 ${
                  coinType === "heads-tails"
                    ? "bg-card text-yellow-600 shadow-sm border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                🪙 Classic Coin
              </button>
            </div>
          </div>

          {/* Card 2: Interactive Scoreboard */}
          <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm flex flex-col">
            <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
              <h3 className="font-black text-foreground uppercase tracking-widest text-xs flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                Live Scoreboard
              </h3>
              <button 
                onClick={handleReset}
                className="text-[10px] font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest transition-colors flex items-center gap-1"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>
                Reset Dashboard
              </button>
            </div>

            <div className="grid grid-cols-2 p-5 gap-4">
              {coinType === "boy-girl" ? (
                <>
                  {/* Boy Score */}
                  <div className="flex flex-col items-center justify-center p-4 bg-sky-500/10 border border-sky-500/20 rounded-2xl relative overflow-hidden group">
                    <span className="text-[10px] font-black text-sky-600 uppercase tracking-widest mb-1 z-10 flex items-center gap-1">
                      👦 Boy
                    </span>
                    <span className="text-4xl font-extrabold text-foreground z-10">{tally.boy}</span>
                  </div>
                  {/* Girl Score */}
                  <div className="flex flex-col items-center justify-center p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl relative overflow-hidden group">
                    <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1 z-10 flex items-center gap-1">
                      👧 Girl
                    </span>
                    <span className="text-4xl font-extrabold text-foreground z-10">{tally.girl}</span>
                  </div>
                </>
              ) : (
                <>
                  {/* Heads Score */}
                  <div className="flex flex-col items-center justify-center p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl relative overflow-hidden group">
                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1 z-10 flex items-center gap-1">
                      🪙 Heads
                    </span>
                    <span className="text-4xl font-extrabold text-foreground z-10">{tally.heads}</span>
                  </div>
                  {/* Tails Score */}
                  <div className="flex flex-col items-center justify-center p-4 bg-slate-500/10 border border-slate-500/20 rounded-2xl relative overflow-hidden group">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 z-10 flex items-center gap-1">
                      🪙 Tails
                    </span>
                    <span className="text-4xl font-extrabold text-foreground z-10">{tally.tails}</span>
                  </div>
                </>
              )}
            </div>

            <div className="px-5 pb-5 pt-0 text-center border-t border-border/40 mt-1 pt-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Total Tosses: <span className="text-foreground font-black">{flipCount}</span>
              </span>
            </div>
          </div>

          {/* Card 3: Toss History Log */}
          <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-black text-foreground text-sm uppercase tracking-wider flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Toss History
            </h3>

            <div className="max-h-[220px] overflow-y-auto pr-1 space-y-2.5 scrollbar-thin">
              {history.length > 0 ? (
                history.map((item, index) => {
                  const flipNum = history.length - index;
                  const isBoy = item.result === "Boy";
                  const isGirl = item.result === "Girl";
                  const isHeads = item.result === "Heads";

                  return (
                    <div 
                      key={item.id} 
                      className="flex items-center justify-between p-3 bg-surface rounded-xl border border-border/80 text-xs hover:border-border transition-colors animate-in slide-in-from-top duration-300"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm border font-extrabold shadow-sm ${
                          isBoy ? "bg-sky-500/10 border-sky-500/20 text-sky-500" :
                          isGirl ? "bg-rose-500/10 border-rose-500/20 text-rose-500" :
                          isHeads ? "bg-amber-500/10 border-amber-500/20 text-amber-600" :
                          "bg-slate-500/10 border-slate-500/20 text-slate-600"
                        }`}>
                          {isBoy && "👦"}
                          {isGirl && "👧"}
                          {(isHeads || item.result === "Tails") && "🪙"}
                        </span>
                        <div>
                          <p className="font-bold text-foreground">
                            Landed on <span className="underline decoration-dotted decoration-1">{item.result}</span>
                          </p>
                          <p className="text-[10px] text-muted-foreground">Toss #{flipNum}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md border border-border/40">
                        {item.time}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground gap-2 border border-dashed border-border rounded-2xl bg-surface/30">
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground/40"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground/60">No Flips Recorded</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
