"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function WorkingDaysPage() {
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [includeEndDate, setIncludeEndDate] = useState(true);
  const [weekendType, setWeekendType] = useState<"sat-sun" | "fri-sat" | "sun">("sat-sun");
  const [holidaysText, setHolidaysText] = useState("");

  const applyPreset = (preset: "next_30" | "ytd" | "q1") => {
     const d = new Date();
     if (preset === "next_30") {
        setStartDate(today);
        d.setDate(d.getDate() + 30);
        setEndDate(d.toISOString().split("T")[0]);
     } else if (preset === "ytd") {
        setStartDate(`${d.getFullYear()}-01-01`);
        setEndDate(today);
     } else if (preset === "q1") {
        setStartDate(`${d.getFullYear()}-01-01`);
        setEndDate(`${d.getFullYear()}-03-31`);
     }
  };

  const result = useMemo(() => {
    if (!startDate || !endDate) return null;

    let start = new Date(startDate);
    let end = new Date(endDate);

    // Swap if end is before start
    if (end < start) {
      const temp = start;
      start = end;
      end = temp;
    }

    if (includeEndDate) {
      end.setDate(end.getDate() + 1);
    }

    let totalDays = 0;
    let workingDays = 0;
    let weekendDays = 0;
    let holidayDays = 0;

    // Parse holidays
    const holidaySet = new Set<string>();
    holidaysText.split('\n').forEach(line => {
       const dates = line.split(',');
       dates.forEach(d => {
          const t = d.trim();
          if (!t) return;
          // Try to parse it to a valid date format YYYY-MM-DD
          const hd = new Date(t);
          if (!isNaN(hd.getTime())) {
             holidaySet.add(hd.toISOString().split('T')[0]);
          }
       });
    });

    // Determine weekend numbers
    // JS getDay(): 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
    let weekendNumbers: number[] = [];
    if (weekendType === "sat-sun") weekendNumbers = [0, 6];
    else if (weekendType === "fri-sat") weekendNumbers = [5, 6];
    else if (weekendType === "sun") weekendNumbers = [0];

    // For safety with holidays, we will iterate day by day (fine for up to ~10,000 days / 30 years)
    const diffTime = end.getTime() - start.getTime();
    totalDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    
    // Safety cap at 50,000 days (~136 years) to prevent browser hang
    if (totalDays > 50000) {
       return { error: "Date range is too large. Please keep it under 100 years." };
    }

    let current = new Date(start);
    for (let i = 0; i < totalDays; i++) {
       const dayOfWeek = current.getDay();
       const isoDate = current.toISOString().split('T')[0];
       
       const isWeekend = weekendNumbers.includes(dayOfWeek);
       const isHoliday = holidaySet.has(isoDate);

       if (isWeekend) {
          weekendDays++;
       } else if (isHoliday) {
          holidayDays++;
       } else {
          workingDays++;
       }
       current.setDate(current.getDate() + 1);
    }

    return {
      totalDays,
      workingDays,
      weekendDays,
      holidayDays
    };
  }, [startDate, endDate, includeEndDate, weekendType, holidaysText]);

  return (
    <ToolLayout
      title="Advanced Working Days Calculator"
      description="Calculate exact business days between two dates. Exclude weekends and custom public holidays automatically for accurate project planning."
      slug="working-days"
      howToUse={[
        "Step 1: Select your 'Start Date' and 'End Date'.",
        "Step 2: Choose your regional Weekend rules (e.g., Sat/Sun vs Fri/Sat).",
        "Step 3: (Optional) Paste any Public Holidays into the text box. The tool will automatically exclude them if they fall on a weekday.",
        "Step 4: Toggle whether the End Date itself should be counted.",
        "Step 5: Review the generated dashboard showing total Working Days, Weekends, and Holidays skipped."
      ]}
      features={[
        "Public Holiday Exclusion: Automatically subtracts custom holidays from the final business day count.",
        "Regional Weekends: Supports Western (Sat-Sun), Middle Eastern (Fri-Sat), and 6-Day (Sun only) work weeks.",
        "Quick Presets: Instantly jump to common date ranges like 'Year to Date' or 'Next 30 Days'.",
        "Live Dashboard: Visualizes your calendar spread with a clean, color-coded summary.",
        "100% Client-Side processing ensures no server lag and total data privacy."
      ]}
      faqs={[
        {
          question: "How do I format the Public Holidays?",
          answer: "You can paste dates in almost any standard format (e.g., YYYY-MM-DD, MM/DD/YYYY, or 'Dec 25 2023'). You can put them on separate lines or separate them with commas."
        },
        {
          question: "What happens if a Public Holiday falls on a Weekend?",
          answer: "Our intelligent algorithm prevents double-counting. If you enter a holiday that falls on a Saturday, it will only be counted as a 'Weekend Day' and will not subtract an additional 'Working Day'."
        },
        {
          question: "Is this tool safe for HR or Payroll use?",
          answer: "Yes! Because the calculations run entirely on your local device using JavaScript, no data is ever sent to our servers. It is completely safe and private for internal corporate planning."
        }
      ]}
    >
      <div className="flex flex-col xl:flex-row gap-8 w-full max-w-6xl mx-auto">
        
        {/* Left Column: Form */}
        <div className="flex flex-col gap-6 flex-1 max-w-2xl">
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
             <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>
                   Date Range Settings
                </h2>
                <div className="flex gap-2">
                   <button onClick={() => applyPreset("ytd")} className="text-[10px] font-bold uppercase tracking-wider bg-surface border border-border px-2 py-1 rounded hover:bg-muted transition-colors">YTD</button>
                   <button onClick={() => applyPreset("next_30")} className="text-[10px] font-bold uppercase tracking-wider bg-surface border border-border px-2 py-1 rounded hover:bg-muted transition-colors">Next 30</button>
                </div>
             </div>
             
             <div className="grid gap-6">
               {/* Dates */}
               <div className="grid sm:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Start Date</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-xl border border-input-border bg-input px-5 py-4 text-base font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">End Date</label>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-xl border border-input-border bg-input px-5 py-4 text-base font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
                  </div>
               </div>

               {/* Advanced details */}
               <div className="flex flex-col gap-2">
                 <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Weekend Definition</label>
                 <select value={weekendType} onChange={(e) => setWeekendType(e.target.value as any)} className="w-full rounded-xl border border-input-border bg-input px-5 py-4 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner cursor-pointer">
                   <option value="sat-sun">Saturday & Sunday (Standard Western)</option>
                   <option value="fri-sat">Friday & Saturday (Middle East)</option>
                   <option value="sun">Sunday Only (6-Day Work Week)</option>
                 </select>
               </div>

               {/* Holidays */}
               <div className="flex flex-col gap-2">
                 <div className="flex justify-between items-end px-1">
                   <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Public Holidays to Exclude</label>
                   <span className="text-[10px] text-muted-foreground">(Optional)</span>
                 </div>
                 <textarea value={holidaysText} onChange={(e) => setHolidaysText(e.target.value)} placeholder="e.g. 2024-12-25, 2024-01-01&#10;Or paste dates on new lines" className="w-full min-h-[100px] resize-y rounded-xl border border-input-border bg-input px-5 py-4 text-sm font-mono leading-relaxed text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner custom-scrollbar" />
               </div>

               {/* End Date settings */}
               <div className="flex flex-col gap-2 pt-2 border-t border-border">
                  <label className="flex cursor-pointer items-center gap-3 group bg-surface px-5 py-4 rounded-xl border border-border shadow-sm mt-2">
                    <input type="checkbox" checked={includeEndDate} onChange={(e) => setIncludeEndDate(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                    <div className="flex flex-col">
                       <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Include End Date (+1 Day)</span>
                       <span className="text-[10px] text-muted-foreground">Standard math excludes the final day boundary. Check this if the end date is a full working day.</span>
                    </div>
                  </label>
               </div>

             </div>
          </div>
        </div>

        {/* Right Column: Output */}
        <div className="flex flex-col gap-6 flex-1 min-w-[300px]">
          {result && !('error' in result) ? (
             <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-lg flex flex-col relative animate-in slide-in-from-right-4">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none"></div>
                
                <div className="p-8 md:p-10 flex flex-col items-center text-center relative z-10 border-b border-border">
                   <span className="text-sm font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                      Working Days
                   </span>
                   <span className="text-8xl font-black tracking-tighter text-foreground tabular-nums">
                      {result.workingDays.toLocaleString()}
                   </span>
                   <span className="text-sm text-muted-foreground mt-4 max-w-xs">
                      Total actionable business days available in this timeframe.
                   </span>
                </div>

                <div className="grid grid-cols-2 bg-surface">
                   <div className="p-6 border-r border-border flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Total Duration</span>
                      <span className="text-3xl font-black text-foreground">{result.totalDays.toLocaleString()}</span>
                      <span className="text-xs text-muted-foreground mt-1">Calendar Days</span>
                   </div>
                   <div className="p-6 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-warning mb-1">Weekends</span>
                      <span className="text-3xl font-black text-warning">{result.weekendDays.toLocaleString()}</span>
                      <span className="text-xs text-muted-foreground mt-1">Days Skipped</span>
                   </div>
                </div>
                {result.holidayDays > 0 && (
                   <div className="grid grid-cols-1 bg-surface border-t border-border">
                      <div className="p-6 flex flex-col items-center justify-center text-center">
                         <span className="text-[10px] font-bold uppercase tracking-wider text-danger mb-1">Public Holidays</span>
                         <span className="text-3xl font-black text-danger">{result.holidayDays.toLocaleString()}</span>
                         <span className="text-xs text-muted-foreground mt-1">Valid Weekday Holidays Skipped</span>
                      </div>
                   </div>
                )}
                
                {/* Visual Progress Bar */}
                <div className="h-3 w-full flex bg-surface border-t border-border">
                   <div className="h-full bg-primary" style={{ width: `${(result.workingDays / result.totalDays) * 100}%` }} title="Working Days"></div>
                   <div className="h-full bg-warning" style={{ width: `${(result.weekendDays / result.totalDays) * 100}%` }} title="Weekends"></div>
                   <div className="h-full bg-danger" style={{ width: `${(result.holidayDays / result.totalDays) * 100}%` }} title="Holidays"></div>
                </div>
             </div>
          ) : result && 'error' in result ? (
             <div className="p-6 rounded-xl border border-danger/30 bg-danger/10 text-danger font-bold text-center animate-in fade-in">
                {result.error}
             </div>
          ) : null}
        </div>

      </div>
    </ToolLayout>
  );
}
