"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function StopwatchPage() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<{ id: number; lapTime: number; overallTime: number }[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastLapTimeRef = useRef<number>(0);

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
  }, [isRunning]);

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}.${milliseconds.toString().padStart(2, "0")}`;
  };

  const toggleTimer = () => setIsRunning(!isRunning);

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
    lastLapTimeRef.current = 0;
  };

  const handleLap = () => {
    if (!isRunning) return;
    const lapTime = time - lastLapTimeRef.current;
    lastLapTimeRef.current = time;
    setLaps((prev) => [
      { id: prev.length + 1, lapTime, overallTime: time },
      ...prev,
    ]);
  };

  return (
    <ToolLayout
      title="Online Stopwatch"
      description="A free, easy-to-use online stopwatch with split lap times. Perfect for sports, studying, workouts, and cooking."
      slug="stopwatch"
      howToUse={[
        "Click 'Start' to begin the stopwatch timer.",
        "Click 'Lap' to record your current split time without stopping the clock.",
        "Click 'Stop' to pause the timer.",
        "Click 'Reset' to clear all times and start over.",
      ]}
      features={[
        "Accurate to the millisecond",
        "Record infinite lap and split times",
        "Clean, distraction-free digital display",
        "Keeps running in the background while the tab is open",
        "100% free and works entirely in your browser",
      ]}
      faqs={[
        {
          question: "Is this stopwatch accurate?",
          answer:
            "Yes. Unlike standard JavaScript timers which can drift, this stopwatch calculates time by comparing the exact current system time against your start time, ensuring perfect precision down to the millisecond.",
        },
        {
          question: "Will it run if I change tabs?",
          answer:
            "Yes! Because it calculates based on system time, the stopwatch will show the perfectly accurate time when you return to the tab, even if your browser paused the background tab.",
        },
      ]}
    >
      <div className="flex flex-col items-center gap-8 py-8">
        {/* Main Display */}
        <div className="font-mono text-6xl font-bold tracking-tighter text-foreground sm:text-8xl">
          {formatTime(time)}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={toggleTimer}
            className={`min-w-[120px] rounded-full px-8 py-4 text-lg font-bold shadow-sm transition-transform active:scale-95 ${
              isRunning
                ? "bg-danger text-danger-foreground hover:bg-danger/90"
                : "bg-success text-success-foreground hover:bg-success/90"
            }`}
          >
            {isRunning ? "Stop" : time > 0 ? "Resume" : "Start"}
          </button>

          <button
            onClick={handleLap}
            disabled={!isRunning}
            className="min-w-[120px] rounded-full bg-surface border border-border px-8 py-4 text-lg font-bold text-foreground transition-transform hover:bg-muted active:scale-95 disabled:opacity-50 disabled:active:scale-100"
          >
            Lap
          </button>

          <button
            onClick={handleReset}
            disabled={time === 0}
            className="min-w-[120px] rounded-full bg-muted border border-border px-8 py-4 text-lg font-bold text-muted-foreground transition-transform hover:bg-border hover:text-foreground active:scale-95 disabled:opacity-50 disabled:active:scale-100"
          >
            Reset
          </button>
        </div>

        {/* Laps List */}
        {laps.length > 0 && (
          <div className="w-full max-w-md mt-8 rounded-2xl border border-border bg-surface p-4">
            <div className="mb-2 flex justify-between px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <span>Lap</span>
              <span>Lap Time</span>
              <span>Overall Time</span>
            </div>
            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {laps.map((lap) => (
                <div
                  key={lap.id}
                  className="flex justify-between rounded-xl border border-border bg-card p-3 font-mono text-sm sm:text-base"
                >
                  <span className="text-muted-foreground font-medium w-12">{lap.id}</span>
                  <span className="text-foreground">{formatTime(lap.lapTime)}</span>
                  <span className="text-primary font-medium">{formatTime(lap.overallTime)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
