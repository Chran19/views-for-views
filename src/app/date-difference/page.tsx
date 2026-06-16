"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

type CalcMode = "difference" | "add_subtract";

export default function DateDifferencePage() {
  const [mode, setMode] = useState<CalcMode>("difference");

  // Mode: Difference
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [includeEndDate, setIncludeEndDate] = useState(false);

  // Mode: Add/Subtract
  const [baseDate, setBaseDate] = useState(today);
  const [action, setAction] = useState<"add" | "subtract">("add");
  const [addYears, setAddYears] = useState<number | "">("");
  const [addMonths, setAddMonths] = useState<number | "">("");
  const [addWeeks, setAddWeeks] = useState<number | "">("");
  const [addDays, setAddDays] = useState<number | "">("");

  // Quick Presets
  const applyPreset = (preset: "end_of_year" | "next_week" | "next_month") => {
    setMode("difference");
    setStartDate(today);
    const d = new Date();
    if (preset === "end_of_year") {
       setEndDate(`${d.getFullYear()}-12-31`);
    } else if (preset === "next_week") {
       d.setDate(d.getDate() + 7);
       setEndDate(d.toISOString().split("T")[0]);
    } else if (preset === "next_month") {
       d.setMonth(d.getMonth() + 1);
       setEndDate(d.toISOString().split("T")[0]);
    }
  };

  const diffResult = useMemo(() => {
    if (mode !== "difference" || !startDate || !endDate) return null;

    let start = new Date(startDate);
    let end = new Date(endDate);
    
    // Reset times to midnight to avoid timezone shift issues
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const isPast = end < start;
    if (isPast) {
      const temp = start;
      start = end;
      end = temp;
    }

    if (includeEndDate) {
      end.setDate(end.getDate() + 1);
    }

    const diffTime = end.getTime() - start.getTime();
    const totalDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    
    // Count Weekdays and Weekends
    let weekdays = 0;
    let weekends = 0;
    let tempDate = new Date(start);
    for (let i = 0; i < totalDays; i++) {
       const dayOfWeek = tempDate.getDay();
       if (dayOfWeek === 0 || dayOfWeek === 6) weekends++;
       else weekdays++;
       tempDate.setDate(tempDate.getDate() + 1);
    }

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    return {
      isPast,
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths: years * 12 + months,
      weekdays,
      weekends,
      hours: totalDays * 24,
      minutes: totalDays * 24 * 60,
      seconds: totalDays * 24 * 60 * 60
    };
  }, [startDate, endDate, includeEndDate, mode]);

  const addSubtractResult = useMemo(() => {
     if (mode !== "add_subtract" || !baseDate) return null;
     
     const resultDate = new Date(baseDate);
     // Apply changes
     const y = addYears ? Number(addYears) : 0;
     const m = addMonths ? Number(addMonths) : 0;
     const w = addWeeks ? Number(addWeeks) : 0;
     const d = addDays ? Number(addDays) : 0;

     const multiplier = action === "add" ? 1 : -1;

     resultDate.setFullYear(resultDate.getFullYear() + (y * multiplier));
     resultDate.setMonth(resultDate.getMonth() + (m * multiplier));
     resultDate.setDate(resultDate.getDate() + ((d + (w * 7)) * multiplier));

     return resultDate.toISOString().split("T")[0];
  }, [baseDate, action, addYears, addMonths, addWeeks, addDays, mode]);

  return (
    <ToolLayout
      title="Advanced Date Calculator"
      description="Calculate the exact difference between two dates, or add/subtract days from a specific date. Fast, completely secure, and offline capable."
      slug="date-difference"
      howToUse={[
        "Step 1: Choose your mode—'Calculate Difference' to find the time between two dates, or 'Add/Subtract' to calculate a future/past date.",
        "Step 2: Enter your starting date.",
        "Step 3: If calculating difference, enter the end date. The tool instantly calculates the Years, Months, Days, and even counts Weekends vs Weekdays.",
        "Step 4: If adding/subtracting, enter how many Years, Months, Weeks, or Days to shift.",
        "Step 5: Review the real-time breakdown below.",
      ]}
      features={[
        "Dual Modes: Calculate exact duration between dates, or Add/Subtract time to find a deadline.",
        "Business Days Tracking: Automatically splits the duration into Weekdays (Business Days) and Weekends.",
        "Granular Breakdowns: Instantly view the difference in Total Hours, Minutes, and Seconds.",
        "Leap Year Ready: Automatically handles Leap Years and different month lengths with pinpoint accuracy.",
        "Zero Latency: 100% Client-side processing means zero waiting and no server calls.",
        "Total Privacy: Your dates (medical, legal, personal) are never tracked or saved."
      ]}
      faqs={[
        {
          question: "Does this account for Weekends?",
          answer: "Yes! In 'Difference' mode, the tool automatically calculates exactly how many Business Days (Monday-Friday) and Weekend Days (Saturday-Sunday) occur during your selected timeframe."
        },
        {
          question: "How does the 'Include End Date' toggle work?",
          answer: "By standard mathematical calculation, the difference between Monday and Tuesday is 1 day. However, if you are booking a hotel for Monday and Tuesday, you are staying for 2 days. Checking this box adds that +1 day to the final total."
        },
        {
          question: "Is this tool safe for calculating sensitive deadlines?",
          answer: "Absolutely. All mathematical calculations happen locally inside your browser's memory using JavaScript. None of your inputs are ever sent to our servers."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        
        {/* Mode Selector */}
        <div className="flex justify-center mb-2">
           <div className="flex rounded-xl border border-border bg-surface p-1.5 shadow-sm">
             <button onClick={() => setMode("difference")} className={`px-6 py-2.5 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${mode === "difference" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Date Difference</button>
             <button onClick={() => setMode("add_subtract")} className={`px-6 py-2.5 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${mode === "add_subtract" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Add / Subtract Time</button>
           </div>
        </div>

        {mode === "difference" && (
           <div className="flex flex-col gap-6 animate-in slide-in-from-top-4">
              {/* Presets */}
              <div className="flex flex-wrap gap-2 justify-center">
                 <button onClick={() => applyPreset("next_week")} className="px-4 py-2 rounded-full border border-border bg-surface text-xs font-bold text-muted-foreground hover:bg-muted transition-colors">Today to Next Week</button>
                 <button onClick={() => applyPreset("next_month")} className="px-4 py-2 rounded-full border border-border bg-surface text-xs font-bold text-muted-foreground hover:bg-muted transition-colors">Today to Next Month</button>
                 <button onClick={() => applyPreset("end_of_year")} className="px-4 py-2 rounded-full border border-border bg-surface text-xs font-bold text-muted-foreground hover:bg-muted transition-colors">Today to End of Year</button>
              </div>

              {/* Inputs */}
              <div className="grid sm:grid-cols-2 gap-6 items-center rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
                <div className="flex flex-col gap-2 w-full">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Start Date</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-xl border border-input-border bg-input px-5 py-4 text-lg font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                </div>

                <div className="flex flex-col gap-2 w-full">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">End Date</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-xl border border-input-border bg-input px-5 py-4 text-lg font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                </div>
              </div>

              <div className="flex items-center justify-center -mt-2">
                <label className="flex cursor-pointer items-center gap-3 select-none group bg-surface px-5 py-3 rounded-xl border border-border shadow-sm">
                  <input type="checkbox" checked={includeEndDate} onChange={(e) => setIncludeEndDate(e.target.checked)} className="h-5 w-5 rounded border-border text-primary focus:ring-primary accent-primary" />
                  <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Include end date in calculation (+1 day)</span>
                </label>
              </div>

              {/* Difference Results */}
              {diffResult && (
                <div className="flex flex-col gap-6 mt-4">
                  
                  {diffResult.totalDays === 0 ? (
                     <div className="text-center p-8 border border-border rounded-2xl bg-card">
                        <span className="text-2xl font-black text-muted-foreground">Dates are exactly the same.</span>
                     </div>
                  ) : (
                     <>
                        <h3 className="text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
                           Time {diffResult.isPast ? "Since" : "Until"} Target Date
                        </h3>

                        {/* Primary Y/M/D */}
                        <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-8 rounded-2xl border-2 border-primary/20 bg-primary/5 p-8 shadow-sm">
                          <div className="flex flex-col items-center">
                            <span className="text-6xl sm:text-7xl font-black text-primary">{diffResult.years}</span>
                            <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider mt-2">Years</span>
                          </div>
                          <span className="text-5xl font-light text-primary/30">/</span>
                          <div className="flex flex-col items-center">
                            <span className="text-6xl sm:text-7xl font-black text-primary">{diffResult.months}</span>
                            <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider mt-2">Months</span>
                          </div>
                          <span className="text-5xl font-light text-primary/30">/</span>
                          <div className="flex flex-col items-center">
                            <span className="text-6xl sm:text-7xl font-black text-primary">{diffResult.days}</span>
                            <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider mt-2">Days</span>
                          </div>
                        </div>

                        {/* Granular Breakdowns */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                           <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-5 shadow-sm">
                             <span className="text-2xl font-black text-foreground">{diffResult.totalMonths.toLocaleString()}</span>
                             <span className="text-[10px] font-bold text-muted-foreground uppercase mt-1 tracking-wider">Total Months</span>
                           </div>
                           <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-5 shadow-sm">
                             <span className="text-2xl font-black text-foreground">{diffResult.totalWeeks.toLocaleString()}</span>
                             <span className="text-[10px] font-bold text-muted-foreground uppercase mt-1 tracking-wider">Total Weeks</span>
                           </div>
                           <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-5 shadow-sm">
                             <span className="text-2xl font-black text-foreground">{diffResult.totalDays.toLocaleString()}</span>
                             <span className="text-[10px] font-bold text-muted-foreground uppercase mt-1 tracking-wider">Total Days</span>
                           </div>
                           <div className="flex flex-col items-center justify-center rounded-xl border border-success/30 bg-success/5 p-5 shadow-sm">
                             <span className="text-2xl font-black text-success">{diffResult.weekdays.toLocaleString()}</span>
                             <span className="text-[10px] font-bold text-success/70 uppercase mt-1 tracking-wider">Business Days</span>
                           </div>
                        </div>

                        {/* Extreme Breakdowns */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                           <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-4">
                              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Hours</span>
                              <span className="text-lg font-bold font-mono">{diffResult.hours.toLocaleString()}</span>
                           </div>
                           <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-4">
                              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Minutes</span>
                              <span className="text-lg font-bold font-mono">{diffResult.minutes.toLocaleString()}</span>
                           </div>
                           <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-4">
                              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Seconds</span>
                              <span className="text-lg font-bold font-mono">{diffResult.seconds.toLocaleString()}</span>
                           </div>
                        </div>
                     </>
                  )}
                </div>
              )}
           </div>
        )}

        {mode === "add_subtract" && (
           <div className="flex flex-col gap-6 animate-in slide-in-from-top-4">
              <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
                 <div className="flex flex-col gap-6">
                    
                    {/* Base Date */}
                    <div className="flex flex-col gap-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Start Date</label>
                       <input type="date" value={baseDate} onChange={(e) => setBaseDate(e.target.value)} className="w-full rounded-xl border border-input-border bg-input px-5 py-4 text-lg font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                    </div>

                    <div className="h-px bg-border my-2"></div>

                    {/* Action & Inputs */}
                    <div className="grid md:grid-cols-[auto_1fr] gap-6 items-center">
                       <select value={action} onChange={(e) => setAction(e.target.value as "add"|"subtract")} className="rounded-xl border border-border bg-surface px-6 py-4 text-lg font-black uppercase tracking-wider text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer shadow-sm">
                          <option value="add">Add</option>
                          <option value="subtract">Subtract</option>
                       </select>

                       <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="flex flex-col gap-1">
                             <label className="text-[10px] font-bold uppercase text-muted-foreground">Years</label>
                             <input type="number" min="0" value={addYears} onChange={(e) => setAddYears(e.target.value ? Number(e.target.value) : "")} placeholder="0" className="w-full rounded-lg border border-input-border bg-input p-3 text-center text-lg font-bold focus:border-primary focus:outline-none focus:ring-1" />
                          </div>
                          <div className="flex flex-col gap-1">
                             <label className="text-[10px] font-bold uppercase text-muted-foreground">Months</label>
                             <input type="number" min="0" value={addMonths} onChange={(e) => setAddMonths(e.target.value ? Number(e.target.value) : "")} placeholder="0" className="w-full rounded-lg border border-input-border bg-input p-3 text-center text-lg font-bold focus:border-primary focus:outline-none focus:ring-1" />
                          </div>
                          <div className="flex flex-col gap-1">
                             <label className="text-[10px] font-bold uppercase text-muted-foreground">Weeks</label>
                             <input type="number" min="0" value={addWeeks} onChange={(e) => setAddWeeks(e.target.value ? Number(e.target.value) : "")} placeholder="0" className="w-full rounded-lg border border-input-border bg-input p-3 text-center text-lg font-bold focus:border-primary focus:outline-none focus:ring-1" />
                          </div>
                          <div className="flex flex-col gap-1">
                             <label className="text-[10px] font-bold uppercase text-muted-foreground">Days</label>
                             <input type="number" min="0" value={addDays} onChange={(e) => setAddDays(e.target.value ? Number(e.target.value) : "")} placeholder="0" className="w-full rounded-lg border border-input-border bg-input p-3 text-center text-lg font-bold focus:border-primary focus:outline-none focus:ring-1" />
                          </div>
                       </div>
                    </div>

                 </div>
              </div>

              {addSubtractResult && (
                 <div className="flex flex-col items-center justify-center p-8 border-2 border-primary/20 bg-primary/5 rounded-2xl shadow-sm mt-4">
                    <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-2">Calculated Date</span>
                    <span className="text-4xl md:text-5xl font-black text-primary">
                       {new Date(addSubtractResult).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                    <span className="text-lg text-muted-foreground mt-4 font-mono bg-surface border border-border px-4 py-1 rounded-md">{addSubtractResult}</span>
                 </div>
              )}
           </div>
        )}

      </div>
    </ToolLayout>
  );
}
