"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CountdownTimerPage() {
  const [hours, setHours] = useState<string>("00");
  const [minutes, setMinutes] = useState<string>("05");
  const [seconds, setSeconds] = useState<string>("00");
  
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [initialTimeMs, setInitialTimeMs] = useState<number>(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const endTimeRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const alarmIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Web Audio API for 100% offline alarm sound
  const playAlarmSound = () => {
    if (!audioCtxRef.current) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return; // Browser doesn't support
      audioCtxRef.current = new AudioContext();
    }
    
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }

    // Stop existing if any
    stopAlarmSound();

    gainNodeRef.current = audioCtxRef.current.createGain();
    gainNodeRef.current.connect(audioCtxRef.current.destination);
    gainNodeRef.current.gain.value = 0; // Start silent for pulsing effect

    oscillatorRef.current = audioCtxRef.current.createOscillator();
    oscillatorRef.current.type = "sine";
    oscillatorRef.current.frequency.value = 880; // A5 note
    oscillatorRef.current.connect(gainNodeRef.current);
    oscillatorRef.current.start();

    // Pulse the alarm sound
    let isHigh = false;
    alarmIntervalRef.current = setInterval(() => {
       if (gainNodeRef.current && audioCtxRef.current) {
          gainNodeRef.current.gain.setTargetAtTime(isHigh ? 0 : 0.8, audioCtxRef.current.currentTime, 0.05);
          isHigh = !isHigh;
       }
    }, 250);
  };

  const stopAlarmSound = () => {
    if (alarmIntervalRef.current) {
       clearInterval(alarmIntervalRef.current);
       alarmIntervalRef.current = null;
    }
    if (oscillatorRef.current) {
       try { oscillatorRef.current.stop(); } catch(e) {}
       oscillatorRef.current.disconnect();
       oscillatorRef.current = null;
    }
    if (gainNodeRef.current) {
       gainNodeRef.current.disconnect();
       gainNodeRef.current = null;
    }
  };

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, endTimeRef.current - now);
        setTimeLeft(remaining);

        if (remaining === 0) {
          if (isLooping) {
             // Auto-restart
             endTimeRef.current = Date.now() + initialTimeMs;
             setTimeLeft(initialTimeMs);
             // brief chirp
             playAlarmSound();
             setTimeout(() => stopAlarmSound(), 500);
          } else {
             setIsRunning(false);
             setIsFinished(true);
             if (intervalRef.current) clearInterval(intervalRef.current);
             playAlarmSound();
          }
        }
      }, 50);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, isLooping, initialTimeMs]);

  const startTimer = () => {
    if (isFinished) {
      setIsFinished(false);
      stopAlarmSound();
    }

    if (!isRunning && timeLeft === 0) {
      const h = parseInt(hours) || 0;
      const m = parseInt(minutes) || 0;
      const s = parseInt(seconds) || 0;
      const totalMs = (h * 3600 + m * 60 + s) * 1000;
      
      if (totalMs > 0) {
        setInitialTimeMs(totalMs);
        endTimeRef.current = Date.now() + totalMs;
        setTimeLeft(totalMs);
        setIsRunning(true);
      }
    } else if (!isRunning && timeLeft > 0) {
      // Resuming
      endTimeRef.current = Date.now() + timeLeft;
      setIsRunning(true);
    } else {
      // Pausing
      setIsRunning(false);
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsFinished(false);
    setTimeLeft(0);
    stopAlarmSound();
  };

  const handleInputBlur = (
    val: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    max: number
  ) => {
    let num = parseInt(val) || 0;
    if (num > max) num = max;
    if (num < 0) num = 0;
    setter(num.toString().padStart(2, "0"));
  };

  const applyPreset = (h: number, m: number, s: number) => {
     setHours(h.toString().padStart(2, "0"));
     setMinutes(m.toString().padStart(2, "0"));
     setSeconds(s.toString().padStart(2, "0"));
     
     if (isRunning || isFinished || timeLeft > 0) {
        resetTimer();
     }
  };

  // Formatting
  const displayHours = Math.floor(timeLeft / 3600000);
  const displayMinutes = Math.floor((timeLeft % 3600000) / 60000);
  const displaySeconds = Math.floor((timeLeft % 60000) / 1000);

  const isSetupMode = !isRunning && timeLeft === 0 && !isFinished;

  // Progress calculations
  const progressPercent = initialTimeMs > 0 ? (timeLeft / initialTimeMs) * 100 : 100;
  const strokeDasharray = 283; // 2 * pi * r (where r = 45)
  const strokeDashoffset = strokeDasharray - (strokeDasharray * progressPercent) / 100;

  return (
    <ToolLayout
      title="Advanced Countdown Timer"
      description="Professional online countdown timer with Pomodoro presets, auto-looping, SVG progress ring, and a 100% offline hardware-generated alarm."
      slug="countdown-timer"
      howToUse={[
        "Click directly into the Hours, Minutes, or Seconds boxes to type your desired time.",
        "Alternatively, use the quick 'Presets' below to instantly load times for Pomodoro, Tea, or Workouts.",
        "Click the 'Start Timer' button to begin the countdown.",
        "Enable 'Auto-Loop' if you want the timer to restart immediately after finishing.",
        "When the timer reaches 00:00:00, a synthetic hardware alarm will sound (100% offline capable).",
      ]}
      features={[
        "Synthetic Offline Alarm: Generates a loud beep using Web Audio API (no internet required).",
        "Circular Progress Ring: Visually track the remaining time winding down.",
        "Auto-Looping: Perfect for interval training or continuous Pomodoro tracking.",
        "Quick Presets: 1-click loading for common time intervals (3m, 5m, 10m, 25m).",
        "Precision Background Tracking: Calculates off system time to prevent browser drift.",
      ]}
      faqs={[
        {
          question: "How does the offline alarm work?",
          answer: "Instead of downloading an MP3 file (which can fail offline), this timer uses your browser's Web Audio API to synthetically generate a pure sine wave beep. It is 100% reliable even without an internet connection."
        },
        {
          question: "Will the alarm still sound if I switch tabs?",
          answer: "Yes! Because it calculates based on your system clock, the countdown is always accurate. The synthetic audio will play immediately when the time is up, though some browsers require the tab to be active for audio. Keep the window open for critical alarms."
        },
        {
          question: "What is a Pomodoro timer?",
          answer: "The Pomodoro technique is a time management method that uses a timer to break work into intervals, typically 25 minutes in length, separated by short 5-minute breaks."
        }
      ]}
    >
      <div className="flex flex-col items-center gap-8 py-4 w-full max-w-4xl mx-auto">
        
        {/* Progress Ring & Display Container */}
        <div className="relative flex justify-center items-center my-6">
           {/* SVG Ring Background */}
           {!isSetupMode && (
              <svg className="absolute w-[320px] h-[320px] sm:w-[450px] sm:h-[450px] transform -rotate-90 pointer-events-none" viewBox="0 0 100 100">
                 <circle cx="50" cy="50" r="45" fill="none" className="stroke-muted" strokeWidth="2" />
                 <circle 
                    cx="50" 
                    cy="50" 
                    r="45" 
                    fill="none" 
                    className={`stroke-primary transition-all duration-100 ease-linear ${progressPercent < 10 ? 'stroke-danger' : progressPercent < 25 ? 'stroke-warning' : 'stroke-primary'}`} 
                    strokeWidth="4" 
                    strokeDasharray={strokeDasharray} 
                    strokeDashoffset={strokeDashoffset} 
                    strokeLinecap="round"
                 />
              </svg>
           )}

           {/* Inner Display Container */}
           <div className={`relative z-10 flex flex-col items-center justify-center bg-card shadow-2xl border ${isFinished ? 'border-danger animate-pulse bg-danger/5' : 'border-border'} rounded-full w-[280px] h-[280px] sm:w-[380px] sm:h-[380px]`}>
              
              <div className="flex items-center justify-center gap-1 sm:gap-2 mb-4">
                 {/* Hours */}
                 <div className="flex flex-col items-center">
                   {isSetupMode ? (
                     <input type="number" value={hours} onChange={(e) => setHours(e.target.value)} onBlur={() => handleInputBlur(hours, setHours, 99)} className="w-16 sm:w-20 rounded-xl bg-surface border border-border p-1 sm:p-2 text-center text-4xl sm:text-6xl font-mono font-bold text-foreground focus:border-primary focus:outline-none" />
                   ) : (
                     <div className="w-16 sm:w-20 rounded-xl bg-transparent p-1 sm:p-2 text-center text-4xl sm:text-6xl font-mono font-bold text-foreground">
                       {displayHours.toString().padStart(2, "0")}
                     </div>
                   )}
                   <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Hours</span>
                 </div>

                 <span className="text-3xl sm:text-5xl font-light text-muted-foreground/50 pb-6">:</span>

                 {/* Minutes */}
                 <div className="flex flex-col items-center">
                   {isSetupMode ? (
                     <input type="number" value={minutes} onChange={(e) => setMinutes(e.target.value)} onBlur={() => handleInputBlur(minutes, setMinutes, 59)} className="w-16 sm:w-20 rounded-xl bg-surface border border-border p-1 sm:p-2 text-center text-4xl sm:text-6xl font-mono font-bold text-foreground focus:border-primary focus:outline-none" />
                   ) : (
                     <div className="w-16 sm:w-20 rounded-xl bg-transparent p-1 sm:p-2 text-center text-4xl sm:text-6xl font-mono font-bold text-foreground">
                       {displayMinutes.toString().padStart(2, "0")}
                     </div>
                   )}
                   <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Minutes</span>
                 </div>

                 <span className="text-3xl sm:text-5xl font-light text-muted-foreground/50 pb-6">:</span>

                 {/* Seconds */}
                 <div className="flex flex-col items-center">
                   {isSetupMode ? (
                     <input type="number" value={seconds} onChange={(e) => setSeconds(e.target.value)} onBlur={() => handleInputBlur(seconds, setSeconds, 59)} className="w-16 sm:w-20 rounded-xl bg-surface border border-border p-1 sm:p-2 text-center text-4xl sm:text-6xl font-mono font-bold text-foreground focus:border-primary focus:outline-none" />
                   ) : (
                     <div className="w-16 sm:w-20 rounded-xl bg-transparent p-1 sm:p-2 text-center text-4xl sm:text-6xl font-mono font-bold text-foreground">
                       {displaySeconds.toString().padStart(2, "0")}
                     </div>
                   )}
                   <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Seconds</span>
                 </div>
              </div>

              {/* Loop Toggle & Finished Status */}
              <div className="absolute bottom-10 flex flex-col items-center gap-2">
                 {isFinished && <div className="text-danger font-black uppercase tracking-widest bg-danger/10 px-4 py-1 rounded-full text-sm">Time's Up</div>}
                 
                 <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-muted-foreground hover:text-foreground transition-colors bg-surface px-4 py-1.5 rounded-full border border-border shadow-sm">
                    <input type="checkbox" checked={isLooping} onChange={(e) => setIsLooping(e.target.checked)} className="accent-primary w-3 h-3" />
                    Auto-Loop (Restart)
                 </label>
              </div>

           </div>
        </div>

        {/* Primary Controls */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
          <button
            onClick={startTimer}
            className={`min-w-[160px] rounded-full px-8 py-4 text-xl font-black uppercase tracking-wider shadow-md transition-transform active:scale-95 ${
              isFinished
                ? "bg-danger text-danger-foreground hover:bg-danger/90 hover:shadow-danger/20 ring-4 ring-danger/30"
                : isRunning
                ? "bg-warning text-warning-foreground hover:bg-warning/90 hover:shadow-warning/20"
                : "bg-primary text-primary-foreground hover:bg-primary-hover hover:shadow-primary/20"
            }`}
          >
            {isFinished ? "Stop Alarm" : isRunning ? "Pause" : timeLeft > 0 ? "Resume" : "Start"}
          </button>

          {!isSetupMode && (
            <button
              onClick={resetTimer}
              className="min-w-[140px] rounded-full bg-surface border-2 border-border px-8 py-4 text-xl font-bold uppercase text-foreground transition-transform hover:bg-muted active:scale-95 shadow-sm"
            >
              Reset
            </button>
          )}
        </div>

        {/* Quick Presets (Only show in setup mode) */}
        {isSetupMode && (
           <div className="w-full max-w-2xl mt-8 animate-in fade-in slide-in-from-bottom-4">
             <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 text-center">Quick Presets</h3>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
               <button onClick={() => applyPreset(0, 3, 0)} className="rounded-xl border border-border bg-surface p-4 text-center hover:border-primary hover:bg-primary/5 transition-all shadow-sm">
                  <div className="text-2xl mb-1">☕</div>
                  <div className="font-bold text-foreground">Tea</div>
                  <div className="text-xs text-muted-foreground font-mono mt-1">03:00</div>
               </button>
               <button onClick={() => applyPreset(0, 5, 0)} className="rounded-xl border border-border bg-surface p-4 text-center hover:border-primary hover:bg-primary/5 transition-all shadow-sm">
                  <div className="text-2xl mb-1">🧘</div>
                  <div className="font-bold text-foreground">Short Break</div>
                  <div className="text-xs text-muted-foreground font-mono mt-1">05:00</div>
               </button>
               <button onClick={() => applyPreset(0, 10, 0)} className="rounded-xl border border-border bg-surface p-4 text-center hover:border-primary hover:bg-primary/5 transition-all shadow-sm">
                  <div className="text-2xl mb-1">🥚</div>
                  <div className="font-bold text-foreground">Boil Egg</div>
                  <div className="text-xs text-muted-foreground font-mono mt-1">10:00</div>
               </button>
               <button onClick={() => applyPreset(0, 25, 0)} className="rounded-xl border border-border bg-surface p-4 text-center hover:border-primary hover:bg-primary/5 transition-all shadow-sm">
                  <div className="text-2xl mb-1">🍅</div>
                  <div className="font-bold text-foreground">Pomodoro</div>
                  <div className="text-xs text-muted-foreground font-mono mt-1">25:00</div>
               </button>
             </div>
           </div>
        )}

      </div>
    </ToolLayout>
  );
}
