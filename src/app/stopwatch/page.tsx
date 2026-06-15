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
        "Click the green 'Start' button to begin tracking time instantly.",
        "While the stopwatch is running, click 'Lap' to record a split time without stopping the main clock.",
        "Your recorded laps and overall times will appear in a neat list below the stopwatch.",
        "Click the red 'Stop' button to pause the timer.",
        "Once paused, you can click 'Resume' to keep going, or 'Reset' to clear all data and start over.",
      ]}
      features={[
        "Perfect millisecond precision calculated against your device's core system clock",
        "Infinite lap and split time recording with a scrollable history",
        "Runs flawlessly in the background—even if you switch browser tabs",
        "Clean, distraction-free digital display ideal for presentations and studying",
        "100% free web-based utility with no downloads or installation required",
        "Completely offline capable after the page has loaded",
      ]}
      faqs={[
        {
          question: "What is the difference between a stopwatch and a countdown timer?",
          answer:
            "A stopwatch counts *up* from zero to track how long an event takes (like a running race or a task). A countdown timer counts *down* from a specific set time to zero (like an oven timer or a pomodoro study session).",
        },
        {
          question: "Are online stopwatches accurate?",
          answer:
            "Yes! Older stopwatches used basic JavaScript loops that would 'drift' and lose time. Our modern stopwatch calculates the exact difference between the starting system time and the current system time, guaranteeing perfect millisecond accuracy.",
        },
        {
          question: "What is a 'Lap' or 'Split' time?",
          answer:
            "A lap time records how long a specific segment of an event took (like running one lap around a track). A split time shows the total elapsed time from the very beginning up to that specific point. Our tool records both simultaneously.",
        },
        {
          question: "Will the stopwatch keep running if I switch tabs?",
          answer:
            "Yes. Because it calculates elapsed time based on your computer's internal clock rather than browser animations, it will remain perfectly accurate even if your browser suspends the tab to save memory.",
        },
        {
          question: "What are the best uses for this tool?",
          answer:
            "It is perfect for timing workouts, tracking freelance work hours, measuring presentation lengths, managing classroom activities, or timing study sessions.",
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
