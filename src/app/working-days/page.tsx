"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function WorkingDaysPage() {
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [includeEndDate, setIncludeEndDate] = useState(true);
  const [weekendType, setWeekendType] = useState<"sat-sun" | "fri-sat" | "sun">("sat-sun");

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

    let current = new Date(start);
    let totalDays = 0;
    let workingDays = 0;
    let weekendDays = 0;

    // Determine weekend numbers
    // JS getDay(): 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
    let weekendNumbers: number[] = [];
    if (weekendType === "sat-sun") weekendNumbers = [0, 6];
    else if (weekendType === "fri-sat") weekendNumbers = [5, 6];
    else if (weekendType === "sun") weekendNumbers = [0];

    // Simple loop to count (for huge spans math is faster, but loop is fine for UI responsiveness up to a few decades)
    // To handle huge spans safely, we can do math instead of a loop.
    // Let's do math for performance:
    
    const diffTime = end.getTime() - start.getTime();
    totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Calculate how many of each day of the week exists in the span
    const startDay = start.getDay();
    const fullWeeks = Math.floor(totalDays / 7);
    const remainderDays = totalDays % 7;
    
    // Each full week has exactly 1 of each day
    // Count weekend days in full weeks
    weekendDays += fullWeeks * weekendNumbers.length;
    
    // Check remainder days
    for (let i = 0; i < remainderDays; i++) {
      const dayOfWeek = (startDay + i) % 7;
      if (weekendNumbers.includes(dayOfWeek)) {
        weekendDays++;
      }
    }
    
    workingDays = totalDays - weekendDays;

    return {
      totalDays,
      workingDays,
      weekendDays
    };
  }, [startDate, endDate, includeEndDate, weekendType]);

  return (
    <ToolLayout
      title="Working Days Calculator"
      description="Calculate the exact number of business days (working days) between two dates by automatically excluding weekends."
      slug="working-days"
      howToUse={[
        "Step 1: Select your 'Start Date' and 'End Date' from the calendar inputs.",
        "Step 2: Choose your Weekend rules. By default, it excludes Saturday and Sunday.",
        "Step 3: Toggle whether the End Date itself should be counted as a full working day.",
        "Step 4: The results box will instantly show you the total days, total working days, and total weekend days skipped.",
        "Step 5: Use this data for project planning, delivery estimates, or HR payroll calculations."
      ]}
      features={[
        "Instantly calculates the exact number of business days between any two dates",
        "Supports custom weekend rules (Saturday & Sunday, Friday & Saturday, or Sunday only)",
        "Mathematically accurate for date spans spanning decades without crashing",
        "Clear, large breakdown of Working Days vs Weekend Days",
        "100% Client-side processing—your business and project dates remain completely private",
        "Responsive, modern design works perfectly on mobile phones",
      ]}
      faqs={[
        {
          question: "What is a Working Day?",
          answer:
            "A Working Day (or Business Day) is typically any day from Monday through Friday. It excludes the weekend days, which are generally non-operational for banks, shipping companies, and corporate offices.",
        },
        {
          question: "Why would I exclude Friday and Saturday?",
          answer:
            "While most of the world uses a Saturday-Sunday weekend, many countries in the Middle East (such as the UAE, Saudi Arabia, and Egypt) observe their weekend on Friday and Saturday. Our tool supports this global standard.",
        },
        {
          question: "Does this tool exclude Public Holidays?",
          answer:
            "No. Public holidays vary drastically depending on your country, state, or even local city. This tool strictly calculates calendar weekends. You must manually subtract any local public holidays from the final total.",
        },
        {
          question: "Is this tool safe for HR or Payroll use?",
          answer:
            "Yes! Because the calculations run entirely on your local device using JavaScript, no data is ever sent to our servers. It is completely safe and private for internal corporate planning.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-3xl mx-auto w-full">
        {/* Settings & Inputs */}
        <div className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6 shadow-sm">
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex flex-col gap-2 w-full">
              <label className="text-sm font-medium text-foreground">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            
            <div className="hidden sm:flex text-muted-foreground pt-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <label className="text-sm font-medium text-foreground">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
          </div>

          <hr className="border-border" />

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">What counts as a weekend?</label>
              <select
                value={weekendType}
                onChange={(e) => setWeekendType(e.target.value as any)}
                className="w-full sm:w-1/2 rounded-lg border border-input-border bg-input px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer"
              >
                <option value="sat-sun">Saturday & Sunday (Standard)</option>
                <option value="fri-sat">Friday & Saturday (Middle East)</option>
                <option value="sun">Sunday Only (6-day work week)</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-3 select-none">
              <input
                type="checkbox"
                checked={includeEndDate}
                onChange={(e) => setIncludeEndDate(e.target.checked)}
                className="h-5 w-5 rounded border-border text-primary focus:ring-primary accent-primary"
              />
              <span className="text-sm font-medium text-foreground">Include end date in calculation (+1 day)</span>
            </label>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="flex flex-col gap-4">
            
            <div className="flex flex-col items-center justify-center rounded-2xl border border-success/20 bg-success/5 p-8 shadow-sm">
              <span className="text-sm font-semibold uppercase tracking-widest text-success mb-2">Total Working Days</span>
              <span className="font-mono text-7xl font-black tracking-tight text-foreground">
                {result.workingDays.toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-6 shadow-sm">
                <span className="text-3xl font-bold text-foreground">{result.weekendDays.toLocaleString()}</span>
                <span className="text-sm font-medium text-muted-foreground uppercase mt-2">Weekend Days</span>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-6 shadow-sm">
                <span className="text-3xl font-bold text-foreground">{result.totalDays.toLocaleString()}</span>
                <span className="text-sm font-medium text-muted-foreground uppercase mt-2">Total Calendar Days</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
