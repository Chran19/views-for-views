"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function UnixConverterPage() {
  const [currentEpoch, setCurrentEpoch] = useState<number>(Math.floor(Date.now() / 1000));
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  // Epoch to Date state
  const [epochInput, setEpochInput] = useState<string>(Math.floor(Date.now() / 1000).toString());
  const [epochOutputs, setEpochOutputs] = useState<{
     gmt: string;
     local: string;
     iso: string;
     relative: string;
     error?: string;
  }>({ gmt: "", local: "", iso: "", relative: "" });
  
  // Date to Epoch state
  const [dateInput, setDateInput] = useState<string>("");
  const [dateEpochResult, setDateEpochResult] = useState<{ sec: string; ms: string; error?: string }>({ sec: "", ms: "" });

  useEffect(() => {
    setCurrentEpoch(Math.floor(Date.now() / 1000));
    const timer = setInterval(() => {
      setCurrentEpoch(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Set initial date-time value for the "Date to Epoch" input
    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
    setDateInput(localISOTime);
  }, []);

  const getRelativeTime = (timestampMs: number) => {
     const now = Date.now();
     const diffMs = timestampMs - now;
     const absDiffMs = Math.abs(diffMs);
     
     const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
     
     const seconds = Math.floor(absDiffMs / 1000);
     const minutes = Math.floor(seconds / 60);
     const hours = Math.floor(minutes / 60);
     const days = Math.floor(hours / 24);
     const months = Math.floor(days / 30.44);
     const years = Math.floor(days / 365.25);

     let unit: Intl.RelativeTimeFormatUnit = 'second';
     let value = seconds;

     if (years > 0) { unit = 'year'; value = years; }
     else if (months > 0) { unit = 'month'; value = months; }
     else if (days > 0) { unit = 'day'; value = days; }
     else if (hours > 0) { unit = 'hour'; value = hours; }
     else if (minutes > 0) { unit = 'minute'; value = minutes; }

     return rtf.format(diffMs > 0 ? value : -value, unit);
  };

  // Convert Epoch to Date
  useEffect(() => {
    if (!epochInput.trim()) {
      setEpochOutputs({ gmt: "", local: "", iso: "", relative: "" });
      return;
    }
    const val = parseInt(epochInput.trim());
    if (isNaN(val)) {
      setEpochOutputs({ gmt: "", local: "", iso: "", relative: "", error: "Invalid timestamp" });
      return;
    }
    // Detect if milliseconds
    const ms = epochInput.trim().length > 11 ? val : val * 1000;
    try {
      const date = new Date(ms);
      if (isNaN(date.getTime())) throw new Error("Invalid date");
      
      setEpochOutputs({
         gmt: date.toUTCString(),
         local: date.toString(),
         iso: date.toISOString(),
         relative: getRelativeTime(ms)
      });
    } catch {
      setEpochOutputs({ gmt: "", local: "", iso: "", relative: "", error: "Invalid timestamp" });
    }
  }, [epochInput]);

  // Convert Date to Epoch
  useEffect(() => {
    if (!dateInput) {
      setDateEpochResult({ sec: "", ms: "" });
      return;
    }
    try {
      const date = new Date(dateInput);
      if (isNaN(date.getTime())) {
        setDateEpochResult({ sec: "", ms: "", error: "Invalid date format" });
        return;
      }
      setDateEpochResult({ 
         sec: Math.floor(date.getTime() / 1000).toString(), 
         ms: date.getTime().toString() 
      });
    } catch {
      setDateEpochResult({ sec: "", ms: "", error: "Invalid date format" });
    }
  }, [dateInput]);

  const copyToClipboard = async (text: string, field: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <ToolLayout
      title="Advanced Unix Timestamp Converter"
      description="Instantly convert Unix Epoch timestamps to human-readable dates (ISO 8601, UTC, Local), and convert dates back to Unix seconds or milliseconds."
      slug="unix-converter"
      howToUse={[
        "Step 1: To convert an Epoch to a Date, paste your timestamp (e.g. 1684539210) into the top input box.",
        "Step 2: The tool instantly auto-detects whether it's seconds or milliseconds and converts it.",
        "Step 3: To convert a Date to an Epoch, scroll to the bottom section and select a date/time from the calendar.",
        "Step 4: Use the 'Copy' buttons next to any result to grab the exact format you need.",
        "Step 5: Click the 'Current Time' block at the top to instantly copy the present Unix timestamp."
      ]}
      features={[
        "Auto-Detection: Instantly recognizes if your input is in Seconds or Milliseconds.",
        "Relative Time: Automatically calculates '3 months ago' or 'in 2 days'.",
        "Multiple Formats: Outputs in Local System Time, strict UTC/GMT, and ISO 8601.",
        "Live Epoch Clock: Watch the Unix timestamp tick upwards in real-time.",
        "100% Offline Capable: All conversions run locally inside your browser.",
        "Zero API Calls: Securely converts your sensitive date records without sending data anywhere."
      ]}
      faqs={[
        {
          question: "What is a Unix Epoch Timestamp?",
          answer: "A Unix timestamp is the total number of seconds that have elapsed since January 1, 1970, at 00:00:00 UTC (the 'Unix Epoch'). It is the standard way computer systems, databases, and APIs track and store time."
        },
        {
          question: "What is the difference between Seconds and Milliseconds?",
          answer: "Standard Unix time is measured in seconds (a 10-digit number like 1684539210). However, modern languages like JavaScript often use milliseconds (a 13-digit number like 1684539210000) for higher precision. Our tool handles both."
        },
        {
          question: "Why do programmers use Epoch time instead of normal dates?",
          answer: "Timezones are incredibly complex. Storing a date as 'July 5, 5:00 PM' is confusing because 5:00 PM is different in New York vs Tokyo. Epoch time is a single absolute number representing the exact same moment globally."
        },
        {
          question: "What happens in the Year 2038?",
          answer: "The 'Year 2038 Problem' is a computing issue where 32-bit systems will run out of room to store the timestamp (which will exceed 2,147,483,647). Most modern systems have already upgraded to 64-bit to prevent crashes."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full">
        
        {/* Live Epoch Clock Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-card p-8 sm:p-12 shadow-sm text-center">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col items-center gap-4">
             <span className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-primary bg-primary/10 px-4 py-1.5 rounded-full shadow-inner">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                Live Unix Time
             </span>
             <div className="flex items-center gap-4">
               <span className="font-mono text-5xl sm:text-7xl font-black tracking-tighter text-foreground tabular-nums drop-shadow-sm">
                 {currentEpoch}
               </span>
               <button 
                 onClick={() => copyToClipboard(currentEpoch.toString(), 'live_clock')}
                 className="p-3 sm:p-4 rounded-full bg-surface border border-border hover:bg-primary hover:border-primary hover:text-primary-foreground text-muted-foreground transition-all active:scale-95 shadow-sm group"
                 title="Copy current epoch"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 transition-transform"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
               </button>
             </div>
             {copiedField === 'live_clock' && <span className="text-sm font-bold text-success animate-in slide-in-from-bottom-2">Copied to clipboard!</span>}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 items-start">
          
          {/* Epoch to Date */}
          <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
            <h2 className="text-xl font-black text-foreground flex items-center gap-2 relative z-10">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
               Epoch to Date
            </h2>
            
            <div className="flex flex-col gap-2 relative z-10">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1 flex items-center gap-1.5">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                 Enter Timestamp
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-muted-foreground font-mono font-bold text-lg">#</span>
                </div>
                <input
                  type="text"
                  value={epochInput}
                  onChange={(e) => setEpochInput(e.target.value)}
                  placeholder="e.g. 1684539210"
                  className="w-full rounded-xl border-2 border-input-border bg-input pl-10 pr-5 py-4 font-mono text-xl font-bold text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 shadow-inner"
                />
              </div>
            </div>

            {epochOutputs.error ? (
               <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger font-bold relative z-10 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {epochOutputs.error}
               </div>
            ) : epochInput.trim() ? (
               <div className="flex flex-col gap-3 relative z-10">
                  <div className="relative group mt-2">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground absolute -top-2.5 left-3 bg-card px-1.5 z-10 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                        Relative Time
                     </label>
                     <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface text-foreground font-bold shadow-sm">
                        <span>{epochOutputs.relative}</span>
                     </div>
                  </div>

                  <div className="relative group mt-2">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground absolute -top-2.5 left-3 bg-card px-1.5 z-10 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        Local Time
                     </label>
                     <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface text-foreground text-sm font-mono break-all shadow-sm">
                        <span>{epochOutputs.local}</span>
                        <button onClick={() => copyToClipboard(epochOutputs.local, 'local')} className="text-primary hover:bg-primary/10 hover:scale-105 active:scale-95 p-2 rounded-lg transition-all border border-transparent hover:border-primary/20">
                           {copiedField === 'local' ? <span className="text-success text-xs font-bold font-sans">Copied!</span> : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>}
                        </button>
                     </div>
                  </div>

                  <div className="relative group mt-2">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground absolute -top-2.5 left-3 bg-card px-1.5 z-10 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                        GMT / UTC Time
                     </label>
                     <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface text-foreground text-sm font-mono break-all shadow-sm">
                        <span>{epochOutputs.gmt}</span>
                        <button onClick={() => copyToClipboard(epochOutputs.gmt, 'gmt')} className="text-primary hover:bg-primary/10 hover:scale-105 active:scale-95 p-2 rounded-lg transition-all border border-transparent hover:border-primary/20">
                           {copiedField === 'gmt' ? <span className="text-success text-xs font-bold font-sans">Copied!</span> : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>}
                        </button>
                     </div>
                  </div>

                  <div className="relative group mt-2">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground absolute -top-2.5 left-3 bg-card px-1.5 z-10 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        ISO 8601
                     </label>
                     <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface text-foreground text-sm font-mono break-all shadow-sm">
                        <span>{epochOutputs.iso}</span>
                        <button onClick={() => copyToClipboard(epochOutputs.iso, 'iso')} className="text-primary hover:bg-primary/10 hover:scale-105 active:scale-95 p-2 rounded-lg transition-all border border-transparent hover:border-primary/20">
                           {copiedField === 'iso' ? <span className="text-success text-xs font-bold font-sans">Copied!</span> : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>}
                        </button>
                     </div>
                  </div>
               </div>
            ) : null}
          </div>

          {/* Date to Epoch */}
          <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-sm relative overflow-hidden">
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mb-10 pointer-events-none"></div>
            <h2 className="text-xl font-black text-foreground flex items-center gap-2 relative z-10">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
               Date to Epoch
            </h2>
            
            <div className="flex flex-col gap-2 relative z-10">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1 flex items-center gap-1.5">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                 Select Local Date & Time
              </label>
              <div className="relative">
                <input
                  type="datetime-local"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="w-full rounded-xl border-2 border-input-border bg-input px-5 py-4 text-lg font-bold text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 shadow-inner"
                />
              </div>
            </div>

            {dateEpochResult.error ? (
               <div className="p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger font-bold mt-2 relative z-10 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {dateEpochResult.error}
               </div>
            ) : dateInput ? (
               <div className="flex flex-col gap-5 mt-2 relative z-10">
                  <div className="relative group">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground absolute -top-2.5 left-3 bg-card px-1.5 z-10 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        Timestamp in Seconds
                     </label>
                     <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface text-foreground font-mono text-xl font-bold shadow-sm">
                        <span className="flex items-center gap-2">
                           <span className="text-muted-foreground opacity-50">#</span>
                           {dateEpochResult.sec}
                        </span>
                        <button onClick={() => copyToClipboard(dateEpochResult.sec, 'sec')} className="text-primary hover:bg-primary/10 hover:scale-105 active:scale-95 p-2 rounded-lg transition-all border border-transparent hover:border-primary/20">
                           {copiedField === 'sec' ? <span className="text-success text-xs font-bold font-sans">Copied!</span> : <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>}
                        </button>
                     </div>
                  </div>

                  <div className="relative group mt-1">
                     <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground absolute -top-2.5 left-3 bg-card px-1.5 z-10 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        Timestamp in Milliseconds
                     </label>
                     <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-surface text-foreground font-mono text-lg shadow-sm">
                        <span className="flex items-center gap-2">
                           <span className="text-muted-foreground opacity-50">#</span>
                           {dateEpochResult.ms}
                        </span>
                        <button onClick={() => copyToClipboard(dateEpochResult.ms, 'ms')} className="text-primary hover:bg-primary/10 hover:scale-105 active:scale-95 p-2 rounded-lg transition-all border border-transparent hover:border-primary/20">
                           {copiedField === 'ms' ? <span className="text-success text-xs font-bold font-sans">Copied!</span> : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>}
                        </button>
                     </div>
                  </div>
               </div>
            ) : null}
          </div>

        </div>
      </div>
    </ToolLayout>
  );
}
