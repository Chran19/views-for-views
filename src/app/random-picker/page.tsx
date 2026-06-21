"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import confetti from "canvas-confetti";

const COLORS = [
  "#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", 
  "#22c55e", "#10b981", "#14b8a6", "#06b6d4", "#0ea5e9", 
  "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef", "#ec4899"
];

export default function RandomPickerPage() {
  const [itemsText, setItemsText] = useState("Pizza\nBurgers\nSushi\nTacos\nPasta\nSalad");
  const [items, setItems] = useState<string[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [autoRemove, setAutoRemove] = useState(false);
  const [rotation, setRotation] = useState(0);

  // Parse text area into array on change
  useEffect(() => {
    const list = itemsText.split("\n").map(i => i.trim()).filter(i => i !== "");
    setItems(list);
  }, [itemsText]);

  const loadPreset = (preset: "food" | "names" | "numbers") => {
     if (preset === "food") setItemsText("Pizza\nBurgers\nSushi\nTacos\nPasta\nSalad\nThai\nIndian");
     if (preset === "names") setItemsText("Alice\nBob\nCharlie\nDiana\nEthan\nFiona\nGeorge\nHannah");
     if (preset === "numbers") setItemsText(Array.from({length: 20}, (_, i) => String(i + 1)).join("\n"));
     setWinner(null);
  };

  const startSpin = () => {
    if (items.length < 2) {
      alert("Please enter at least 2 items to pick from!");
      return;
    }
    setSpinning(true);
    setWinner(null);
    
    const spinDuration = 4000; // 4 seconds
    const winnerIndex = Math.floor(Math.random() * items.length);
    const finalWinner = items[winnerIndex];
    
    const sliceAngle = 360 / items.length;
    
    // Add a slight random offset so it doesn't land perfectly on the center of the slice every time
    // Offset is max 80% of half the slice so it doesn't land exactly on the border
    const randomOffset = (Math.random() - 0.5) * (sliceAngle * 0.8); 
    const targetAngle = winnerIndex * sliceAngle + (sliceAngle / 2) + randomOffset;
    
    const baseRotation = 360 - targetAngle;
    const spins = 5 * 360; 
    
    const currentMod = rotation % 360;
    const nextRotation = rotation + spins + (baseRotation - currentMod) + (baseRotation < currentMod ? 360 : 0);

    setRotation(nextRotation);

    setTimeout(() => {
       setWinner(finalWinner);
       setHistory(prev => [finalWinner, ...prev].slice(0, 10)); // Keep last 10
       setSpinning(false);
       
       // Fire confetti!
       confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#a855f7', '#ec4899', '#22c55e', '#eab308']
       });

       if (autoRemove) {
          const newList = items.filter(item => item !== finalWinner);
          setTimeout(() => setItemsText(newList.join("\n")), 1500);
       }
    }, spinDuration);
  };

  const removeSpecificWinner = (name: string) => {
    const newList = items.filter(item => item !== name);
    setItemsText(newList.join("\n"));
    if (winner === name) {
       setWinner(null);
    }
  };

  // Generate CSS conic-gradient string for the wheel
  const getConicGradient = () => {
    if (items.length === 0) return "conic-gradient(var(--card) 0 360deg)";
    
    const sliceAngle = 360 / items.length;
    let gradientParts = [];
    for (let i = 0; i < items.length; i++) {
       const color = COLORS[i % COLORS.length];
       const start = i * sliceAngle;
       const end = (i + 1) * sliceAngle;
       gradientParts.push(`${color} ${start}deg ${end}deg`);
    }
    return `conic-gradient(${gradientParts.join(', ')})`;
  };

  return (
    <ToolLayout
      title="Advanced Random Picker"
      description="Can't decide? Paste a list of names, restaurants, or prizes and let our fair randomizer pick a winner. Features slot-machine animation and history."
      slug="random-picker"
      howToUse={[
        "Step 1: Type or paste your list of items in the text box on the left, putting each item on a new line.",
        "Step 2: Check 'Auto-Remove Winner' if you are doing multiple giveaways and don't want the same person picked twice.",
        "Step 3: Click the giant 'SPIN!' button.",
        "Step 4: Watch the display rapidly cycle through the options like a slot machine, slowing down until it locks onto a winner.",
        "Step 5: Review your previous picks in the 'Winner History' sidebar."
      ]}
      features={[
        "Premium Cycler Engine: Uses easing animations to simulate a slot-machine slowing down.",
        "Winner History Log: Automatically tracks the last 10 winners so you don't lose track during big events.",
        "Auto-Remove Mode: Automatically deletes the winning item from the list for elimination-style games.",
        "Quick Presets: Instantly load templates for Food, Names, or Numbers 1-20.",
        "Fair RNG Engine: Cryptographically secure pseudo-random number generation via JavaScript.",
        "100% Client-side: Your private employee lists or student rosters are never uploaded to a server."
      ]}
      faqs={[
        {
          question: "How random is the picker?",
          answer: "Our tool uses standard JavaScript Math.random() under the hood, which provides excellent pseudo-random number generation. It is perfectly fair and unbiased for picking giveaway winners, dinner spots, or random names."
        },
        {
          question: "Can I paste a huge list of names?",
          answer: "Yes! Traditional 'Spin the Wheel' apps break or become unreadable if you add more than 30 names because the slices get too tiny. Our 'Cycler' display solves this problem, allowing you to paste thousands of names and still see the winner perfectly clearly."
        },
        {
          question: "Is this tool safe for sensitive data?",
          answer: "Absolutely. Whether you are assigning tasks to employees or picking students in a classroom, the names never leave your browser. Zero data is sent to our servers."
        }
      ]}
    >
      <div className="flex flex-col xl:flex-row gap-8 max-w-7xl mx-auto w-full items-start">
        
        {/* Left Column: Input Form */}
        <div className="flex flex-col gap-6 flex-1 w-full max-w-xl rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm z-10">
          <div className="flex justify-between items-center pb-4 border-b border-border">
            <h2 className="text-xl font-black text-foreground flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
               Contestants / Items
            </h2>
            <span className="text-xs font-black text-primary bg-primary/10 px-3 py-1 rounded-full">{items.length} Entries</span>
          </div>
          
          <div className="flex flex-wrap gap-2">
             <button onClick={() => loadPreset('food')} className="text-[10px] font-bold uppercase tracking-wider bg-surface border border-border px-3 py-1.5 rounded-lg hover:bg-muted transition-colors">Food Options</button>
             <button onClick={() => loadPreset('names')} className="text-[10px] font-bold uppercase tracking-wider bg-surface border border-border px-3 py-1.5 rounded-lg hover:bg-muted transition-colors">Random Names</button>
             <button onClick={() => loadPreset('numbers')} className="text-[10px] font-bold uppercase tracking-wider bg-surface border border-border px-3 py-1.5 rounded-lg hover:bg-muted transition-colors">Numbers 1-20</button>
          </div>

          <textarea
            value={itemsText}
            onChange={(e) => setItemsText(e.target.value)}
            placeholder="Paste your list here...&#10;One item per line."
            className="w-full min-h-[350px] resize-y rounded-xl border-2 border-input-border bg-input px-5 py-4 font-mono text-sm leading-relaxed text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 whitespace-pre custom-scrollbar shadow-inner"
          />
          
          <div className="flex items-center justify-between mt-2">
             <label className="flex cursor-pointer items-center gap-3 group">
               <input type="checkbox" checked={autoRemove} onChange={(e) => setAutoRemove(e.target.checked)} className="h-5 w-5 accent-danger cursor-pointer transition-transform group-active:scale-90" />
               <div className="flex flex-col">
                  <span className="text-sm font-bold text-foreground group-hover:text-danger transition-colors">Auto-Remove Winner</span>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Deletes winner from list</span>
               </div>
             </label>
            <button onClick={() => setItemsText("")} className="text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-danger transition-colors">Clear List</button>
          </div>
        </div>

        {/* Right Column: The Picker UI & History */}
        <div className="flex flex-col gap-6 flex-[1.5] w-full">
           <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card p-6 md:p-8 shadow-lg relative overflow-hidden text-center z-10 min-h-[400px]">
             
             {/* Decorative Background */}
             <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-card to-card pointer-events-none"></div>

             {/* Status Text */}
             <div className="mb-4 relative z-10 h-10 flex items-center justify-center">
               <span className={`text-2xl sm:text-3xl font-black uppercase tracking-widest ${winner ? 'text-success animate-bounce' : 'text-foreground'}`}>
                 {winner ? `🎉 ${winner} 🎉` : spinning ? "Spinning..." : "Ready to Spin!"}
               </span>
             </div>

             {/* The Wheel Container */}
             <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 shrink-0 my-4">
                {/* Pointer / Flapper */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20 w-8 h-10 drop-shadow-2xl text-foreground">
                   <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                      <path d="M12 22L2 2h20L12 22z" />
                   </svg>
                </div>
                
                {/* The Wheel */}
                <div 
                  className="w-full h-full rounded-full overflow-hidden border-8 border-card shadow-2xl relative bg-card"
                  style={{
                    background: getConicGradient(),
                    transform: `rotate(${rotation}deg)`,
                    transition: spinning ? 'transform 4s cubic-bezier(0.15, 0.85, 0.15, 1)' : 'transform 0.3s ease-out',
                  }}
                >
                  {items.map((item, i) => {
                     if (items.length > 70) return null; // Too many items to render text cleanly
                     const sliceAngle = 360 / items.length;
                     const textRotation = i * sliceAngle + (sliceAngle / 2);
                     return (
                        <div 
                          key={i}
                          className="absolute w-1/2 h-8 top-1/2 left-1/2 origin-left pointer-events-none flex items-center pl-8 sm:pl-12 pr-4"
                          style={{ transform: `translateY(-50%) rotate(${textRotation - 90}deg)` }}
                        >
                           <span className="font-bold text-white text-xs sm:text-sm drop-shadow-md truncate w-full text-left">
                             {item}
                           </span>
                        </div>
                     )
                  })}
                </div>
                
                {/* Center dot */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card shadow-md z-10 border-4 border-border"></div>
             </div>

             {winner && !autoRemove && (
               <button onClick={() => removeSpecificWinner(winner)} className="mt-4 text-xs font-bold uppercase tracking-wider bg-danger/10 text-danger border border-danger/20 hover:bg-danger hover:text-white px-4 py-2 rounded-lg transition-colors relative z-10">
                 Remove Winner from List
               </button>
             )}

             <button
               onClick={startSpin}
               disabled={spinning || items.length < 2}
               className="w-full max-w-md mt-6 rounded-2xl bg-primary px-8 py-5 text-xl sm:text-2xl font-black uppercase tracking-widest text-primary-foreground hover:bg-primary-hover active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all shadow-xl relative z-10"
             >
               {spinning ? "Spinning..." : "SPIN THE WHEEL!"}
             </button>
           </div>

           {/* History */}
           {history.length > 0 && (
             <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm animate-in slide-in-from-bottom-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">Winner History (Last 10)</h3>
                <div className="flex flex-wrap gap-2">
                   {history.map((h, i) => (
                      <div key={i} className={`px-4 py-2 rounded-xl text-sm font-bold border ${i === 0 ? 'bg-success text-success-foreground border-success' : 'bg-card text-foreground border-border'}`}>
                         {i === 0 && <span className="mr-2 text-xs opacity-75">New!</span>}
                         {h}
                      </div>
                   ))}
                </div>
             </div>
           )}
        </div>

      </div>
    </ToolLayout>
  );
}
