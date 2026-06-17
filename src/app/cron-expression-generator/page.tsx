"use client";

import React, { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import cronstrue from "cronstrue";
import cronParser from "cron-parser";

export default function CronGeneratorTool() {
  // CRON Parts
  const [minute, setMinute] = useState("*");
  const [hour, setHour] = useState("*");
  const [dayOfMonth, setDayOfMonth] = useState("*");
  const [month, setMonth] = useState("*");
  const [dayOfWeek, setDayOfWeek] = useState("*");

  const [expression, setExpression] = useState("* * * * *");
  const [humanReadable, setHumanReadable] = useState("");
  const [nextDates, setNextDates] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const newExp = \`\${minute} \${hour} \${dayOfMonth} \${month} \${dayOfWeek}\`;
    setExpression(newExp);
  }, [minute, hour, dayOfMonth, month, dayOfWeek]);

  useEffect(() => {
    try {
      // 1. Get human readable string
      const readable = cronstrue.toString(expression, { throwExceptionOnParseError: true });
      setHumanReadable(readable);

      // 2. Get next 5 dates
      const interval = cronParser.parseExpression(expression);
      const dates = [];
      for (let i = 0; i < 5; i++) {
        dates.push(interval.next().toDate().toLocaleString());
      }
      setNextDates(dates);
      setError(null);
    } catch (err: any) {
      setHumanReadable("Invalid Expression");
      setNextDates([]);
      setError(err.message || "Invalid cron expression");
    }
  }, [expression]);

  const handleManualInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setExpression(val);
    const parts = val.split(" ").filter(p => p.trim() !== "");
    if (parts.length === 5) {
      setMinute(parts[0]);
      setHour(parts[1]);
      setDayOfMonth(parts[2]);
      setMonth(parts[3]);
      setDayOfWeek(parts[4]);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(expression);
  };

  const presets = [
    { label: "Every minute", val: "* * * * *" },
    { label: "Every 5 minutes", val: "*/5 * * * *" },
    { label: "Every hour at minute 30", val: "30 * * * *" },
    { label: "Every day at midnight", val: "0 0 * * *" },
    { label: "Every Sunday at 12:00 PM", val: "0 12 * * 0" },
    { label: "Every weekday at 9:00 AM", val: "0 9 * * 1-5" },
    { label: "1st of every month at midnight", val: "0 0 1 * *" },
  ];

  return (
    <ToolLayout
      title="CRON Expression Generator"
      description="Visually build, explain, and test CRON schedule expressions for your servers and background jobs."
      slug="cron-expression-generator"
      howToUse={[
        "Use the input boxes to modify individual parts of the CRON schedule (Minute, Hour, Day).",
        "Or type a raw expression directly into the main input field.",
        "The tool instantly translates the expression into human-readable English.",
        "Check the 'Next Executions' list to verify it runs exactly when you intend."
      ]}
      features={[
        "Real-time translation to human-readable text",
        "Calculates the next 5 exact execution dates based on your local timezone",
        "Provides common presets for quick configuration",
        "Syntax validation and error highlighting"
      ]}
      faqs={[
        {
          question: "What is a CRON expression?",
          answer: "A CRON expression is a string comprising 5 or 6 fields separated by white space that represents a set of times, normally as a schedule to execute some routine background job on a server."
        },
        {
          question: "What do the asterisks (*) mean?",
          answer: "An asterisk means 'every'. For example, an asterisk in the minute field means the job runs every minute."
        }
      ]}
    >
      <div className="mx-auto max-w-4xl space-y-8">
        
        {/* Main Display Box */}
        <div className="rounded-3xl border border-border bg-surface p-8 sm:p-12 shadow-sm text-center relative overflow-hidden">
          <div className="absolute inset-0 pattern-grid opacity-5 pointer-events-none"></div>
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6 leading-tight min-h-[40px]">
              &quot;{humanReadable}&quot;
            </h2>

            <div className="flex items-center justify-center gap-2 mb-8">
              <input
                type="text"
                value={expression}
                onChange={handleManualInput}
                className={`text-center font-mono text-3xl sm:text-4xl font-bold bg-background border-2 rounded-xl py-4 px-6 w-full max-w-md focus:outline-none transition-colors ${
                  error ? 'border-destructive/50 text-destructive' : 'border-primary/50 text-primary focus:border-primary'
                }`}
              />
              <button
                onClick={copyToClipboard}
                title="Copy to clipboard"
                className="h-16 w-16 flex items-center justify-center bg-primary/10 text-primary hover:bg-primary/20 rounded-xl transition-colors shrink-0"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
              </button>
            </div>

            {error && (
              <div className="text-sm text-destructive font-medium bg-destructive/10 inline-block px-4 py-2 rounded-lg">
                {error}
              </div>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Builder Controls */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2">Expression Builder</h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="w-24 text-sm font-medium text-muted-foreground uppercase tracking-wider">Minute</label>
                <input type="text" value={minute} onChange={(e) => setMinute(e.target.value)} className="flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-foreground focus:border-primary focus:outline-none focus:ring-1" />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-24 text-sm font-medium text-muted-foreground uppercase tracking-wider">Hour</label>
                <input type="text" value={hour} onChange={(e) => setHour(e.target.value)} className="flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-foreground focus:border-primary focus:outline-none focus:ring-1" />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-24 text-sm font-medium text-muted-foreground uppercase tracking-wider">Day (Month)</label>
                <input type="text" value={dayOfMonth} onChange={(e) => setDayOfMonth(e.target.value)} className="flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-foreground focus:border-primary focus:outline-none focus:ring-1" />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-24 text-sm font-medium text-muted-foreground uppercase tracking-wider">Month</label>
                <input type="text" value={month} onChange={(e) => setMonth(e.target.value)} className="flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-foreground focus:border-primary focus:outline-none focus:ring-1" />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-24 text-sm font-medium text-muted-foreground uppercase tracking-wider">Day (Week)</label>
                <input type="text" value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)} className="flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-foreground focus:border-primary focus:outline-none focus:ring-1" />
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <h4 className="text-sm font-medium text-foreground mb-3">Common Presets</h4>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleManualInput({ target: { value: preset.val } } as any)}
                    className="text-xs font-medium bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary px-3 py-1.5 rounded-full transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Next Executions */}
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
            <h3 className="font-semibold text-foreground border-b border-border pb-2 flex items-center justify-between">
              Next Executions
              <span className="text-xs font-normal text-muted-foreground">Local Timezone</span>
            </h3>
            
            {nextDates.length > 0 ? (
              <ul className="space-y-3">
                {nextDates.map((date, idx) => (
                  <li key={idx} className="flex items-center gap-4 bg-background p-4 rounded-xl border border-border/50">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                      {idx + 1}
                    </div>
                    <span className="font-mono text-sm text-foreground">{date}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-sm text-muted-foreground text-center py-8">
                No upcoming dates. Please fix the expression.
              </div>
            )}
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
