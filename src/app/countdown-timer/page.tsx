"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CountdownTimerPage() {
  const [hours, setHours] = useState<string>("00");
  const [minutes, setMinutes] = useState<string>("05");
  const [seconds, setSeconds] = useState<string>("00");
  
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const endTimeRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio
    audioRef.current = new Audio("https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg");
    audioRef.current.loop = true;
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, endTimeRef.current - now);
        setTimeLeft(remaining);

        if (remaining === 0) {
          setIsRunning(false);
          setIsFinished(true);
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (audioRef.current) audioRef.current.play().catch(console.error);
        }
      }, 50); // Use 50ms for smooth UI update, not 1000ms to avoid drift
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const startTimer = () => {
    if (isFinished) {
      setIsFinished(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }

    if (!isRunning && timeLeft === 0) {
      const h = parseInt(hours) || 0;
      const m = parseInt(minutes) || 0;
      const s = parseInt(seconds) || 0;
      const totalMs = (h * 3600 + m * 60 + s) * 1000;
      
      if (totalMs > 0) {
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
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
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

  // Format timeLeft for display
  const displayHours = Math.floor(timeLeft / 3600000);
  const displayMinutes = Math.floor((timeLeft % 3600000) / 60000);
  const displaySeconds = Math.floor((timeLeft % 60000) / 1000);

  const isSetupMode = !isRunning && timeLeft === 0 && !isFinished;

  return (
    <ToolLayout
      title="Countdown Timer"
      description="Set a countdown timer for your tasks, study sessions, or workouts. Rings an alarm when the time is up."
      slug="countdown-timer"
      howToUse={[
        "Click directly into the Hours, Minutes, or Seconds boxes to type your desired time.",
        "Click the green 'Start Timer' button to begin the countdown.",
        "The timer will count down precisely. You can click 'Pause' at any time if you need a break.",
        "When the timer reaches exactly 00:00:00, a loud alarm will sound.",
        "Click 'Stop Alarm' to silence the ringing, or 'Reset' to clear the timer completely.",
      ]}
      features={[
        "Set any exact duration from 1 second up to 99 hours",
        "Loud, clear alarm sound ensures you never miss a deadline",
        "Precision background tracking calculating off the system clock",
        "Clean, fullscreen-friendly digital display ideal for classrooms or presentations",
        "No installation or login required - runs instantly in your web browser",
      ]}
      faqs={[
        {
          question: "What is an online countdown timer used for?",
          answer:
            "Countdown timers are versatile tools used to track time remaining toward a deadline. Popular uses include Pomodoro study sessions (25 minutes), baking/cooking, timed classroom exams, presentation tracking, or workout intervals.",
        },
        {
          question: "Will the alarm still sound if I switch to another browser tab?",
          answer:
            "Yes! Our timer calculates time based on your computer's internal clock, meaning the countdown is always accurate. However, modern browsers sometimes block audio in background tabs to save power. For critical alarms, we recommend keeping this tab visible or in its own window.",
        },
        {
          question: "How do I set up a Pomodoro timer?",
          answer:
            "The Pomodoro technique involves working for 25 minutes and taking a 5-minute break. Simply set the Minutes box to '25' and click Start. When the alarm rings, set it to '05' for your break.",
        },
        {
          question: "Do I need to download an app to use this?",
          answer:
            "No. This is a fully web-based utility. It requires zero downloads, no installation, and works flawlessly on desktop computers, tablets, and mobile phones right from the browser.",
        },
        {
          question: "Why does my countdown timer pause when my phone locks?",
          answer:
            "Mobile operating systems (like iOS and Android) aggressively freeze web pages when the screen is locked to save battery. The timer will visually 'catch up' perfectly when you unlock the phone, but the alarm sound may be delayed. Keep your screen on for exact alarm timing.",
        },
      ]}
    >
      <div className="flex flex-col items-center gap-10 py-8">
        
        {/* Timer Display / Inputs */}
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <div className="flex flex-col items-center">
            {isSetupMode ? (
              <input
                type="number"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                onBlur={() => handleInputBlur(hours, setHours, 99)}
                className="w-20 sm:w-28 rounded-xl bg-surface border border-border p-2 text-center text-5xl sm:text-7xl font-mono font-bold text-foreground focus:border-primary focus:outline-none"
              />
            ) : (
              <div className="w-20 sm:w-28 rounded-xl bg-surface border border-transparent p-2 text-center text-5xl sm:text-7xl font-mono font-bold text-foreground">
                {displayHours.toString().padStart(2, "0")}
              </div>
            )}
            <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Hours</span>
          </div>

          <span className="text-4xl sm:text-6xl font-light text-muted-foreground pb-6">:</span>

          <div className="flex flex-col items-center">
            {isSetupMode ? (
              <input
                type="number"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                onBlur={() => handleInputBlur(minutes, setMinutes, 59)}
                className="w-20 sm:w-28 rounded-xl bg-surface border border-border p-2 text-center text-5xl sm:text-7xl font-mono font-bold text-foreground focus:border-primary focus:outline-none"
              />
            ) : (
              <div className="w-20 sm:w-28 rounded-xl bg-surface border border-transparent p-2 text-center text-5xl sm:text-7xl font-mono font-bold text-foreground">
                {displayMinutes.toString().padStart(2, "0")}
              </div>
            )}
            <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Minutes</span>
          </div>

          <span className="text-4xl sm:text-6xl font-light text-muted-foreground pb-6">:</span>

          <div className="flex flex-col items-center">
            {isSetupMode ? (
              <input
                type="number"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                onBlur={() => handleInputBlur(seconds, setSeconds, 59)}
                className="w-20 sm:w-28 rounded-xl bg-surface border border-border p-2 text-center text-5xl sm:text-7xl font-mono font-bold text-foreground focus:border-primary focus:outline-none"
              />
            ) : (
              <div className="w-20 sm:w-28 rounded-xl bg-surface border border-transparent p-2 text-center text-5xl sm:text-7xl font-mono font-bold text-foreground">
                {displaySeconds.toString().padStart(2, "0")}
              </div>
            )}
            <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Seconds</span>
          </div>
        </div>

        {/* Finished State Alert */}
        {isFinished && (
          <div className="animate-pulse rounded-xl bg-danger/10 px-6 py-3 text-center text-lg font-bold text-danger border border-danger/20">
            ⏰ Time is up!
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={startTimer}
            className={`min-w-[140px] rounded-full px-8 py-4 text-lg font-bold shadow-sm transition-transform active:scale-95 ${
              isFinished
                ? "bg-danger text-danger-foreground hover:bg-danger/90"
                : isRunning
                ? "bg-warning text-warning-foreground hover:bg-warning/90"
                : "bg-success text-success-foreground hover:bg-success/90"
            }`}
          >
            {isFinished ? "Stop Alarm" : isRunning ? "Pause" : timeLeft > 0 ? "Resume" : "Start Timer"}
          </button>

          {!isSetupMode && (
            <button
              onClick={resetTimer}
              className="min-w-[140px] rounded-full bg-surface border border-border px-8 py-4 text-lg font-bold text-foreground transition-transform hover:bg-muted active:scale-95"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
