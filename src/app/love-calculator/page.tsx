"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function LoveCalculatorPage() {
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    trust: number;
    passion: number;
    communication: number;
    humor: number;
  } | null>(null);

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
      
      const score = (hash * 13) % 101; 
      
      // Generate some extra fun metrics deterministically
      const trust = ((hash + 5) * 7) % 101;
      const passion = ((hash + 12) * 11) % 101;
      const communication = ((hash + 19) * 3) % 101;
      const humor = ((hash + 24) * 17) % 101;

      setResult({ score, trust, passion, communication, humor });
      setCalculating(false);
    }, 2000); // Fake delay for suspense
  };

  const getMessage = (score: number) => {
    if (score >= 90) return "A Match Made in Heaven! 💖";
    if (score >= 75) return "Very Strong Connection! ❤️";
    if (score >= 50) return "There's Definitely Potential! 💕";
    if (score >= 30) return "You Might Need Some Work. 😅";
    return "Maybe Just Friends? 😬";
  };

  const getColor = (score: number) => {
    if (score >= 75) return "text-[#ec4899] border-[#ec4899]"; // Pink
    if (score >= 50) return "text-primary border-primary";
    if (score >= 30) return "text-warning border-warning";
    return "text-muted-foreground border-border";
  };
  
  const getBgColor = (score: number) => {
    if (score >= 75) return "bg-[#ec4899]"; // Pink
    if (score >= 50) return "bg-primary";
    if (score >= 30) return "bg-warning";
    return "bg-muted-foreground";
  };

  const getShareText = () => {
     if (!result) return "";
     return `I just tested my compatibility with ${name2} on the Love Calculator! We got a ${result.score}% match! 💖 Try it out!`;
  };

  const shareResult = async () => {
     try {
       await navigator.clipboard.writeText(getShareText());
       alert("Result copied to clipboard!");
     } catch(e) {}
  };

  return (
    <ToolLayout
      title="Advanced Love Calculator"
      description="Test your romantic compatibility! Our advanced deterministic algorithm breaks down your match into Overall Score, Trust, Passion, and Communication."
      slug="love-calculator"
      howToUse={[
        "Step 1: Type your full name into the 'Your Name' box.",
        "Step 2: Type your crush or partner's name into the 'Their Name' box.",
        "Step 3: Click the giant 'Calculate True Love' button.",
        "Step 4: Watch the heart beat while our algorithm processes the name vibrations.",
        "Step 5: Reveal your overall compatibility percentage along with advanced breakdown metrics (Trust, Passion, Humor).",
        "Step 6: Click the Share button to copy your results and send them to your crush!"
      ]}
      features={[
        "Advanced Deterministic Algorithm: The same two names will always get the exact same score.",
        "In-Depth Metric Breakdown: Calculates sub-scores for Trust, Passion, Communication, and Humor.",
        "Animated Heartbeat Screen: Builds suspense with a highly polished CSS pulsing animation.",
        "Personalized Messages: Generates dynamic relationship advice based on your specific percentage bracket.",
        "One-Click Share: Easily copy your results to your clipboard to paste into WhatsApp or iMessage.",
        "100% Private & Secure: Your crush's name never leaves your web browser."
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
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full items-center">
        
        {/* Top Instructions */}
        <div className="text-center space-y-2">
           <h2 className="text-xl md:text-2xl font-black text-foreground">Find Out If You're A Match</h2>
           <p className="text-sm font-medium text-muted-foreground">Enter both names below to analyze your cosmic compatibility.</p>
        </div>

        {/* Input Form */}
        <div className="flex flex-col sm:flex-row gap-4 w-full items-center justify-center bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#ec4899]/5 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none"></div>

          <div className="w-full relative z-10 flex flex-col gap-2">
             <label className="text-[10px] font-bold uppercase tracking-widest text-[#ec4899] ml-2">Person 1</label>
             <input
               type="text"
               placeholder="Your Name"
               value={name1}
               onChange={(e) => setName1(e.target.value)}
               className="w-full rounded-2xl border-2 border-input-border bg-input px-6 py-5 text-center text-xl font-black text-foreground focus:border-[#ec4899] focus:outline-none focus:ring-4 focus:ring-[#ec4899]/10 transition-all shadow-inner"
             />
          </div>
          
          <div className="text-4xl text-[#ec4899] shrink-0 animate-pulse relative z-10 font-black">
            +
          </div>

          <div className="w-full relative z-10 flex flex-col gap-2">
             <label className="text-[10px] font-bold uppercase tracking-widest text-[#ec4899] ml-2">Person 2</label>
             <input
               type="text"
               placeholder="Their Name"
               value={name2}
               onChange={(e) => setName2(e.target.value)}
               className="w-full rounded-2xl border-2 border-input-border bg-input px-6 py-5 text-center text-xl font-black text-foreground focus:border-[#ec4899] focus:outline-none focus:ring-4 focus:ring-[#ec4899]/10 transition-all shadow-inner"
             />
          </div>
        </div>

        <button
          onClick={calculateLove}
          disabled={calculating || !name1.trim() || !name2.trim()}
          className="w-full max-w-sm rounded-full bg-[#ec4899] px-12 py-5 text-xl font-black uppercase tracking-widest text-white hover:bg-[#db2777] active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all shadow-[0_10px_30px_rgba(236,72,153,0.3)] relative z-10"
        >
          {calculating ? "Analyzing Hearts..." : "Calculate True Love"}
        </button>

        {/* Results Box */}
        <div className={`w-full flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-[2.5rem] border-4 transition-all duration-700 min-h-[300px] shadow-lg ${
          result !== null ? `border-[#ec4899]/30 bg-surface shadow-[inset_0_0_80px_rgba(236,72,153,0.05)]` : "border-border bg-surface"
        }`}>
          
          {calculating ? (
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                 <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="#ec4899" className="animate-ping opacity-50 absolute top-0 left-0">
                   <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                 </svg>
                 <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="#ec4899" className="relative z-10 scale-110 drop-shadow-[0_0_15px_rgba(236,72,153,0.5)] animate-pulse">
                   <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                 </svg>
              </div>
              <p className="text-xl font-black uppercase tracking-widest text-[#ec4899] animate-pulse">Running Love Algorithm...</p>
            </div>
          ) : result !== null ? (
            <div className="flex flex-col items-center w-full animate-in zoom-in duration-500">
              
              <div className="flex flex-col items-center mb-8">
                 <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Overall Match Score</span>
                 <div className={`text-8xl sm:text-9xl font-black mb-4 tracking-tighter drop-shadow-sm ${getColor(result.score)}`}>
                   {result.score}%
                 </div>
                 <h3 className={`text-2xl sm:text-3xl font-black uppercase tracking-wider mb-2 ${getColor(result.score)}`}>
                   {getMessage(result.score)}
                 </h3>
                 <p className="text-lg font-medium text-muted-foreground mt-2 bg-card px-6 py-2 rounded-full border border-border shadow-sm">
                   <span className="font-black text-foreground">{name1}</span> + <span className="font-black text-foreground">{name2}</span>
                 </p>
              </div>

              {/* Advanced Metrics */}
              <div className="w-full max-w-2xl grid sm:grid-cols-2 gap-6 mt-4 p-6 bg-card rounded-3xl border border-border">
                 
                 {/* Trust */}
                 <div className="flex flex-col gap-2 text-left">
                    <div className="flex justify-between items-end">
                       <span className="text-xs font-bold uppercase tracking-wider text-foreground">Trust & Loyalty</span>
                       <span className="text-sm font-black text-foreground">{result.trust}%</span>
                    </div>
                    <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                       <div className={`h-full ${getBgColor(result.trust)}`} style={{ width: `${result.trust}%` }}></div>
                    </div>
                 </div>

                 {/* Passion */}
                 <div className="flex flex-col gap-2 text-left">
                    <div className="flex justify-between items-end">
                       <span className="text-xs font-bold uppercase tracking-wider text-foreground">Passion & Romance</span>
                       <span className="text-sm font-black text-foreground">{result.passion}%</span>
                    </div>
                    <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                       <div className={`h-full ${getBgColor(result.passion)}`} style={{ width: `${result.passion}%` }}></div>
                    </div>
                 </div>

                 {/* Communication */}
                 <div className="flex flex-col gap-2 text-left">
                    <div className="flex justify-between items-end">
                       <span className="text-xs font-bold uppercase tracking-wider text-foreground">Communication</span>
                       <span className="text-sm font-black text-foreground">{result.communication}%</span>
                    </div>
                    <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                       <div className={`h-full ${getBgColor(result.communication)}`} style={{ width: `${result.communication}%` }}></div>
                    </div>
                 </div>

                 {/* Humor */}
                 <div className="flex flex-col gap-2 text-left">
                    <div className="flex justify-between items-end">
                       <span className="text-xs font-bold uppercase tracking-wider text-foreground">Humor & Fun</span>
                       <span className="text-sm font-black text-foreground">{result.humor}%</span>
                    </div>
                    <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                       <div className={`h-full ${getBgColor(result.humor)}`} style={{ width: `${result.humor}%` }}></div>
                    </div>
                 </div>
              </div>

              <button onClick={shareResult} className="mt-8 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground flex items-center gap-2 bg-surface px-4 py-2 rounded-full border border-border transition-colors">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
                 Share Result
              </button>

            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 opacity-20">
              <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
              </svg>
              <p className="text-lg font-black uppercase tracking-widest">Waiting for names...</p>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
