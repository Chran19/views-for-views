"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

// --- Astrological Data ---
const ZODIAC_SIGNS = [
  { sign: "Capricorn", emoji: "♑", start: [1, 1], end: [1, 19], element: "Earth" },
  { sign: "Aquarius", emoji: "♒", start: [1, 20], end: [2, 18], element: "Air" },
  { sign: "Pisces", emoji: "♓", start: [2, 19], end: [3, 20], element: "Water" },
  { sign: "Aries", emoji: "♈", start: [3, 21], end: [4, 19], element: "Fire" },
  { sign: "Taurus", emoji: "♉", start: [4, 20], end: [5, 20], element: "Earth" },
  { sign: "Gemini", emoji: "♊", start: [5, 21], end: [6, 20], element: "Air" },
  { sign: "Cancer", emoji: "♋", start: [6, 21], end: [7, 22], element: "Water" },
  { sign: "Leo", emoji: "♌", start: [7, 23], end: [8, 22], element: "Fire" },
  { sign: "Virgo", emoji: "♍", start: [8, 23], end: [9, 22], element: "Earth" },
  { sign: "Libra", emoji: "♎", start: [9, 23], end: [10, 22], element: "Air" },
  { sign: "Scorpio", emoji: "♏", start: [10, 23], end: [11, 21], element: "Water" },
  { sign: "Sagittarius", emoji: "♐", start: [11, 22], end: [12, 21], element: "Fire" },
  { sign: "Capricorn", emoji: "♑", start: [12, 22], end: [12, 31], element: "Earth" },
];

const CHINESE_ZODIAC = [
  { sign: "Rat", emoji: "🐀" }, { sign: "Ox", emoji: "🐂" }, { sign: "Tiger", emoji: "🐅" },
  { sign: "Rabbit", emoji: "🐇" }, { sign: "Dragon", emoji: "🐉" }, { sign: "Snake", emoji: "🐍" },
  { sign: "Horse", emoji: "🐎" }, { sign: "Goat", emoji: "🐐" }, { sign: "Monkey", emoji: "🐒" },
  { sign: "Rooster", emoji: "🐓" }, { sign: "Dog", emoji: "🐕" }, { sign: "Pig", emoji: "🐖" }
];

function getZodiac(month: number, day: number) {
  for (const z of ZODIAC_SIGNS) {
    const afterStart = month > z.start[0] || (month === z.start[0] && day >= z.start[1]);
    const beforeEnd = month < z.end[0] || (month === z.end[0] && day <= z.end[1]);
    if (afterStart && beforeEnd) return z;
  }
  return ZODIAC_SIGNS[0];
}

function getChineseZodiac(year: number) {
  // 1900 was Year of the Rat (index 0)
  const offset = Math.abs(year - 1900) % 12;
  return year >= 1900 ? CHINESE_ZODIAC[offset] : CHINESE_ZODIAC[(12 - offset) % 12];
}

function getDayName(date: Date): string {
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

export default function AgeCalculatorPage() {
  const [birthDate, setBirthDate] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [useToday, setUseToday] = useState(true);
  
  // Real-time ticking state for exact age
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
     let interval: NodeJS.Timeout;
     if (useToday && birthDate) {
        interval = setInterval(() => {
           setCurrentTime(Date.now());
        }, 1000);
     }
     return () => clearInterval(interval);
  }, [useToday, birthDate]);

  useEffect(() => {
     // Set default target to today initially, but keep useToday true
     setTargetDate(new Date().toISOString().split("T")[0]);
  }, []);

  const calculateResults = () => {
    if (!birthDate) return null;

    const birth = new Date(birthDate);
    // If using today, we use the ticking currentTime so seconds update. Else use the fixed target date at midnight.
    const target = useToday ? new Date(currentTime) : new Date(targetDate || new Date().toISOString().split("T")[0]);

    if (birth > target) return null;

    // Calculate years, months, days
    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const msDiff = target.getTime() - birth.getTime();
    const totalDays = Math.floor(msDiff / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    
    const totalHours = Math.floor(msDiff / (1000 * 60 * 60));
    const totalMinutes = Math.floor(msDiff / (1000 * 60));
    const totalSeconds = Math.floor(msDiff / 1000);

    // Next birthday (relative to target date)
    let nextBday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday <= target) {
      nextBday = new Date(target.getFullYear() + 1, birth.getMonth(), birth.getDate());
    }
    const nextBirthdayDays = Math.ceil((nextBday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));

    const zodiac = getZodiac(birth.getMonth() + 1, birth.getDate());
    const chineseZodiac = getChineseZodiac(birth.getFullYear());
    
    // Fun facts averages
    const dogYears = parseFloat(((years * 365 + months * 30 + days) / 365 * 7).toFixed(1));
    const heartbeats = Math.floor(totalMinutes * 80); // ~80 bpm avg
    const breaths = Math.floor(totalMinutes * 16); // ~16 breaths per min avg

    return {
      years, months, days,
      totalDays, totalWeeks, totalMonths,
      totalHours, totalMinutes, totalSeconds,
      dayOfBirth: getDayName(birth),
      nextBirthdayDays,
      zodiac, chineseZodiac,
      dogYears, heartbeats, breaths
    };
  };

  const result = calculateResults();

  return (
    <ToolLayout
      title="Advanced Age Calculator"
      description="Calculate your exact age in years, months, days, hours, and seconds. Find out your next birthday countdown, zodiac sign, and fun life statistics."
      slug="age-calculator"
      howToUse={[
        "Enter your Date of Birth in the first field.",
        "By default, the calculator checks your age as of 'Today' and ticks in real-time.",
        "To check your age on a specific historical or future date, uncheck 'Calculate as of Today' and enter a Target Date.",
        "Review the Chronological Age panel for your exact breakdown.",
        "Check the Time Lived panel to see exactly how many months, weeks, hours, and seconds you've been alive.",
        "Look at the Fun Facts panel to estimate your total heartbeats and breaths.",
      ]}
      features={[
        "Real-Time Chronological Age: Ticks exact seconds alive when calculating against 'Today'",
        "Target Date Mode: Calculate your exact age on any past or future date",
        "Deep Time Breakdown: Displays total months, weeks, days, hours, minutes, and seconds lived",
        "Live Next Birthday Countdown (days remaining)",
        "Astrological Data: Western Zodiac (with Element) and Chinese Zodiac detection",
        "Fun Life Statistics: Estimates total heartbeats and breaths taken since birth",
        "100% Private Client-Side Calculation: Birth dates are never sent to a server",
      ]}
      faqs={[
        {
          question: "How do I calculate my exact age?",
          answer: "Our tool compares your date of birth with the target date. It subtracts the years, then adjusts for exact months and days, accounting for varying month lengths (like February's 28 days) and leap years.",
        },
        {
          question: "Can I find out how old I was on a specific past date?",
          answer: "Yes! Simply uncheck 'Calculate as of Today' and enter any past date in the Target Date field. This is highly useful for checking historical records or exam eligibility.",
        },
        {
          question: "Does the age calculator account for leap years?",
          answer: "Yes! The calculation perfectly accounts for leap years, meaning every extra February 29th you have lived through is accurately counted in your 'Total Days' metric.",
        },
        {
          question: "How are the heartbeats and breaths estimated?",
          answer: "These are fun statistical averages. We estimate an average resting heart rate of 80 beats per minute and an average respiration rate of 16 breaths per minute across your entire lifespan.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start mb-8">
         {/* Configuration Panel */}
         <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
               <h3 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 border-b border-border pb-2">Age Details</h3>
               
               <div className="mb-5">
                 <label htmlFor="birth-date" className="mb-2 block text-sm font-bold text-foreground">Date of Birth</label>
                 <input
                   id="birth-date"
                   type="date"
                   value={birthDate}
                   onChange={(e) => setBirthDate(e.target.value)}
                   max={useToday ? new Date().toISOString().split("T")[0] : undefined}
                   className="w-full rounded-xl border border-input-border bg-input px-4 py-3 font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                 />
               </div>

               <div className="mb-5">
                 <div className="flex items-center justify-between mb-2">
                    <label htmlFor="target-date" className={`text-sm font-bold ${!useToday ? 'text-foreground' : 'text-muted-foreground'}`}>Target Date</label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-primary">
                       <input type="checkbox" checked={useToday} onChange={(e) => setUseToday(e.target.checked)} className="accent-primary w-3 h-3" />
                       Today
                    </label>
                 </div>
                 <input
                   id="target-date"
                   type="date"
                   value={targetDate}
                   onChange={(e) => setTargetDate(e.target.value)}
                   disabled={useToday}
                   className="w-full rounded-xl border border-input-border bg-input px-4 py-3 font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                 />
               </div>

               {!result && (
                  <div className="mt-6 text-center text-sm text-muted-foreground p-4 bg-muted/50 rounded-lg border border-dashed border-border">
                     Please enter a valid Date of Birth.
                  </div>
               )}
            </div>

            {/* Astrology Panel */}
            {result && (
               <div className="rounded-xl border border-border bg-card shadow-sm p-4 animate-in fade-in slide-in-from-left-4">
                  <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-3">Astrology & Zodiac</h3>
                  <div className="grid grid-cols-2 gap-3">
                     <div className="bg-surface border border-border rounded-lg p-3 text-center">
                        <div className="text-3xl mb-1">{result.zodiac.emoji}</div>
                        <div className="text-sm font-bold text-foreground">{result.zodiac.sign}</div>
                        <div className="text-[10px] uppercase text-muted-foreground">{result.zodiac.element} Element</div>
                     </div>
                     <div className="bg-surface border border-border rounded-lg p-3 text-center">
                        <div className="text-3xl mb-1">{result.chineseZodiac.emoji}</div>
                        <div className="text-sm font-bold text-foreground">{result.chineseZodiac.sign}</div>
                        <div className="text-[10px] uppercase text-muted-foreground">Chinese Zodiac</div>
                     </div>
                  </div>
               </div>
            )}
         </div>

         {/* Results Dashboard */}
         {result && (
            <div className="lg:col-span-8 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4">
               
               {/* Main Age Display */}
               <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 to-accent/5 p-8 text-center relative overflow-hidden shadow-sm">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent"></div>
                 <div className="text-xs font-bold text-primary uppercase tracking-wider mb-4">Exact Age</div>
                 
                 <div className="flex flex-wrap justify-center items-end gap-x-6 gap-y-4">
                    <div className="flex flex-col items-center">
                       <span className="text-5xl md:text-6xl font-black text-foreground">{result.years}</span>
                       <span className="text-sm font-bold text-muted-foreground uppercase">Years</span>
                    </div>
                    <div className="flex flex-col items-center">
                       <span className="text-5xl md:text-6xl font-black text-foreground">{result.months}</span>
                       <span className="text-sm font-bold text-muted-foreground uppercase">Months</span>
                    </div>
                    <div className="flex flex-col items-center">
                       <span className="text-5xl md:text-6xl font-black text-foreground">{result.days}</span>
                       <span className="text-sm font-bold text-muted-foreground uppercase">Days</span>
                    </div>
                 </div>

                 {useToday && (
                    <div className="mt-6 pt-6 border-t border-primary/10 flex justify-center items-center gap-6 text-xl font-mono text-foreground opacity-80">
                       <div className="flex flex-col"><span className="font-bold">{result.totalHours % 24}</span><span className="text-[10px] uppercase">Hours</span></div>
                       <div>:</div>
                       <div className="flex flex-col"><span className="font-bold">{result.totalMinutes % 60}</span><span className="text-[10px] uppercase">Mins</span></div>
                       <div>:</div>
                       <div className="flex flex-col"><span className="font-bold text-primary">{result.totalSeconds % 60}</span><span className="text-[10px] uppercase">Secs</span></div>
                    </div>
                 )}
               </div>

               {/* Time Breakdown Grid */}
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 <div className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                   <div className="text-xl font-black text-foreground font-mono">{result.totalMonths.toLocaleString()}</div>
                   <div className="text-[10px] font-bold uppercase text-muted-foreground mt-1">Total Months</div>
                 </div>
                 <div className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                   <div className="text-xl font-black text-foreground font-mono">{result.totalWeeks.toLocaleString()}</div>
                   <div className="text-[10px] font-bold uppercase text-muted-foreground mt-1">Total Weeks</div>
                 </div>
                 <div className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                   <div className="text-xl font-black text-primary font-mono">{result.totalDays.toLocaleString()}</div>
                   <div className="text-[10px] font-bold uppercase text-muted-foreground mt-1">Total Days</div>
                 </div>
                 <div className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                   <div className="text-xl font-black text-foreground font-mono">{result.totalHours.toLocaleString()}</div>
                   <div className="text-[10px] font-bold uppercase text-muted-foreground mt-1">Total Hours</div>
                 </div>
               </div>

               {/* Fun Facts & Milestones */}
               <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                     <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-4">Milestones</h3>
                     <div className="space-y-4">
                        <div className="flex items-center justify-between">
                           <span className="text-sm font-semibold flex items-center gap-2"><span className="text-lg">🎂</span> Next Birthday</span>
                           <span className="text-sm font-black text-primary bg-primary/10 px-2 py-1 rounded">{result.nextBirthdayDays} Days</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-border pt-4">
                           <span className="text-sm font-semibold flex items-center gap-2"><span className="text-lg">📅</span> Born On</span>
                           <span className="text-sm font-bold text-foreground">{result.dayOfBirth}</span>
                        </div>
                     </div>
                  </div>

                  <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                     <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-4">Fun Estimates</h3>
                     <div className="space-y-3">
                        <div className="flex items-center justify-between">
                           <span className="text-xs text-muted-foreground">Dog Years</span>
                           <span className="font-mono text-sm font-bold text-orange-500">{result.dogYears} yrs</span>
                        </div>
                        <div className="flex items-center justify-between">
                           <span className="text-xs text-muted-foreground">Heartbeats (avg)</span>
                           <span className="font-mono text-sm font-bold text-red-500">{result.heartbeats.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between">
                           <span className="text-xs text-muted-foreground">Breaths (avg)</span>
                           <span className="font-mono text-sm font-bold text-blue-500">{result.breaths.toLocaleString()}</span>
                        </div>
                     </div>
                  </div>
               </div>
               
            </div>
         )}
      </div>
    </ToolLayout>
  );
}
