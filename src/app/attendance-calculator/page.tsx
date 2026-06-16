"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function AttendanceCalculatorPage() {
  const [attended, setAttended] = useState("45");
  const [total, setTotal] = useState("60");
  const [target, setTarget] = useState("75");

  const [currentPercentage, setCurrentPercentage] = useState("0.00");
  const [resultTitle, setResultTitle] = useState("");
  const [resultMessage, setResultMessage] = useState("");
  const [status, setStatus] = useState<"success" | "danger" | "warning" | "neutral">("neutral");

  useEffect(() => {
    const a = parseInt(attended) || 0;
    const t = parseInt(total) || 0;
    const targetPercent = parseFloat(target) || 0;

    if (t === 0 || a > t || a < 0 || targetPercent <= 0 || targetPercent > 100) {
      setCurrentPercentage("0.00");
      setResultTitle("Invalid Input");
      setResultMessage("Please enter valid numbers. Attended classes cannot be greater than total classes.");
      setStatus("neutral");
      return;
    }

    const currentP = (a / t) * 100;
    setCurrentPercentage(currentP.toFixed(2));

    if (currentP >= targetPercent) {
      // Find how many they can miss
      let missed = 0;
      let newTotal = t;
      while (((a) / (newTotal + 1)) * 100 >= targetPercent) {
        missed++;
        newTotal++;
      }
      
      if (missed === 0) {
        setStatus("warning");
        setResultTitle("You're Exactly On Target");
        setResultMessage(`You have exactly ${currentP.toFixed(2)}%. You cannot afford to bunk your next class, or you will drop below ${targetPercent}%.`);
      } else {
        setStatus("success");
        setResultTitle("You Can Bunk!");
        setResultMessage(`You can safely bunk the next ${missed} class${missed > 1 ? "es" : ""} and still maintain ${targetPercent}% attendance.`);
      }
    } else {
      // Find how many they need to attend
      let required = 0;
      let newAttended = a;
      let newTotal = t;
      while (((newAttended) / (newTotal)) * 100 < targetPercent) {
        required++;
        newAttended++;
        newTotal++;
      }
      
      setStatus("danger");
      setResultTitle("You Need To Attend");
      setResultMessage(`You must attend the next ${required} class${required > 1 ? "es" : ""} continuously to hit your target of ${targetPercent}%. Do not bunk!`);
    }
  }, [attended, total, target]);

  const adjustValue = (setter: React.Dispatch<React.SetStateAction<string>>, current: string, amount: number) => {
     const val = (parseInt(current) || 0) + amount;
     if (val >= 0) setter(val.toString());
  };

  const getStatusColor = () => {
     if (status === "success") return "text-success border-success bg-success/10";
     if (status === "danger") return "text-danger border-danger bg-danger/10";
     if (status === "warning") return "text-warning border-warning bg-warning/10";
     return "text-muted-foreground border-border bg-surface";
  };

  const getStrokeColor = () => {
     if (status === "success") return "text-success";
     if (status === "danger") return "text-danger";
     if (status === "warning") return "text-warning";
     return "text-primary";
  };

  return (
    <ToolLayout
      title="Advanced Attendance Calculator"
      description="Find out exactly how many classes you can safely bunk, or how many you must attend to hit your college target percentage (e.g. 75%)."
      slug="attendance-calculator"
      howToUse={[
        "Step 1: Enter the Total number of classes your professor has held so far.",
        "Step 2: Enter the number of classes you have Actually Attended.",
        "Step 3: Enter your university target percentage (75% is standard for most colleges).",
        "Step 4: View the visual progress ring to see your exact current standing.",
        "Step 5: Look at the results box to see exactly how many upcoming classes you can bunk, or must attend to hit your goal."
      ]}
      features={[
        "Bunk Safe Feature: Instantly calculates exactly how many future classes you can safely skip without dropping below your target.",
        "Recovery Mode: Tells you exactly how many consecutive classes you must attend to recover your grade.",
        "Real-Time Progress Ring: Visualizes your current attendance percentage dynamically.",
        "Quick Adjusters: Fast +/- buttons make tweaking values on your phone incredibly easy.",
        "100% Client-Side Privacy: Your attendance records are calculated locally and never stored."
      ]}
      faqs={[
        {
          question: "How does the Bunk calculation work?",
          answer: "The tool uses a simple mathematical loop. It hypothetically adds total classes (meaning you skipped them, so attended stays the same) until your percentage drops below your required target."
        },
        {
          question: "How does the Recovery calculation work?",
          answer: "If you are below your target, the calculator adds a class to both your 'attended' and 'total' counts simultaneously until your percentage finally reaches or crosses your target goal."
        },
        {
          question: "Why is 75% the default?",
          answer: "75% is the mandatory minimum attendance requirement for the vast majority of colleges and universities globally to sit for final exams. You can easily adjust this if your school is stricter."
        }
      ]}
    >
      <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto w-full items-start">
        
        {/* Left Column: Input Form */}
        <div className="flex flex-col gap-6 w-full lg:max-w-md rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
           <h2 className="text-xl font-black text-foreground flex items-center gap-2 mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
              Class Stats
           </h2>

           <div className="flex flex-col gap-6">
              
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Classes Attended</label>
                <div className="flex items-center rounded-xl border border-input-border bg-input shadow-inner overflow-hidden">
                   <button onClick={() => adjustValue(setAttended, attended, -1)} className="px-5 py-4 text-xl font-bold text-muted-foreground hover:bg-surface hover:text-foreground transition-colors">-</button>
                   <input type="number" min="0" value={attended} onChange={(e) => setAttended(e.target.value)} className="w-full bg-transparent text-center text-2xl font-black text-foreground focus:outline-none" />
                   <button onClick={() => adjustValue(setAttended, attended, 1)} className="px-5 py-4 text-xl font-bold text-muted-foreground hover:bg-surface hover:text-foreground transition-colors">+</button>
                </div>
              </div>
              
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Total Classes Held</label>
                <div className="flex items-center rounded-xl border border-input-border bg-input shadow-inner overflow-hidden">
                   <button onClick={() => adjustValue(setTotal, total, -1)} className="px-5 py-4 text-xl font-bold text-muted-foreground hover:bg-surface hover:text-foreground transition-colors">-</button>
                   <input type="number" min="1" value={total} onChange={(e) => setTotal(e.target.value)} className="w-full bg-transparent text-center text-2xl font-black text-foreground focus:outline-none" />
                   <button onClick={() => adjustValue(setTotal, total, 1)} className="px-5 py-4 text-xl font-bold text-muted-foreground hover:bg-surface hover:text-foreground transition-colors">+</button>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-4 border-t border-border">
                <label className="text-[10px] font-bold uppercase tracking-wider text-primary ml-1">Required Target %</label>
                <input type="number" min="1" max="100" value={target} onChange={(e) => setTarget(e.target.value)} className="w-full rounded-xl border border-primary/30 bg-primary/5 px-4 py-4 text-center text-2xl font-black text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>

           </div>
        </div>

        {/* Right Column: Dashboard */}
        <div className="flex flex-col gap-6 flex-1 w-full rounded-3xl border border-border bg-card p-6 md:p-10 shadow-lg relative overflow-hidden">
           
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none"></div>

           <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
              
              {/* Circular Progress */}
              <div className="relative w-48 h-48 sm:w-64 sm:h-64 flex-shrink-0 flex items-center justify-center">
                 <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" className="text-surface border-border" />
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="10" strokeDasharray="283" strokeDashoffset={283 - (283 * Math.min(100, parseFloat(currentPercentage))) / 100} strokeLinecap="round" className={`${getStrokeColor()} transition-all duration-1000 ease-out`} />
                 </svg>
                 <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Current</span>
                    <span className={`text-4xl sm:text-5xl font-black ${getStrokeColor()}`}>{currentPercentage}%</span>
                 </div>
              </div>

              {/* Status Message */}
              <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4 flex-1">
                 <div className={`px-4 py-1.5 rounded-full border text-xs font-black uppercase tracking-widest ${getStatusColor()}`}>
                    {status === "success" ? "Safe Zone" : status === "danger" ? "Danger Zone" : status === "warning" ? "Borderline" : "Status"}
                 </div>
                 
                 <h3 className={`text-3xl sm:text-4xl font-black leading-tight ${
                    status === "success" ? "text-success" : status === "danger" ? "text-danger" : status === "warning" ? "text-warning" : "text-foreground"
                 }`}>
                    {resultTitle}
                 </h3>
                 
                 <p className="text-base sm:text-lg font-medium text-muted-foreground leading-relaxed max-w-sm">
                    {resultMessage}
                 </p>
              </div>

           </div>
        </div>

      </div>
    </ToolLayout>
  );
}
