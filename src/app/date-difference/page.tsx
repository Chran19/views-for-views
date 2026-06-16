"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function DateDifferencePage() {
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [includeEndDate, setIncludeEndDate] = useState(false);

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

    // Total milliseconds and days
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    
    // Calculate Years, Months, Days breakdown
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months -= 1;
      // Get the number of days in the previous month
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years -= 1;
      months += 12;
    }

    return {
      years,
      months,
      days,
      totalDays,
      totalWeeks,
      totalMonths: years * 12 + months
    };
  }, [startDate, endDate, includeEndDate]);

  return (
    <ToolLayout
      title="Date Difference Calculator"
      description="Calculate the exact duration between two dates in years, months, weeks, and days. Fast, free, and completely secure."
      slug="date-difference"
      howToUse={[
        "Step 1: Select your 'Start Date' using the calendar picker.",
        "Step 2: Select your 'End Date' using the second calendar picker.",
        "Step 3: Check 'Include End Date in calculation' if you want to count both the start and end days fully (adds 1 extra day).",
        "Step 4: The results section will instantly update to show the exact duration.",
        "Step 5: Review the breakdown to see the duration in total days, weeks, and a combination of years/months/days.",
      ]}
      features={[
        "Calculates exact duration in Years, Months, and Days simultaneously",
        "Provides alternative breakdowns (Total Days, Total Weeks, Total Months)",
        "Optional toggle to include the end date in the total duration",
        "Automatically handles leap years and different month lengths perfectly",
        "Instant real-time calculation with zero loading screens",
        "100% Client-side processing—your dates and data never leave your browser",
      ]}
      faqs={[
        {
          question: "How does the 'Include End Date' toggle work?",
          answer:
            "By standard mathematical calculation, the difference between Monday and Tuesday is 1 day. However, if you are booking a hotel for Monday and Tuesday, you are staying for 2 days. Checking this box adds that +1 day to the final total.",
        },
        {
          question: "Does this calculator account for Leap Years?",
          answer:
            "Yes! The underlying JavaScript Date engine accurately accounts for Leap Years (February 29th) and varying month lengths (28, 30, or 31 days) when calculating exact durations.",
        },
        {
          question: "What is this tool commonly used for?",
          answer:
            "It is highly popular for calculating a person's exact age, figuring out how many days are left until a vacation or wedding, calculating project deadlines, or determining lease and rental contract durations.",
        },
        {
          question: "Are the dates I enter private?",
          answer:
            "Absolutely. The calculations are performed directly on your device's CPU. No data is ever uploaded to a server, making it 100% safe for calculating sensitive legal or medical dates.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-3xl mx-auto w-full">
        {/* Inputs */}
        <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm">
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

        {/* Options */}
        <div className="flex items-center justify-center">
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

        {/* Results */}
        {result && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-bold text-center text-foreground">Result</h2>
            
            {/* Primary Breakdown */}
            <div className="flex justify-center items-center gap-4 sm:gap-8 rounded-xl border border-border bg-card p-8 shadow-sm">
              <div className="flex flex-col items-center">
                <span className="text-5xl sm:text-6xl font-black text-primary">{result.years}</span>
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-2">Years</span>
              </div>
              <span className="text-4xl font-light text-border">/</span>
              <div className="flex flex-col items-center">
                <span className="text-5xl sm:text-6xl font-black text-primary">{result.months}</span>
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-2">Months</span>
              </div>
              <span className="text-4xl font-light text-border">/</span>
              <div className="flex flex-col items-center">
                <span className="text-5xl sm:text-6xl font-black text-primary">{result.days}</span>
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-2">Days</span>
              </div>
            </div>

            {/* Alternative Breakdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
              <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-4">
                <span className="text-2xl font-bold text-foreground">{result.totalMonths.toLocaleString()}</span>
                <span className="text-xs font-medium text-muted-foreground uppercase mt-1">Total Months</span>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-4">
                <span className="text-2xl font-bold text-foreground">{result.totalWeeks.toLocaleString()}</span>
                <span className="text-xs font-medium text-muted-foreground uppercase mt-1">Total Weeks</span>
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-4">
                <span className="text-2xl font-bold text-foreground">{result.totalDays.toLocaleString()}</span>
                <span className="text-xs font-medium text-muted-foreground uppercase mt-1">Total Days</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
