"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function UnixConverterPage() {
  const [currentEpoch, setCurrentEpoch] = useState<number>(Math.floor(Date.now() / 1000));
  
  // Epoch to Date state
  const [epochInput, setEpochInput] = useState<string>(Math.floor(Date.now() / 1000).toString());
  const [epochDateResult, setEpochDateResult] = useState<string>("");
  
  // Date to Epoch state
  const [dateInput, setDateInput] = useState<string>("");
  const [dateEpochResult, setDateEpochResult] = useState<string>("");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentEpoch(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Set initial date-time value for the "Date to Epoch" input
    const now = new Date();
    // format to YYYY-MM-DDThh:mm
    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
    setDateInput(localISOTime);
  }, []);

  // Convert Epoch to Date
  useEffect(() => {
    if (!epochInput) {
      setEpochDateResult("");
      return;
    }
    const val = parseInt(epochInput);
    if (isNaN(val)) {
      setEpochDateResult("Invalid timestamp");
      return;
    }
    // If it looks like milliseconds, use as is, else multiply by 1000
    const ms = epochInput.length > 11 ? val : val * 1000;
    try {
      const date = new Date(ms);
      if (isNaN(date.getTime())) throw new Error("Invalid date");
      setEpochDateResult(date.toUTCString() + "\n" + date.toString());
    } catch {
      setEpochDateResult("Invalid timestamp");
    }
  }, [epochInput]);

  // Convert Date to Epoch
  useEffect(() => {
    if (!dateInput) {
      setDateEpochResult("");
      return;
    }
    try {
      const date = new Date(dateInput);
      if (isNaN(date.getTime())) {
        setDateEpochResult("Invalid date format");
        return;
      }
      setDateEpochResult(`Seconds: ${Math.floor(date.getTime() / 1000)}\nMilliseconds: ${date.getTime()}`);
    } catch {
      setDateEpochResult("Invalid date format");
    }
  }, [dateInput]);

  const copyToClipboard = async (text: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
  };

  return (
    <ToolLayout
      title="Unix Timestamp Converter"
      description="Instantly convert Unix epoch timestamps to human-readable dates, and convert dates back to epoch seconds/milliseconds."
      slug="unix-converter"
      howToUse={[
        "Step 1: To convert an Epoch to a Date, paste your timestamp into the top input box (supports both seconds and milliseconds).",
        "Step 2: The tool instantly detects the format and outputs both UTC and your Local Time timezone below it.",
        "Step 3: To convert a Date to an Epoch, scroll to the bottom section and use the calendar/time picker.",
        "Step 4: The tool instantly generates the Unix timestamp in both Seconds and Milliseconds.",
        "Step 5: Click the 'Copy' icon next to the Live Epoch Clock at the top of the page to grab the current exact timestamp.",
      ]}
      features={[
        "Live-updating Unix Epoch clock tracking exact current time",
        "Converts Epoch Timestamps to Human Dates (supports both Seconds and Milliseconds)",
        "Converts Human Dates back to exact Unix Epoch Timestamps",
        "Displays both GMT/UTC time and your local system timezone automatically",
        "100% Client-side processing ensures your data is perfectly secure and lightning-fast",
        "Developer-friendly clean UI with simple copy-paste outputs",
      ]}
      faqs={[
        {
          question: "What is a Unix Epoch Timestamp?",
          answer:
            "A Unix timestamp is the total number of seconds that have elapsed since January 1, 1970, at 00:00:00 UTC (the 'Unix Epoch'). It is the standard way computer systems, databases, and APIs track and store time.",
        },
        {
          question: "What is the difference between Seconds and Milliseconds?",
          answer:
            "Standard Unix time is measured in seconds (a 10-digit number). However, modern languages like JavaScript (and APIs) often use milliseconds (a 13-digit number) for higher precision. Our tool automatically detects which one you pasted and converts it perfectly.",
        },
        {
          question: "Why do programmers use Epoch time instead of normal dates?",
          answer:
            "Timezones are incredibly complex. Storing a date as 'July 5, 5:00 PM' is confusing because 5:00 PM is different in New York vs Tokyo. Epoch time is a single, absolute number that represents the exact same moment everywhere on Earth, completely ignoring timezones.",
        },
        {
          question: "What happens in the Year 2038?",
          answer:
            "The 'Year 2038 Problem' is a computing issue where 32-bit systems will run out of room to store the timestamp (which will exceed 2,147,483,647). Most modern systems have already upgraded to 64-bit to prevent crashes.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        {/* Live Epoch Clock */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-primary/20 bg-primary/5 p-8 shadow-sm">
          <span className="text-sm font-semibold uppercase tracking-widest text-primary mb-2">Current Unix Time</span>
          <div className="flex items-center gap-4">
            <span className="font-mono text-5xl sm:text-6xl font-bold tracking-tight text-foreground">
              {currentEpoch}
            </span>
            <button 
              onClick={() => copyToClipboard(currentEpoch.toString())}
              className="p-3 rounded-full bg-surface border border-border hover:bg-muted transition-colors"
              title="Copy current epoch"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Epoch to Date */}
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="text-xl font-bold text-foreground">Epoch to Date</h2>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground">Enter Timestamp (Sec or MS)</label>
              <input
                type="text"
                value={epochInput}
                onChange={(e) => setEpochInput(e.target.value)}
                placeholder="1684539210"
                className="w-full rounded-lg border border-input-border bg-input px-4 py-3 font-mono text-lg text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <div className="flex flex-col gap-2 mt-2">
              <label className="text-sm font-medium text-muted-foreground">Human Readable Date</label>
              <textarea
                readOnly
                value={epochDateResult}
                className="w-full min-h-[100px] resize-none rounded-lg border border-input-border bg-input/50 px-4 py-3 font-mono text-sm leading-relaxed text-foreground focus:outline-none whitespace-pre"
              />
            </div>
          </div>

          {/* Date to Epoch */}
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="text-xl font-bold text-foreground">Date to Epoch</h2>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-muted-foreground">Select Local Date & Time</label>
              <input
                type="datetime-local"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-lg text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            <div className="flex flex-col gap-2 mt-2">
              <label className="text-sm font-medium text-muted-foreground">Unix Timestamp</label>
              <textarea
                readOnly
                value={dateEpochResult}
                className="w-full min-h-[100px] resize-none rounded-lg border border-input-border bg-input/50 px-4 py-3 font-mono text-sm leading-relaxed text-foreground focus:outline-none whitespace-pre"
              />
            </div>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
