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
        setResultMessage(`You have exactly ${currentP.toFixed(2)}%. You cannot afford to miss your next class, or you will drop below ${targetPercent}%.`);
      } else {
        setStatus("success");
        setResultTitle("You Can Relax!");
        setResultMessage(`You can afford to skip the next ${missed} class${missed > 1 ? "es" : ""} and still maintain ${targetPercent}% attendance.`);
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
      setResultTitle("You Need To Attend Classes");
      setResultMessage(`You must attend the next ${required} class${required > 1 ? "es" : ""} continuously to hit your target of ${targetPercent}%.`);
    }
  }, [attended, total, target]);

  return (
    <ToolLayout
      title="Attendance Calculator"
      description="Find out exactly how many classes you can skip or need to attend to hit your college target percentage (e.g. 75%)."
      slug="attendance-calculator"
      howToUse={[
        "Step 1: Enter the total number of classes your professor has held so far.",
        "Step 2: Enter the number of classes you have actually attended.",
        "Step 3: Enter your university or personal target percentage (default is 75%).",
        "Step 4: The calculator will instantly display your current attendance percentage.",
        "Step 5: Look at the results box to see exactly how many upcoming classes you can skip or must attend to hit your goal."
      ]}
      features={[
        "Calculates your exact current attendance percentage in real-time",
        "Automatically computes how many future classes you can safely skip",
        "Tells you exactly how many consecutive classes you must attend to recover your grade",
        "Customizable target percentage to fit any school's specific rules",
        "Beautiful, color-coded results let you instantly know your standing",
        "100% private processing - no data is sent to a server or tracked"
      ]}
      faqs={[
        {
          question: "How does the skip calculation work?",
          answer: "The tool uses a simple mathematical loop. It hypothetically adds total classes (meaning you skipped them, so attended stays the same) until your percentage drops below your required target.",
        },
        {
          question: "How does the 'need to attend' calculation work?",
          answer: "If you are below your target, the calculator adds a class to both your 'attended' and 'total' counts simultaneously until your percentage finally reaches or crosses your target goal.",
        },
        {
          question: "Why is 75% the default?",
          answer: "75% is the mandatory minimum attendance requirement for the vast majority of colleges and universities globally to sit for final exams. You can easily change this to 80% or 90% if your school is stricter.",
        },
        {
          question: "Is this tool accurate?",
          answer: "Yes, it is perfectly mathematically accurate. However, always verify with your actual college portal, as professors sometimes cancel classes or mark 'half-attendance' which can slightly alter official university numbers.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-2xl mx-auto w-full">
        {/* Input Form */}
        <div className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6 shadow-sm">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">Classes Attended</label>
              <input
                type="number"
                min="0"
                value={attended}
                onChange={(e) => setAttended(e.target.value)}
                className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-lg font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">Total Classes Held</label>
              <input
                type="number"
                min="1"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-lg font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">Target %</label>
              <input
                type="number"
                min="1"
                max="100"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-lg font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
          </div>
        </div>

        {/* Results Box */}
        <div className={`flex flex-col items-center justify-center text-center p-8 rounded-2xl border-2 transition-colors ${
          status === "success" 
            ? "border-success/30 bg-success/5 text-success" 
            : status === "danger"
              ? "border-danger/30 bg-danger/5 text-danger"
              : status === "warning"
                ? "border-warning/30 bg-warning/5 text-warning"
                : "border-border bg-input text-foreground"
        }`}>
          <div className="text-sm font-bold uppercase tracking-widest opacity-80 mb-2">
            Current Attendance
          </div>
          <div className={`text-6xl sm:text-7xl font-black mb-6 ${
            status === "success" ? "text-success" : status === "danger" ? "text-danger" : status === "warning" ? "text-warning" : "text-foreground"
          }`}>
            {currentPercentage}%
          </div>
          
          <div className="h-px w-full max-w-[200px] bg-current opacity-20 mb-6"></div>

          <h3 className={`text-xl font-bold mb-2 ${
            status === "success" ? "text-success" : status === "danger" ? "text-danger" : status === "warning" ? "text-warning" : "text-foreground"
          }`}>
            {resultTitle}
          </h3>
          <p className="text-base font-medium opacity-90 max-w-md">
            {resultMessage}
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}
