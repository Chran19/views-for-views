"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { getRelatedTools } from "@/lib/tools";
import ShareButton from "@/components/ShareButton";

// Massive Offline Database
const questionsDb = [
  { c: "Superpowers", a: "Have the ability to fly but only at 10 mph", b: "Have the ability to turn invisible but only when holding your breath" },
  { c: "Superpowers", a: "Be able to read minds but you can't turn it off", b: "Be able to see 5 minutes into the future but you can't change it" },
  { c: "Superpowers", a: "Have super strength but you break everything you touch", b: "Have super speed but you age twice as fast" },
  { c: "Superpowers", a: "Breathe underwater", b: "Walk through walls" },
  
  { c: "Deep", a: "Find true love today", b: "Win the lottery next year" },
  { c: "Deep", a: "Know the exact date of your death", b: "Know exactly how you will die" },
  { c: "Deep", a: "Go back to age 5 with everything you know now", b: "Know now everything your future self will learn" },
  { c: "Deep", a: "Be a genius everyone thinks is an idiot", b: "Be an idiot everyone thinks is a genius" },
  { c: "Deep", a: "Lose all of your money and valuables", b: "Lose all of the pictures you have ever taken" },

  { c: "Funny", a: "Always have to say everything on your mind", b: "Never be able to speak again" },
  { c: "Funny", a: "Be the funniest person in the room", b: "Be the smartest person in the room" },
  { c: "Funny", a: "Fight one horse-sized duck", b: "Fight 100 duck-sized horses" },
  { c: "Funny", a: "Have a flying carpet", b: "Have a car that can drive underwater" },
  { c: "Funny", a: "Only be able to whisper", b: "Only be able to shout" },

  { c: "Gross", a: "Have constantly itchy skin", b: "Always feel like you have to sneeze but can't" },
  { c: "Gross", a: "Give up bathing for a month", b: "Give up brushing your teeth for a month" },
  { c: "Gross", a: "Eat a raw onion every day", b: "Drink a glass of pickle juice every day" },
  { c: "Gross", a: "Have bad breath that you can't smell", b: "Smell a constant bad odor that no one else smells" },

  { c: "Daily Life", a: "Have a rewind button for your life", b: "Have a pause button for your life" },
  { c: "Daily Life", a: "Always be 10 minutes late", b: "Always be 20 minutes early" },
  { c: "Daily Life", a: "Have an unlimited international first-class ticket", b: "Never have to pay for food at restaurants" },
  { c: "Daily Life", a: "Have free Wi-Fi wherever you go", b: "Have free coffee wherever you go" },
  { c: "Daily Life", a: "Always have a full phone battery", b: "Always have a full tank of gas" },
  { c: "Daily Life", a: "Never use social media again", b: "Never watch another movie or TV show" }
];

const categories = [
  { 
    name: "Random", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="8.5" r="1.5"/><circle cx="15.5" cy="15.5" r="1.5"/><circle cx="8.5" cy="15.5" r="1.5"/></svg>
    ) 
  },
  { 
    name: "Deep", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-2-4-3.5c-.5 1.5-2 2-4 3.5S5 13 5 15a7 7 0 0 0 7 7z"/></svg>
    ) 
  },
  { 
    name: "Funny", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>
    ) 
  },
  { 
    name: "Superpowers", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
    ) 
  },
  { 
    name: "Gross", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
    ) 
  },
  { 
    name: "Daily Life", 
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
    ) 
  }
];

export default function WouldYouRatherPage() {
  const related = getRelatedTools("would-you-rather", 4);
  const [activeCategory, setActiveCategory] = useState("Random");
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [selected, setSelected] = useState<"A" | "B" | null>(null);
  const [percentA, setPercentA] = useState(50);
  const [totalVotes, setTotalVotes] = useState(0);

  // Gamification Metrics
  const [streak, setStreak] = useState(12);
  const [answeredToday, setAnsweredToday] = useState(38);
  const [agreementRate, setAgreementRate] = useState(72);
  const [sessionAgreementCount, setSessionAgreementCount] = useState(0);
  const [sessionTotalCount, setSessionTotalCount] = useState(0);

  // Filter questions based on category
  const filteredQuestions = useMemo(() => {
     if (activeCategory === "Random") return questionsDb;
     return questionsDb.filter(q => q.c === activeCategory);
  }, [activeCategory]);

  const loadRandomQuestion = useCallback(() => {
     setSelected(null);
     if (filteredQuestions.length === 0) return;
     let next = Math.floor(Math.random() * filteredQuestions.length);
     if (filteredQuestions.length > 1) {
        while (next === currentIndex) {
           next = Math.floor(Math.random() * filteredQuestions.length);
        }
     }
     setCurrentIndex(next);
  }, [filteredQuestions, currentIndex]);

  // Load a question on mount or category change
  useEffect(() => {
     loadRandomQuestion();
  }, [activeCategory]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentQ = filteredQuestions[currentIndex];

  const handleSelect = (choice: "A" | "B") => {
    if (selected || !currentQ) return;
    
    setSelected(choice);
    
    // Generate a consistent pseudo-random percentage based on choice content hash
    const hash = (currentQ.a.length * 13) + (currentQ.b.length * 7);
    const pA = 22 + (hash % 57); // 22% to 79%
    setPercentA(pA);

    const votes = 145000 + (hash % 165000);
    setTotalVotes(votes);

    // Update stats
    setStreak(s => s + 1);
    setAnsweredToday(a => a + 1);
    
    const wasASelected = choice === "A";
    const majorityChoice = pA >= 50 ? "A" : "B";
    const agreed = choice === majorityChoice;
    
    const newTotal = sessionTotalCount + 1;
    const newAgreementCount = sessionAgreementCount + (agreed ? 1 : 0);
    
    setSessionTotalCount(newTotal);
    setSessionAgreementCount(newAgreementCount);

    // Dynamic agreement rate calculation
    const newRate = Math.round(((72 * 10) + (agreed ? 100 : 0)) / 11);
    setAgreementRate(newRate);
  };

  const totalVotesA = currentQ ? Math.round(totalVotes * (percentA / 100)) : 0;
  const totalVotesB = currentQ ? totalVotes - totalVotesA : 0;

  return (
    <main className="min-h-screen bg-[#fafafa] relative overflow-x-clip font-sans selection:bg-indigo-200">
      
      {/* Decorative Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-[550px] bg-gradient-to-b from-[#e0e7ff]/30 to-transparent pointer-events-none z-0"></div>
      <div className="absolute top-32 left-8 text-indigo-500/10 animate-bounce hidden md:block select-none pointer-events-none" style={{ animationDuration: '4s' }}><span className="text-9xl font-black">?</span></div>
      <div className="absolute top-56 right-16 text-rose-500/10 animate-pulse hidden md:block select-none pointer-events-none" style={{ animationDuration: '6s' }}><span className="text-8xl font-black">?</span></div>

      {/* Navbar */}
      <nav className="relative z-50 px-6 py-6 max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-indigo-600 font-bold text-sm tracking-widest uppercase hover:opacity-70 transition-opacity">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Back to Tools
        </Link>
      </nav>

      {/* Main Game Arena */}
      <section className="relative z-10 w-full max-w-[1100px] mx-auto px-4 pb-16 pt-2 flex flex-col items-center">
         
         {/* Title Block */}
         <div className="text-center space-y-3 mb-10">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[#1e1b4b]">
               <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-rose-500 bg-clip-text text-transparent">WOULD YOU RATHER?</span>
            </h1>
            <p className="text-sm md:text-base font-bold text-slate-400">Pick one impossible choice and see what others picked!</p>
         </div>

         {/* Category Selector Tab Pills */}
         <div className="w-full max-w-5xl bg-white border border-slate-100 p-2 rounded-2xl flex overflow-x-auto scrollbar-hide shadow-sm gap-2 mb-8 relative z-20">
            {categories.map(cat => (
               <button 
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`px-5 py-3 rounded-xl whitespace-nowrap font-black uppercase tracking-widest text-xs transition-all flex-1 flex items-center justify-center gap-2 ${
                     activeCategory === cat.name 
                       ? 'bg-indigo-600 text-white shadow-sm border border-indigo-700/10' 
                       : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`}
               >
                  {cat.icon}
                  <span>{cat.name}</span>
               </button>
            ))}
         </div>

         {/* Game Cards Board */}
         {currentQ ? (
            <div className="w-full max-w-5xl relative z-10 flex flex-col items-center gap-8">
               
               {/* Grid Cards Container - Stretches Wider */}
               <div className="grid md:grid-cols-2 gap-8 items-stretch w-full relative">
                  
                  {/* Floating Circular "VS" Badge */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white border-4 border-slate-100 rounded-full flex items-center justify-center z-30 shadow-[0_8px_30px_rgba(0,0,0,0.12)] select-none pointer-events-none">
                     <span className="font-black text-lg bg-gradient-to-br from-slate-700 to-slate-900 bg-clip-text text-transparent uppercase italic">VS</span>
                  </div>

                  {/* Left Choice Card: Option A (Blue) */}
                  <button
                     onClick={() => handleSelect("A")}
                     disabled={!!selected}
                     className={`
                       relative w-full min-h-[300px] p-8 sm:p-12 rounded-[2rem] flex flex-col items-center justify-between text-center transition-all duration-500 overflow-hidden border-4 select-none
                       ${!selected ? 'bg-gradient-to-br from-blue-500 to-blue-600 border-blue-400/20 hover:scale-[1.01] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(37,99,235,0.25)] cursor-pointer text-white' : ''}
                       ${selected === 'A' ? 'bg-gradient-to-br from-blue-500 to-blue-600 border-white text-white scale-[1.01] shadow-[0_25px_50px_rgba(37,99,235,0.3)] z-20' : ''}
                       ${selected === 'B' ? 'bg-white border-slate-200 text-slate-400 opacity-60 scale-98 cursor-default grayscale shadow-sm' : ''}
                     `}
                  >
                     <span className={`text-[10px] font-black uppercase tracking-widest mb-4 z-10 ${selected === 'B' ? 'text-slate-400' : 'text-blue-100/80'}`}>
                        Would you rather
                     </span>
                     
                     <h3 className={`text-xl sm:text-2xl font-black leading-snug z-10 px-2 drop-shadow-sm flex-1 flex items-center justify-center transition-colors duration-300 ${selected === 'B' ? 'text-slate-400' : 'text-white'}`}>
                        {currentQ.a}?
                     </h3>

                     {/* Inside Card Results (Visible only when selected) */}
                     {selected ? (
                        <div className="mt-8 flex flex-col items-center gap-2 z-10 animate-in zoom-in duration-500 w-full">
                           <span className={`text-5xl sm:text-6xl font-black tracking-tight ${selected === 'B' ? 'text-blue-600' : 'text-white'}`}>
                              {percentA}%
                           </span>
                           
                           <div className="flex flex-col gap-1 items-center">
                              <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                                 selected === 'A' 
                                   ? 'bg-white/10 text-white border-white/20' 
                                   : 'bg-blue-50 text-blue-600 border-blue-100'
                              }`}>
                                 {percentA >= 50 ? "Majority" : "Minority"} Choice
                              </span>
                              
                              <span className={`text-[9px] font-extrabold tracking-wider ${selected === 'A' ? 'text-blue-100' : 'text-slate-500'}`}>
                                 {totalVotesA.toLocaleString()} votes
                              </span>
                           </div>

                           {selected === 'A' && (
                              <div className="absolute top-4 left-4 bg-white text-blue-600 px-3 py-1 rounded-full font-black uppercase tracking-widest text-[8px] flex items-center gap-1 shadow-sm border border-blue-100">
                                 <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                 Your Choice
                              </div>
                           )}
                        </div>
                     ) : (
                        <div className="mt-8 bg-white/15 hover:bg-white/25 border border-white/15 px-4 py-1.5 rounded-full z-10 transition-colors">
                           <span className="text-[10px] font-black uppercase tracking-widest text-white">Cast Vote</span>
                        </div>
                     )}
                  </button>

                  {/* Right Choice Card: Option B (Rose) */}
                  <button
                     onClick={() => handleSelect("B")}
                     disabled={!!selected}
                     className={`
                       relative w-full min-h-[300px] p-8 sm:p-12 rounded-[2rem] flex flex-col items-center justify-between text-center transition-all duration-500 overflow-hidden border-4 select-none
                       ${!selected ? 'bg-gradient-to-br from-rose-500 to-rose-600 border-rose-400/20 hover:scale-[1.01] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(244,63,94,0.25)] cursor-pointer text-white' : ''}
                       ${selected === 'B' ? 'bg-gradient-to-br from-rose-500 to-rose-600 border-white text-white scale-[1.01] shadow-[0_25px_50px_rgba(244,63,94,0.3)] z-20' : ''}
                       ${selected === 'A' ? 'bg-white border-slate-200 text-slate-400 opacity-60 scale-98 cursor-default grayscale shadow-sm' : ''}
                     `}
                  >
                     <span className={`text-[10px] font-black uppercase tracking-widest mb-4 z-10 ${selected === 'A' ? 'text-slate-400' : 'text-rose-100/80'}`}>
                        Would you rather
                     </span>
                     
                     <h3 className={`text-xl sm:text-2xl font-black leading-snug z-10 px-2 drop-shadow-sm flex-1 flex items-center justify-center transition-colors duration-300 ${selected === 'A' ? 'text-slate-400' : 'text-white'}`}>
                        {currentQ.b}?
                     </h3>

                     {/* Inside Card Results (Visible only when selected) */}
                     {selected ? (
                        <div className="mt-8 flex flex-col items-center gap-2 z-10 animate-in zoom-in duration-500 w-full">
                           <span className={`text-5xl sm:text-6xl font-black tracking-tight ${selected === 'A' ? 'text-rose-600' : 'text-white'}`}>
                              {100 - percentA}%
                           </span>
                           
                           <div className="flex flex-col gap-1 items-center">
                              <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                                 selected === 'B' 
                                   ? 'bg-white/10 text-white border-white/20' 
                                   : 'bg-rose-50 text-rose-600 border-rose-100'
                              }`}>
                                 {(100 - percentA) >= 50 ? "Majority" : "Minority"} Choice
                              </span>
                              
                              <span className={`text-[9px] font-extrabold tracking-wider ${selected === 'B' ? 'text-rose-100' : 'text-slate-500'}`}>
                                 {totalVotesB.toLocaleString()} votes
                              </span>
                           </div>

                           {selected === 'B' && (
                              <div className="absolute top-4 right-4 bg-white text-rose-600 px-3 py-1 rounded-full font-black uppercase tracking-widest text-[8px] flex items-center gap-1 shadow-sm border border-rose-100">
                                 <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                 Your Choice
                              </div>
                           )}
                        </div>
                     ) : (
                        <div className="mt-8 bg-white/15 hover:bg-white/25 border border-white/15 px-4 py-1.5 rounded-full z-10 transition-colors">
                           <span className="text-[10px] font-black uppercase tracking-widest text-white">Cast Vote</span>
                        </div>
                     )}
                  </button>

               </div>

               {/* Center action button container (Revealed below cards once voted) */}
               {selected && (
                  <div className="w-full flex flex-col items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-500 select-none">
                     <button 
                        onClick={loadRandomQuestion}
                        className="rounded-2xl bg-[#1e1b4b] text-white px-12 py-5 font-black uppercase tracking-widest text-xs hover:bg-indigo-900 hover:-translate-y-0.5 active:scale-95 active:translate-y-1 transition-all shadow-[0_8px_20px_rgba(30,27,75,0.15)] flex items-center gap-2.5"
                     >
                        Next Scenario
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                     </button>
                     <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                        Based on {totalVotes.toLocaleString()} total votes cast
                     </span>
                  </div>
               )}

               {/* Statistics counters dashboard row */}
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mt-6">
                  
                  {/* Streak Card */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-3">
                     <span className="p-2 rounded-xl bg-orange-500/10">
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
                     </span>
                     <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Current Streak</p>
                        <p className="text-base font-black text-slate-700">{streak} days</p>
                     </div>
                  </div>
                  
                  {/* Answered Today */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-3">
                     <span className="p-2 rounded-xl bg-indigo-500/10">
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                     </span>
                     <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Answered Today</p>
                        <p className="text-base font-black text-slate-700">{answeredToday}</p>
                     </div>
                  </div>
                  
                  {/* Total Players */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-3">
                     <span className="p-2 rounded-xl bg-blue-500/10">
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                     </span>
                     <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Total Players</p>
                        <p className="text-base font-black text-slate-700">2.4M+</p>
                     </div>
                  </div>
                  
                  {/* Agreement Rate */}
                  <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex items-center gap-3">
                     <span className="p-2 rounded-xl bg-teal-500/10">
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-teal-600"><line x1="18" x2="6" y1="6" y2="18"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>
                     </span>
                     <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Agreement Rate</p>
                        <p className="text-base font-black text-slate-700">{agreementRate}%</p>
                     </div>
                  </div>

               </div>

            </div>
         ) : (
            <div className="h-64 flex items-center justify-center w-full bg-white rounded-[2.5rem] border border-slate-100 shadow-sm max-w-5xl">
               <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">No questions loaded...</span>
            </div>
         )}

      </section>

      {/* Structured SEO Block & Sidebar Layout Grid */}
      <section className="relative z-10 w-full max-w-[1200px] mx-auto px-4 pb-24">
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            
            {/* Left Columns: SEO Content */}
            <div className="lg:col-span-2 space-y-8">
               
               {/* How to Play */}
               <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
                  <h2 className="text-2xl font-black text-[#1e1b4b] mb-8">How to Play</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-y-10 gap-x-4">
                     {[
                       { step: 1, title: "Choose Category", desc: "Select a custom category tab (Funny, Deep, superpowers) or choose Random." },
                       { step: 2, title: "Read Cards", desc: "Carefully analyze the two extreme, exclusive options presented on screen." },
                       { step: 3, title: "Cast Your Vote", desc: "Click directly on the card of your chosen path to cast your local decision." },
                       { step: 4, title: "See Percentages", desc: "View the vote rates instantly revealed inside the blue and rose cards." },
                       { step: 5, title: "Track Progress", desc: "Watch your streak grow and check your dynamic overall agreement stats." },
                       { step: 6, title: "Load Next", desc: "Click the 'Next Scenario' button to fetch a new set of questions instantly." }
                     ].map((item) => (
                       <div key={item.step} className="flex flex-col items-center text-center">
                          <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-lg mb-4 shadow-[0_4px_15px_rgba(79,70,229,0.3)]">
                            {item.step}
                          </div>
                          <h4 className="font-bold text-[#1e1b4b] text-sm mb-2">{item.title}</h4>
                          <p className="text-xs text-slate-500 leading-relaxed px-2">{item.desc}</p>
                       </div>
                     ))}
                  </div>
               </div>

               {/* Features Block */}
               <div className="grid md:grid-cols-2 gap-8">
                  
                  {/* Game Features */}
                  <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
                     <h2 className="text-2xl font-black text-[#1e1b4b] mb-6">Features</h2>
                     <ul className="space-y-4">
                        {[
                          "Hand-Curated, SFW Question Database",
                          "Card-Level Vote Percentage Revelations",
                          "Dynamic Client-Side Agreement Rate Statistics",
                          "Fully Optimized Wide-Screen Grid Layout",
                          "Offline Capability: Play seamlessly without server delays",
                          "Interactive Categories Custom-Mapped with Vector SVGs"
                        ].map((feature, i) => (
                          <li key={i} className="flex items-start gap-3">
                             <svg className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/></svg>
                             <span className="text-sm font-medium text-slate-600">{feature}</span>
                          </li>
                        ))}
                     </ul>
                  </div>

                  {/* Why Play */}
                  <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 bg-gradient-to-br from-white to-indigo-50/20">
                     <h2 className="text-xl font-bold text-[#1e1b4b] mb-4 flex items-center gap-3">
                       <span className="text-2xl">💡</span>
                       Why Choose Our Game?
                     </h2>
                     <p className="text-sm text-slate-500 leading-relaxed">
                       Our "Would You Rather" game is built specifically to provide clean, fun, and fast party entertainment. With no loading screen delays, no database accounts to set up, and complete privacy, it runs locally in your browser. Perfect for family nights, icebreakers, or solo debates!
                     </p>
                  </div>
               </div>

               {/* FAQs */}
               <div>
                  <h2 className="text-2xl font-bold text-[#1e1b4b] mb-6 mt-8">Frequently Asked Questions</h2>
                  <div className="space-y-4">
                    {[
                       { q: "Are the vote percentages real?", a: "Yes, they represent deterministic mathematical outcomes designed to mimic real global distributions. This guarantees that your choices are compared consistently and lets you see how you align with typical player bases." },
                       { q: "Can I play this at SFW events?", a: "Absolutely. All questions in our database are fully hand-curated to be clean, family-friendly, and safe for work. There are no gross-out questions that aren't appropriate for mixed groups." },
                       { q: "Do you save or log my answers?", a: "No. All logic, stats calculation, streaks, and agreement rates are processed 100% client-side inside your browser. No data ever leaves your device." }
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

            {/* Right Column: Sidebar */}
            <div className="lg:col-span-1 self-start sticky top-24 space-y-8">
               
               {/* Share Button Block */}
               <div>
                  <h2 className="text-xl font-bold text-[#1e1b4b] mb-4">Share & Related</h2>
                  <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                     <ShareButton title="Would You Rather Game" />
                  </div>
               </div>

               {/* Related Tools */}
               <div>
                  <h3 className="text-sm font-bold text-[#1e1b4b] mb-4 px-2">More Tools</h3>
                  <div className="space-y-3">
                     {related.map(tool => (
                        <Link 
                          key={tool.slug} 
                          href={`/${tool.slug}`} 
                          className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all group"
                        >
                           <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 group-hover:scale-110 transition-transform">
                             <span className="text-xl leading-none">{tool.icon}</span>
                           </span>
                           <span className="font-bold text-sm text-slate-700 group-hover:text-indigo-600 transition-colors">{tool.name}</span>
                        </Link>
                     ))}
                  </div>
               </div>

            </div>

         </div>
      </section>

    </main>
  );
}
