"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";

interface LapData {
  id: number;
  lapTime: number;
  overallTime: number;
  isFastest?: boolean;
  isSlowest?: boolean;
}

export default function StopwatchPage() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<LapData[]>([]);
  const [sessionName, setSessionName] = useState("");
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastLapTimeRef = useRef<number>(0);

  // Exact measurement logic using Date.now()
  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - time;
      intervalRef.current = setInterval(() => {
        setTime(Date.now() - startTimeRef.current);
      }, 10);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, time]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in the session name input
      if (document.activeElement?.tagName === "INPUT") return;

      if (e.code === "Space") {
        e.preventDefault(); // Prevent scrolling
        toggleTimer();
      } else if (e.code === "Enter") {
        e.preventDefault();
        handleLap();
      } else if (e.code === "Backspace" || e.code === "Escape") {
        e.preventDefault();
        handleReset();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRunning, time]);

  const toggleTimer = () => setIsRunning(prev => !prev);

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
    lastLapTimeRef.current = 0;
  };

  const handleLap = () => {
    if (!isRunning && time === 0) return; // Prevent lap on pristine state
    
    // If running, lapTime is time since last lap. If paused, it's just the exact time frozen.
    const currentOverall = time;
    const lapTime = currentOverall - lastLapTimeRef.current;
    
    // Don't record 0ms laps
    if (lapTime <= 0) return;

    lastLapTimeRef.current = currentOverall;
    
    setLaps((prev) => {
      const newLaps = [
        { id: prev.length + 1, lapTime, overallTime: currentOverall },
        ...prev,
      ];
      
      // Calculate fastest/slowest (only if > 1 lap)
      if (newLaps.length > 1) {
         let fastestIdx = 0;
         let slowestIdx = 0;
         for(let i = 1; i < newLaps.length; i++) {
            if (newLaps[i].lapTime < newLaps[fastestIdx].lapTime) fastestIdx = i;
            if (newLaps[i].lapTime > newLaps[slowestIdx].lapTime) slowestIdx = i;
         }
         // Reset all flags then set
         return newLaps.map((l, idx) => ({
            ...l,
            isFastest: idx === fastestIdx,
            isSlowest: idx === slowestIdx
         }));
      }
      return newLaps;
    });
  };

  const formatTimeParts = (ms: number) => {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return {
       hours: hours > 0 ? hours.toString().padStart(2, "0") : null,
       minutes: minutes.toString().padStart(2, "0"),
       seconds: seconds.toString().padStart(2, "0"),
       milliseconds: milliseconds.toString().padStart(2, "0")
    };
  };

  const formatTimeStr = (ms: number) => {
     const parts = formatTimeParts(ms);
     if (parts.hours) return `${parts.hours}:${parts.minutes}:${parts.seconds}.${parts.milliseconds}`;
     return `${parts.minutes}:${parts.seconds}.${parts.milliseconds}`;
  };

  const exportCsv = () => {
     if (laps.length === 0) return;
     let csvContent = "data:text/csv;charset=utf-8,";
     csvContent += "Lap,Lap Time,Overall Time,Notes\n";
     
     // Reverse back to chronological order for export
     const chronological = [...laps].reverse();
     chronological.forEach(l => {
        let note = "";
        if (l.isFastest) note = "Fastest";
        if (l.isSlowest) note = "Slowest";
        csvContent += `${l.id},${formatTimeStr(l.lapTime)},${formatTimeStr(l.overallTime)},${note}\n`;
     });

     const encodedUri = encodeURI(csvContent);
     const link = document.createElement("a");
     link.setAttribute("href", encodedUri);
     const filename = sessionName ? `stopwatch-${sessionName.replace(/\s+/g, '-').toLowerCase()}.csv` : "stopwatch-export.csv";
     link.setAttribute("download", filename);
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
  };

  const currentParts = formatTimeParts(time);

  return (
    <ToolLayout
      title="Advanced Online Stopwatch"
      description="Professional-grade millisecond stopwatch with split lap tracking, keyboard shortcuts, fastest/slowest lap analysis, and CSV export capabilities."
      slug="stopwatch"
      howToUse={[
        "Click Start (or press Spacebar) to begin tracking time instantly.",
        "While running, click Lap (or press Enter) to record a split time without stopping the main clock.",
        "Analyze your laps: The fastest lap will be highlighted in green, and the slowest in red.",
        "Click Stop (or press Spacebar) to pause the timer.",
        "To keep a record of your session, enter a Session Name and click Export to CSV.",
        "Click Reset (or press Backspace/Escape) to clear all data and start over."
      ]}
      features={[
        "Millisecond Precision: Uses standard high-res system time to prevent browser drift.",
        "Keyboard Shortcuts: Space (Start/Stop), Enter (Lap), Backspace/Esc (Reset).",
        "Advanced Lap Analysis: Automatically highlights your Fastest and Slowest laps.",
        "CSV Export: Download your entire lap history into a spreadsheet.",
        "Custom Session Naming: Name your timings for better organization.",
        "Runs perfectly in the background—even if you switch browser tabs.",
        "100% Private: All timing and data stays directly in your browser."
      ]}
      faqs={[
        {
          question: "How accurate is this stopwatch?",
          answer: "Extremely accurate. It calculates the exact mathematical difference between your system's timestamp when you hit start and the current moment. This prevents the 'time drift' common in older loop-based timers."
        },
        {
          question: "Will the stopwatch keep running if I switch tabs?",
          answer: "Yes. Because it relies on absolute system time, it remains perfectly accurate even if your browser suspends the tab to save memory."
        },
        {
          question: "How does the Lap Analysis work?",
          answer: "Once you record 2 or more laps, the tool will automatically find your shortest lap time (highlighting it Green) and your longest lap time (highlighting it Red)."
        },
        {
          question: "What format does the CSV export in?",
          answer: "It exports a standard CSV with columns for: Lap Number, Lap Time, Overall Time, and Notes (indicating if it was the fastest or slowest lap)."
        }
      ]}
    >
      <div className="flex flex-col items-center gap-8 py-4 w-full max-w-4xl mx-auto">
        
        {/* Session Name */}
        <div className="w-full max-w-sm">
           <input 
              type="text" 
              placeholder="Session Name (e.g., Morning Sprint)" 
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
              className="w-full rounded-full border-none bg-surface px-6 py-3 text-center text-sm font-bold text-foreground focus:ring-2 focus:ring-primary/20 focus:outline-none placeholder:text-muted-foreground/50 shadow-sm transition-shadow"
           />
        </div>

        {/* Main Display Container */}
        <div className="relative w-full rounded-[3rem] border border-border bg-card shadow-lg p-8 sm:p-16 flex flex-col items-center overflow-hidden">
           {/* Decorational glow */}
           <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1/2 bg-primary/20 blur-[100px] rounded-full transition-opacity duration-1000 ${isRunning ? 'opacity-100' : 'opacity-0'}`}></div>

           <div className="relative font-mono font-black tracking-tighter text-foreground flex items-baseline justify-center gap-1 sm:gap-2 text-[4rem] sm:text-[7rem] md:text-[9rem] leading-none select-none">
              {currentParts.hours && (
                 <>
                    <span>{currentParts.hours}</span>
                    <span className="text-muted-foreground/30 animate-pulse">:</span>
                 </>
              )}
              <span>{currentParts.minutes}</span>
              <span className="text-muted-foreground/30 animate-pulse" style={{ animationPlayState: isRunning ? 'running' : 'paused' }}>:</span>
              <span>{currentParts.seconds}</span>
              <span className="text-primary text-[2rem] sm:text-[3.5rem] md:text-[4.5rem] ml-2 font-bold tracking-normal opacity-80">
                 .{currentParts.milliseconds}
              </span>
           </div>
        </div>

        {/* Keyboard Hints */}
        <div className="flex flex-wrap justify-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
           <span className="flex items-center gap-1"><kbd className="bg-surface border border-border rounded px-1.5 py-0.5">Space</kbd> Start/Stop</span>
           <span className="flex items-center gap-1"><kbd className="bg-surface border border-border rounded px-1.5 py-0.5">Enter</kbd> Lap</span>
           <span className="flex items-center gap-1"><kbd className="bg-surface border border-border rounded px-1.5 py-0.5">Esc</kbd> Reset</span>
        </div>

        {/* Primary Controls */}
        <div className="flex flex-wrap items-center justify-center gap-4 w-full mt-4">
          <button
            onClick={toggleTimer}
            className={`min-w-[140px] rounded-full px-8 py-4 text-xl font-black tracking-wider uppercase shadow-md transition-all active:scale-95 ${
              isRunning
                ? "bg-danger text-danger-foreground hover:bg-danger/90 hover:shadow-danger/20"
                : "bg-primary text-primary-foreground hover:bg-primary-hover hover:shadow-primary/20"
            }`}
          >
            {isRunning ? "Stop" : time > 0 ? "Resume" : "Start"}
          </button>

          <button
            onClick={handleLap}
            disabled={!isRunning && time === 0}
            className="min-w-[140px] rounded-full bg-surface border-2 border-border px-8 py-4 text-xl font-bold uppercase text-foreground shadow-sm transition-transform hover:bg-muted active:scale-95 disabled:opacity-50 disabled:active:scale-100 disabled:cursor-not-allowed"
          >
            Lap
          </button>

          <button
            onClick={handleReset}
            disabled={time === 0}
            className="min-w-[140px] rounded-full bg-muted border-2 border-transparent px-8 py-4 text-xl font-bold uppercase text-muted-foreground transition-all hover:border-border hover:text-foreground active:scale-95 disabled:opacity-50 disabled:active:scale-100 disabled:cursor-not-allowed"
          >
            Reset
          </button>
        </div>

        {/* Laps List & Export */}
        {laps.length > 0 && (
          <div className="w-full max-w-2xl mt-8 animate-in fade-in slide-in-from-bottom-4">
            
            <div className="flex items-center justify-between mb-4 px-2">
               <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Lap History <span className="bg-muted px-2 py-0.5 rounded-full text-xs ml-2">{laps.length}</span></h3>
               <button onClick={exportCsv} className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  Export CSV
               </button>
            </div>

            <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
               <div className="grid grid-cols-3 bg-surface p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-border">
                 <div className="text-left">Lap No.</div>
                 <div className="text-center">Lap Time</div>
                 <div className="text-right">Overall Time</div>
               </div>
               <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-2 space-y-1">
                 {laps.map((lap) => {
                   let lapClasses = "text-foreground";
                   let badge = null;
                   
                   if (lap.isFastest) {
                      lapClasses = "text-success font-black";
                      badge = <span className="text-[10px] uppercase bg-success/10 text-success px-2 py-0.5 rounded ml-2">Fastest</span>;
                   } else if (lap.isSlowest) {
                      lapClasses = "text-danger font-black";
                      badge = <span className="text-[10px] uppercase bg-danger/10 text-danger px-2 py-0.5 rounded ml-2">Slowest</span>;
                   }

                   return (
                     <div key={lap.id} className="grid grid-cols-3 items-center rounded-xl p-3 font-mono text-sm sm:text-base hover:bg-muted/50 transition-colors">
                       <div className="text-muted-foreground font-medium flex items-center">
                          #{lap.id.toString().padStart(2, '0')}
                       </div>
                       <div className={`text-center flex items-center justify-center ${lapClasses}`}>
                          {formatTimeStr(lap.lapTime)} {badge}
                       </div>
                       <div className="text-right text-foreground font-medium">
                          {formatTimeStr(lap.overallTime)}
                       </div>
                     </div>
                   );
                 })}
               </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
