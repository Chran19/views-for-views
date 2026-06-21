"use client";

import { useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { getRelatedTools } from "@/lib/tools";
import ShareButton from "@/components/ShareButton";

export default function LoveCalculatorPage() {
  const related = getRelatedTools("love-calculator", 4);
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
      
      // Fire Confetti Celebration
      confetti({
         particleCount: score >= 75 ? 150 : 80,
         spread: score >= 75 ? 90 : 60,
         origin: { y: 0.6 },
         colors: score >= 75 ? ['#ec4899', '#db2777', '#fbcfe8', '#ffffff'] : ['#ec4899', '#9ca3af', '#d1d5db']
      });
      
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
    if (score >= 75) return "text-[#ec4899] border-[#ec4899]"; 
    if (score >= 50) return "text-primary border-primary";
    if (score >= 30) return "text-warning border-warning";
    return "text-muted-foreground border-border";
  };
  
  const getBgColor = (score: number) => {
    if (score >= 75) return "bg-[#ec4899]"; 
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
    <main className="min-h-screen bg-[#fafafa] relative overflow-hidden font-sans selection:bg-[#ec4899]/30">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-[#fff0f5] to-transparent pointer-events-none"></div>
      <div className="absolute top-20 left-20 text-[#ec4899]/20 animate-pulse"><svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg></div>
      <div className="absolute top-40 right-32 text-[#ec4899]/10 animate-bounce" style={{animationDelay: '1s'}}><svg width="60" height="60" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg></div>
      <div className="absolute bottom-40 left-1/4 text-[#ec4899]/10 animate-pulse" style={{animationDelay: '0.5s'}}><svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg></div>

      {/* Navbar / Back Button */}
      <nav className="relative z-50 px-6 py-6 max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-[#ec4899] font-bold text-sm tracking-widest uppercase hover:opacity-70 transition-opacity">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Back to Tools
        </Link>
      </nav>

      {/* Main Content */}
      <section className="relative z-10 w-full max-w-[1000px] mx-auto px-4 pb-24 pt-4 flex flex-col items-center">
        
        {/* Title Block */}
        <div className="text-center space-y-3 mb-12">
          <h1 className="text-3xl md:text-5xl font-black text-[#1e1b4b] flex items-center justify-center gap-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#ec4899" className="hidden sm:block"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            Find Out If You're A Match
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#ec4899" className="hidden sm:block"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </h1>
          <p className="text-sm md:text-base font-medium text-slate-400">Enter both names below to analyze your cosmic compatibility.</p>
        </div>

        {/* Global Wrapper for layout overlap */}
        <div className="w-full relative flex flex-col items-center max-w-4xl mx-auto">
          
          {/* Decorative Characters */}
          <div className="hidden lg:block absolute bottom-[70%] left-[-150px] xl:left-[-220px] w-64 xl:w-[320px] pointer-events-none z-30 drop-shadow-2xl hover:-translate-y-2 transition-transform duration-500 origin-bottom">
             <img src="/characters/boy.svg" alt="Boy character" className="w-full h-auto" />
          </div>
          
          <div className="hidden lg:block absolute bottom-[70%] right-[-150px] xl:right-[-220px] w-64 xl:w-[320px] pointer-events-none z-30 drop-shadow-2xl hover:-translate-y-2 transition-transform duration-500 origin-bottom">
             <img src="/characters/girl.svg" alt="Girl character" className="w-full h-auto" />
          </div>

          {/* Top Input Card */}
          <div className="w-full bg-white/90 backdrop-blur-md p-6 md:p-8 rounded-[2rem] border border-pink-100 shadow-[0_8px_30px_rgb(236,72,153,0.05)] relative z-10 flex flex-col sm:flex-row items-center gap-6">
            
            {/* Person 1 */}
            <div className="w-full flex flex-col gap-2">
               <label className="text-[10px] font-bold uppercase tracking-widest text-[#ec4899] ml-4">Person 1</label>
               <div className="relative">
                 <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#ec4899]/40 pointer-events-none">
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                 </div>
                 <input
                   type="text"
                   placeholder="Your Name"
                   value={name1}
                   onChange={(e) => setName1(e.target.value)}
                   className="w-full rounded-2xl border-2 border-pink-50 bg-white pl-12 pr-6 py-4 text-center text-lg font-black text-[#1e1b4b] focus:border-[#ec4899] focus:outline-none focus:ring-4 focus:ring-[#ec4899]/10 transition-all placeholder:text-slate-300 placeholder:font-medium"
                 />
               </div>
            </div>
            
            <div className="text-3xl text-[#ec4899] shrink-0 font-black pt-6 opacity-50">
              +
            </div>

            {/* Person 2 */}
            <div className="w-full flex flex-col gap-2">
               <label className="text-[10px] font-bold uppercase tracking-widest text-[#ec4899] ml-4">Person 2</label>
               <div className="relative">
                 <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#ec4899]/40 pointer-events-none">
                   <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                 </div>
                 <input
                   type="text"
                   placeholder="Their Name"
                   value={name2}
                   onChange={(e) => setName2(e.target.value)}
                   className="w-full rounded-2xl border-2 border-pink-50 bg-white pl-12 pr-6 py-4 text-center text-lg font-black text-[#1e1b4b] focus:border-[#ec4899] focus:outline-none focus:ring-4 focus:ring-[#ec4899]/10 transition-all placeholder:text-slate-300 placeholder:font-medium"
                 />
               </div>
            </div>

          </div>

          {/* Action Button (Overlapping) */}
          <div className="relative z-40 -mt-6 mb-6">
            <button
              onClick={calculateLove}
              disabled={calculating || !name1.trim() || !name2.trim()}
              className="rounded-full bg-gradient-to-r from-[#ec4899] to-[#db2777] px-10 py-5 text-lg font-black uppercase tracking-widest text-white hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 transition-all shadow-[0_15px_30px_rgba(236,72,153,0.3)] flex items-center gap-3"
            >
              {calculating ? "Analyzing Hearts..." : "Calculate True Love"}
              {!calculating && <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>}
            </button>
          </div>

          {/* Results Box */}
          <div className={`w-full bg-white/90 backdrop-blur-md p-8 md:p-12 rounded-[2.5rem] border border-pink-100 shadow-[0_20px_60px_rgb(236,72,153,0.05)] transition-all duration-700 relative z-20 min-h-[350px] flex flex-col items-center justify-center ${result !== null ? 'ring-4 ring-pink-50' : ''}`}>
            
            {calculating ? (
              <div className="flex flex-col items-center gap-6">
                <div className="relative">
                   <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="#ec4899" className="animate-ping opacity-30 absolute top-0 left-0">
                     <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                   </svg>
                   <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="1" className="relative z-10 scale-110 drop-shadow-[0_0_15px_rgba(236,72,153,0.5)] animate-pulse">
                     <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                   </svg>
                </div>
                <p className="text-xl font-black uppercase tracking-widest text-slate-300 animate-pulse">Waiting for names...</p>
              </div>
            ) : result !== null ? (
              <div className="flex flex-col items-center w-full animate-in zoom-in duration-500">
                
                <div className="flex flex-col items-center mb-10">
                   <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Overall Match Score</span>
                   <div className={`text-[120px] leading-none font-black mb-4 tracking-tighter ${getColor(result.score)} drop-shadow-md`}>
                     {result.score}%
                   </div>
                   <h3 className={`text-2xl sm:text-3xl font-black uppercase tracking-wider mb-4 ${getColor(result.score)}`}>
                     {getMessage(result.score)}
                   </h3>
                   <div className="flex items-center justify-center gap-3 bg-slate-50 px-6 py-2.5 rounded-full border border-slate-100 shadow-inner">
                     <span className="flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-[#ec4899]/70"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><span className="font-black text-slate-700 text-sm">{name1}</span></span> 
                     <span className="text-[#ec4899] font-black text-lg leading-none">+</span> 
                     <span className="flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-[#ec4899]/70"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><span className="font-black text-slate-700 text-sm">{name2}</span></span>
                   </div>
                </div>

                {/* Advanced Metrics */}
                <div className="w-full max-w-2xl grid sm:grid-cols-2 gap-x-12 gap-y-8 mt-2 p-8 bg-slate-50 rounded-[2rem] border border-slate-100">
                   
                   <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-end">
                         <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">Trust & Loyalty</span>
                         <span className="text-sm font-black text-[#1e1b4b]">{result.trust}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                         <div className={`h-full ${getBgColor(result.trust)} rounded-full`} style={{ width: `${result.trust}%` }}></div>
                      </div>
                   </div>

                   <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-end">
                         <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">Passion & Romance</span>
                         <span className="text-sm font-black text-[#1e1b4b]">{result.passion}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                         <div className={`h-full ${getBgColor(result.passion)} rounded-full`} style={{ width: `${result.passion}%` }}></div>
                      </div>
                   </div>

                   <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-end">
                         <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">Communication</span>
                         <span className="text-sm font-black text-[#1e1b4b]">{result.communication}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                         <div className={`h-full ${getBgColor(result.communication)} rounded-full`} style={{ width: `${result.communication}%` }}></div>
                      </div>
                   </div>

                   <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-end">
                         <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">Humor & Fun</span>
                         <span className="text-sm font-black text-[#1e1b4b]">{result.humor}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                         <div className={`h-full ${getBgColor(result.humor)} rounded-full`} style={{ width: `${result.humor}%` }}></div>
                      </div>
                   </div>
                </div>

                <button onClick={shareResult} className="mt-10 text-[11px] font-bold uppercase tracking-widest text-slate-400 hover:text-[#ec4899] flex items-center gap-2 bg-white px-5 py-2.5 rounded-full border border-slate-200 shadow-sm transition-colors">
                   <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
                   Share Result
                </button>

              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 opacity-30">
                <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
                </svg>
                <p className="text-sm font-black uppercase tracking-widest">Waiting for names...</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Quote */}
        <div className="mt-16 text-center text-sm font-medium text-slate-400">
           Love isn't always a perfect match,<br />
           <span className="text-[#ec4899] font-bold">but every connection has its own magic.</span>
        </div>

      </section>

      {/* SEO Content & Layout Grid */}
      <section className="relative z-10 w-full max-w-[1200px] mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Column (Content) */}
          <div className="lg:col-span-2 space-y-8">
             
             {/* Advertisement Placeholder */}
             <div>
                <h2 className="text-xl font-bold text-[#1e1b4b] mb-4">Advertisement</h2>
                <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center p-8 min-h-[200px] border-dashed">
                   <h3 className="text-lg font-bold text-[#1e1b4b]">728×90 / 970×250 Banner Space</h3>
                   <p className="text-sm text-slate-400 mt-2">Optimized rectangular slot for primary ad network placement.</p>
                </div>
             </div>

             {/* How to Use */}
             <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
                <h2 className="text-2xl font-bold text-[#1e1b4b] mb-8">How to Use</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-10 gap-x-4">
                   {[
                     { step: 1, title: "Enter Names", desc: "Type your full name and your crush's name into the input boxes." },
                     { step: 2, title: "Calculate", desc: "Click the giant pink 'Calculate True Love' button to start." },
                     { step: 3, title: "Wait", desc: "Watch the heartbeat animation while our algorithm processes." },
                     { step: 4, title: "Results", desc: "Reveal your overall compatibility percentage." },
                     { step: 5, title: "Analyze", desc: "Check your advanced breakdown metrics like Trust and Passion." },
                     { step: 6, title: "Share", desc: "Copy your results to share them with your friends." }
                   ].map((item) => (
                     <div key={item.step} className="flex flex-col items-center text-center">
                        <div className="w-12 h-12 rounded-full bg-[#ec4899] text-white flex items-center justify-center font-bold text-lg mb-4 shadow-[0_4px_15px_rgba(236,72,153,0.4)]">
                          {item.step}
                        </div>
                        <h4 className="font-bold text-[#1e1b4b] text-sm mb-2">{item.title}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed px-2">{item.desc}</p>
                     </div>
                   ))}
                </div>
             </div>

             {/* Features & Why Choose */}
             <div className="grid md:grid-cols-2 gap-8">
                
                {/* Features */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
                   <h2 className="text-2xl font-bold text-[#1e1b4b] mb-6">Features</h2>
                   <ul className="space-y-4">
                      {[
                        "Advanced Deterministic Algorithm",
                        "In-Depth Metric Breakdown",
                        "Animated Heartbeat Screen",
                        "Personalized Messages",
                        "One-Click Share",
                        "100% Private & Secure"
                      ].map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                           <svg className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                           <span className="text-sm font-medium text-slate-600">{feature}</span>
                        </li>
                      ))}
                   </ul>
                </div>

                {/* Why Choose */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 bg-gradient-to-br from-white to-pink-50/50">
                   <h2 className="text-xl font-bold text-[#1e1b4b] mb-4 flex items-center gap-3">
                     <svg className="w-6 h-6 text-orange-400 fill-orange-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                     Why Choose Our Love Calculator?
                   </h2>
                   <p className="text-sm text-slate-500 leading-relaxed">
                     Our tool is built with privacy and entertainment in mind. No complex steps, no hidden costs, just a fun and completely local way to test your cosmic compatibility inside your browser. Everything runs securely on your own device!
                   </p>
                </div>
             </div>

             {/* FAQ */}
             <div>
               <h2 className="text-2xl font-bold text-[#1e1b4b] mb-6 mt-8">Frequently Asked Questions</h2>
               <div className="space-y-4">
                 {[
                    { q: "Is the Love Calculator scientifically accurate?", a: "No! This is purely a fun, entertainment-based game. It uses a mathematical hash function on the letters of your names to generate a percentage. Do not make real-life relationship decisions based on this tool!" },
                    { q: "Why do I get the same score every time?", a: "Our calculator uses a deterministic algorithm. This means if you type 'John' and 'Jane', the math will always calculate the exact same percentage. It makes the game fair so you can't just keep clicking until you get 100%." },
                    { q: "Does the order of the names matter?", a: "Yes! Because of how the mathematical hash mixes the characters, putting your name first vs your crush's name first might result in a slightly different score. Try both!" },
                    { q: "Can anyone see the names I type?", a: "Absolutely not. This entire website runs locally inside your browser using JavaScript. The names you type are never transmitted over the internet or saved to any database." }
                 ].map((faq, i) => (
                    <details key={i} className="group bg-white rounded-2xl border border-slate-100 shadow-sm p-6 [&_summary::-webkit-details-marker]:hidden">
                       <summary className="flex items-center justify-between cursor-pointer font-bold text-[#1e1b4b]">
                          {faq.q}
                          <span className="transition group-open:rotate-180 text-slate-400">
                             <svg fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24"><polyline points="6 9 12 15 18 9"/></svg>
                          </span>
                       </summary>
                       <p className="text-slate-500 mt-4 text-sm leading-relaxed">
                          {faq.a}
                       </p>
                    </details>
                 ))}
               </div>
             </div>

          </div>

          {/* Right Column (Sidebar) */}
          <div className="lg:col-span-1">
             <div className="sticky top-24 space-y-8">
                
                {/* Share Block */}
                <div>
                   <h2 className="text-xl font-bold text-[#1e1b4b] mb-4">Share & Related</h2>
                   <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden">
                      <ShareButton title="Advanced Love Calculator" />
                   </div>
                </div>

                {/* More Tools */}
                <div>
                   <h3 className="text-sm font-bold text-[#1e1b4b] mb-4 px-2">More Tools</h3>
                   <div className="space-y-3">
                      {related.map(tool => (
                         <Link key={tool.slug} href={`/${tool.slug}`} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-pink-200 hover:shadow-md transition-all group">
                            <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-pink-50 text-pink-500 group-hover:scale-110 transition-transform">
                              <span className="text-xl leading-none">{tool.icon}</span>
                            </span>
                            <span className="font-bold text-sm text-slate-700 group-hover:text-[#ec4899] transition-colors">{tool.name}</span>
                         </Link>
                      ))}
                   </div>
                </div>

             </div>
          </div>

        </div>
      </section>
      
    </main>
  );
}
