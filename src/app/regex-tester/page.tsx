"use client";

import { useState, useMemo, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function RegexTesterPage() {
  const [pattern, setPattern] = useState<string>("([A-Z])\\w+");
  
  // Manage flags as boolean states for better UI
  const [flagG, setFlagG] = useState(true);
  const [flagI, setFlagI] = useState(false);
  const [flagM, setFlagM] = useState(false);
  const [flagS, setFlagS] = useState(false);
  
  const [testString, setTestString] = useState<string>("Welcome to ToolPilot! This is a simple Regex Tester. You can match Words and Numbers like 12345 easily.");
  
  const highlightRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleScroll = () => {
    if (highlightRef.current && textareaRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const { error, matchElements, matchCount, captures } = useMemo(() => {
    if (!pattern) {
      return { error: null, matchElements: [testString], matchCount: 0, captures: [] };
    }

    try {
      let flags = "";
      if (flagG) flags += "g";
      if (flagI) flags += "i";
      if (flagM) flags += "m";
      if (flagS) flags += "s";

      const regexFlags = flags.includes('g') ? flags : flags + 'g';
      const regex = new RegExp(pattern, regexFlags);
      
      const elements: React.ReactNode[] = [];
      const extractedCaptures: { match: string; groups: string[] }[] = [];
      
      let lastIndex = 0;
      let count = 0;
      let match;

      if (regex.test("")) {
        return { error: "Regex matches empty string. This will cause an infinite loop.", matchElements: [testString], matchCount: 0, captures: [] };
      }

      while ((match = regex.exec(testString)) !== null) {
        count++;
        if (match.index > lastIndex) {
          elements.push(<span key={`text-${lastIndex}`}>{testString.substring(lastIndex, match.index)}</span>);
        }
        
        // Alternating colors for adjacent matches (though usually not adjacent, it helps if they are close)
        elements.push(
          <mark key={`match-${match.index}`} className="bg-primary/30 text-primary font-bold rounded-sm border-b-[2px] border-primary pb-[1px] bg-transparent transition-all">
            {match[0]}
          </mark>
        );

        if (match.length > 1) {
          extractedCaptures.push({
            match: match[0],
            groups: match.slice(1)
          });
        }

        lastIndex = regex.lastIndex;
        if (!flagG) break;
      }

      if (lastIndex < testString.length) {
        elements.push(<span key={`text-${lastIndex}`}>{testString.substring(lastIndex)}</span>);
      }

      return { error: null, matchElements: elements, matchCount: count, captures: extractedCaptures };
    } catch (e: any) {
      return { error: e.message || "Invalid Regular Expression", matchElements: [testString], matchCount: 0, captures: [] };
    }
  }, [pattern, flagG, flagI, flagM, flagS, testString]);

  const insertSnippet = (snippet: string) => {
     setPattern(pattern + snippet);
  };

  return (
    <ToolLayout
      title="Advanced Regex Tester"
      description="Test, debug, and learn Regular Expressions (RegEx) in real-time. Features instant highlighting, capture group extraction, and interactive flag toggles."
      slug="regex-tester"
      howToUse={[
        "Step 1: Enter your Regular Expression pattern in the top input box.",
        "Step 2: Toggle the Regex flags (like 'g' for global or 'i' for case-insensitive).",
        "Step 3: Type or paste the text you want to test against in the 'Test String' area.",
        "Step 4: Watch as matches are instantly highlighted in real-time over your text.",
        "Step 5: Scroll down to view the isolated Capture Groups ($1, $2) extracted from your matches."
      ]}
      features={[
        "100% Client-Side Engine: Extremely fast, private, and secure text matching that never leaves your device.",
        "Synchronized Real-Time Highlighting: See your matches perfectly outlined directly over the text editor.",
        "Interactive Flag Toggles: Easily switch Global, Case-Insensitive, Multi-Line, and Dot-All flags.",
        "Capture Group Extraction: Automatically breaks down complex matches into an easy-to-read table.",
        "Infinite Loop Protection: Instantly detects poorly written patterns that crash normal browsers."
      ]}
      faqs={[
        {
          question: "Which Regex engine does this use?",
          answer: "This tool uses your browser's native JavaScript RegExp engine (ECMAScript flavor). It perfectly mimics how your JavaScript code will behave when matching strings in production."
        },
        {
          question: "What do the different flags mean?",
          answer: "Flags change how the regex searches. 'g' (global) finds all matches instead of stopping after the first. 'i' (ignore case) makes it case-insensitive. 'm' (multiline) makes ^ and $ match the start and end of lines."
        },
        {
          question: "Are my test strings sent to a server?",
          answer: "No. Everything you type is evaluated instantly within your own computer's memory. This makes it perfectly safe to test regex against sensitive or proprietary data logs."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        <div className="w-full bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-lg flex flex-col gap-6">
           
           {/* Header / Engine info */}
           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-4">
              <h3 className="font-black text-xl text-foreground flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
                 RegExp Engine
              </h3>
              <div className="flex items-center gap-2">
                 <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground bg-surface px-2 py-1 rounded">ECMAScript Flavor</span>
              </div>
           </div>

           {/* Pattern Input & Flags */}
           <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 flex flex-col gap-2">
                 <label className="text-[10px] font-bold uppercase tracking-widest text-foreground ml-1">Pattern</label>
                 <div className="flex items-center bg-input border-2 border-input-border rounded-2xl px-4 py-2 shadow-inner focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all">
                    <span className="text-primary font-mono text-xl font-black select-none mr-3">/</span>
                    <input 
                      type="text" 
                      value={pattern}
                      onChange={(e) => setPattern(e.target.value)}
                      placeholder="Enter pattern e.g. ^[a-z]+$"
                      className="w-full bg-transparent font-mono text-lg text-foreground focus:outline-none py-2"
                    />
                    <span className="text-primary font-mono text-xl font-black select-none ml-3">/</span>
                 </div>
              </div>
              
              <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-bold uppercase tracking-widest text-foreground ml-1">Flags</label>
                 <div className="flex gap-2">
                    <button onClick={() => setFlagG(!flagG)} className={`w-12 h-14 rounded-2xl font-mono font-black text-lg transition-all border-2 ${flagG ? "bg-primary text-primary-foreground border-primary shadow-lg scale-105" : "bg-input text-muted-foreground border-border hover:border-primary/50"}`} title="Global">g</button>
                    <button onClick={() => setFlagI(!flagI)} className={`w-12 h-14 rounded-2xl font-mono font-black text-lg transition-all border-2 ${flagI ? "bg-primary text-primary-foreground border-primary shadow-lg scale-105" : "bg-input text-muted-foreground border-border hover:border-primary/50"}`} title="Case Insensitive">i</button>
                    <button onClick={() => setFlagM(!flagM)} className={`w-12 h-14 rounded-2xl font-mono font-black text-lg transition-all border-2 ${flagM ? "bg-primary text-primary-foreground border-primary shadow-lg scale-105" : "bg-input text-muted-foreground border-border hover:border-primary/50"}`} title="Multiline">m</button>
                    <button onClick={() => setFlagS(!flagS)} className={`w-12 h-14 rounded-2xl font-mono font-black text-lg transition-all border-2 ${flagS ? "bg-primary text-primary-foreground border-primary shadow-lg scale-105" : "bg-input text-muted-foreground border-border hover:border-primary/50"}`} title="Dot All">s</button>
                 </div>
              </div>
           </div>

           {/* Quick Snippets */}
           <div className="flex flex-wrap gap-2 pt-2">
              <button onClick={() => insertSnippet("\\w+")} className="text-[10px] font-bold bg-surface border border-border px-2 py-1 rounded text-muted-foreground hover:text-foreground transition-colors">Word \w+</button>
              <button onClick={() => insertSnippet("\\d+")} className="text-[10px] font-bold bg-surface border border-border px-2 py-1 rounded text-muted-foreground hover:text-foreground transition-colors">Digit \d+</button>
              <button onClick={() => insertSnippet("\\s+")} className="text-[10px] font-bold bg-surface border border-border px-2 py-1 rounded text-muted-foreground hover:text-foreground transition-colors">Whitespace \s+</button>
              <button onClick={() => insertSnippet("^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\\.[a-zA-Z0-9-.]+$")} className="text-[10px] font-bold bg-surface border border-border px-2 py-1 rounded text-muted-foreground hover:text-foreground transition-colors">Email</button>
              <button onClick={() => insertSnippet("https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_\\+.~#?&//=]*)")} className="text-[10px] font-bold bg-surface border border-border px-2 py-1 rounded text-muted-foreground hover:text-foreground transition-colors">URL</button>
           </div>
        </div>

        {/* Error Bar */}
        {error && (
          <div className="w-full p-4 rounded-2xl bg-danger/10 border-2 border-danger/20 text-danger text-sm font-black flex items-center gap-3 animate-in slide-in-from-top-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
            Error: {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 w-full">
           
           {/* Test String Area */}
           <div className="flex flex-col gap-3 lg:w-2/3">
             <div className="flex justify-between items-end px-2">
                <label className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                   Test String
                </label>
                {!error && (
                  <span className="text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary px-3 py-1 rounded-md border border-primary/20">
                    {matchCount} {matchCount === 1 ? 'Match' : 'Matches'}
                  </span>
                )}
             </div>
             
             <div className="relative rounded-3xl border border-border bg-input shadow-inner overflow-hidden min-h-[300px]">
               {/* Highlight Layer */}
               <div 
                 ref={highlightRef}
                 className="absolute inset-0 p-6 font-mono text-base sm:text-lg leading-relaxed text-transparent break-words whitespace-pre-wrap pointer-events-none z-10 overflow-auto"
                 aria-hidden="true"
               >
                 {!error ? matchElements : testString}
               </div>
               
               {/* Input Layer */}
               <textarea
                 ref={textareaRef}
                 value={testString}
                 onScroll={handleScroll}
                 onChange={(e) => setTestString(e.target.value)}
                 placeholder="Type your test string here..."
                 className="absolute inset-0 w-full h-full p-6 font-mono text-base sm:text-lg leading-relaxed text-foreground bg-transparent focus:outline-none focus:ring-4 focus:ring-primary/20 resize-none z-20"
                 spellCheck="false"
               />
             </div>
           </div>

           {/* Capture Groups Sidebar */}
           <div className="flex flex-col gap-3 lg:w-1/3">
             <div className="flex justify-between items-end px-2">
                <label className="text-sm font-black text-[#a855f7] uppercase tracking-widest flex items-center gap-2">
                   Capture Groups
                </label>
                <span className="text-[10px] font-bold uppercase tracking-widest bg-[#a855f7]/10 text-[#a855f7] px-3 py-1 rounded-md border border-[#a855f7]/20">
                   {captures.length} Total
                </span>
             </div>

             <div className="flex flex-col bg-card rounded-3xl border border-border shadow-sm min-h-[300px] max-h-[500px] overflow-auto">
               {!error && captures.length > 0 ? (
                 <div className="flex flex-col p-4 gap-4">
                   {captures.map((cap, i) => (
                     <div key={i} className="flex flex-col gap-2 p-4 bg-surface rounded-2xl border border-border animate-in slide-in-from-bottom-4 duration-300">
                       <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-bold uppercase text-muted-foreground">Match {i+1}</span>
                          <div className="flex-1 h-[1px] bg-border"></div>
                       </div>
                       <div className="font-mono font-bold text-primary break-all bg-primary/10 px-3 py-2 rounded-lg border border-primary/20 text-sm">
                         {cap.match}
                       </div>
                       
                       <div className="flex flex-col gap-1 mt-2">
                         {cap.groups.map((g, gi) => (
                           <div key={gi} className="flex gap-3 text-sm">
                             <span className="text-muted-foreground font-bold select-none text-[10px] uppercase tracking-widest bg-input px-2 py-1 rounded border border-border mt-0.5 self-start">
                               ${gi + 1}
                             </span>
                             <span className="text-foreground font-mono font-bold break-all">{g || <span className="opacity-30 italic">undefined</span>}</span>
                           </div>
                         ))}
                       </div>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center h-full p-8 opacity-50 text-center gap-3 mt-10">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#a855f7]"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h2"/><path d="M8 17h2"/><path d="M14 13h2"/><path d="M14 17h2"/></svg>
                    <span className="font-bold text-foreground">No Groups Extracted</span>
                    <span className="text-xs text-muted-foreground">Wrap parts of your pattern in parentheses ( ) to capture them.</span>
                 </div>
               )}
             </div>
           </div>

        </div>

      </div>
    </ToolLayout>
  );
}
