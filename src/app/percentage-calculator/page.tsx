"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

type CalcMode = "percentOf" | "whatPercent" | "increase" | "decrease" | "reverse";

interface HistoryItem {
  id: number;
  mode: string;
  result: string;
  formula: string;
}

export default function PercentageCalculatorPage() {
  const [mode, setMode] = useState<CalcMode>("percentOf");
  const [valueA, setValueA] = useState("");
  const [valueB, setValueB] = useState("");
  const [result, setResult] = useState<{ answer: string; formula: string; stepByStep: string } | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const formatNumber = (num: number) => {
     // Format to max 4 decimal places, remove trailing zeros
     return parseFloat(num.toFixed(4)).toString();
  };

  const calculate = () => {
    const a = parseFloat(valueA);
    const b = parseFloat(valueB);
    if (isNaN(a) || isNaN(b)) return;

    let res: number;
    let answerStr = "";
    let formulaStr = "";
    let stepByStepStr = "";

    switch (mode) {
      case "percentOf":
        res = (a / 100) * b;
        answerStr = `${a}% of ${b} = ${formatNumber(res)}`;
        formulaStr = `(${a} / 100) × ${b}`;
        stepByStepStr = `Step 1: Convert percentage to decimal (${a} ÷ 100 = ${a/100})\nStep 2: Multiply by the number (${a/100} × ${b} = ${formatNumber(res)})`;
        break;
      case "whatPercent":
        res = (a / b) * 100;
        answerStr = `${a} is ${formatNumber(res)}% of ${b}`;
        formulaStr = `(${a} / ${b}) × 100`;
        stepByStepStr = `Step 1: Divide the part by the whole (${a} ÷ ${b} = ${formatNumber(a/b)})\nStep 2: Multiply by 100 to get percentage (${formatNumber(a/b)} × 100 = ${formatNumber(res)}%)`;
        break;
      case "increase":
        const inc = (a * b) / 100;
        res = a + inc;
        answerStr = `${a} increased by ${b}% = ${formatNumber(res)}`;
        formulaStr = `${a} + (${a} × (${b}/100))`;
        stepByStepStr = `Step 1: Find ${b}% of ${a} (${a} × ${b/100} = ${formatNumber(inc)})\nStep 2: Add to original number (${a} + ${formatNumber(inc)} = ${formatNumber(res)})`;
        break;
      case "decrease":
        const dec = (a * b) / 100;
        res = a - dec;
        answerStr = `${a} decreased by ${b}% = ${formatNumber(res)}`;
        formulaStr = `${a} - (${a} × (${b}/100))`;
        stepByStepStr = `Step 1: Find ${b}% of ${a} (${a} × ${b/100} = ${formatNumber(dec)})\nStep 2: Subtract from original number (${a} - ${formatNumber(dec)} = ${formatNumber(res)})`;
        break;
      case "reverse":
        res = (a / b) * 100;
        answerStr = `${a} is ${b}% of ${formatNumber(res)}`;
        formulaStr = `(${a} / ${b}) × 100`;
        stepByStepStr = `Step 1: Convert percentage to decimal (${b} ÷ 100 = ${b/100})\nStep 2: Divide the part by the decimal (${a} ÷ ${b/100} = ${formatNumber(res)})`;
        break;
    }

    const newResult = { answer: answerStr, formula: formulaStr, stepByStep: stepByStepStr };
    setResult(newResult);
    
    // Add to history
    setHistory(prev => [{ id: Date.now(), mode: currentMode.label, result: answerStr, formula: formulaStr }, ...prev].slice(0, 10));
  };

  const modes: { id: CalcMode; label: string; labelA: string; labelB: string; icon: string }[] =
    [
      {
        id: "percentOf",
        label: "What is X% of Y?",
        labelA: "Percentage (X%)",
        labelB: "Number (Y)",
        icon: "÷"
      },
      {
        id: "whatPercent",
        label: "X is what % of Y?",
        labelA: "Part (X)",
        labelB: "Whole (Y)",
        icon: "%"
      },
      {
        id: "increase",
        label: "Percentage Increase",
        labelA: "Original Value (X)",
        labelB: "Increase % (Y%)",
        icon: "↑"
      },
      {
        id: "decrease",
        label: "Percentage Decrease",
        labelA: "Original Value (X)",
        labelB: "Decrease % (Y%)",
        icon: "↓"
      },
      {
        id: "reverse",
        label: "X is Y% of what?",
        labelA: "Part Value (X)",
        labelB: "Percentage (Y%)",
        icon: "↺"
      },
    ];

  const currentMode = modes.find((m) => m.id === mode)!;

  const clearHistory = () => {
     setHistory([]);
  };

  return (
    <ToolLayout
      title="Advanced Percentage Calculator"
      description="Perform complex percentage calculations instantly. Includes step-by-step explanations, reverse calculations, and history tracking."
      slug="percentage-calculator"
      howToUse={[
        "Select your desired calculation mode from the grid of options.",
        "To find a tip or tax, use 'What is X% of Y?'.",
        "To calculate a test score or ratio, use 'X is what % of Y?'.",
        "To find a price before a discount was applied, use the 'X is Y% of what?' reverse calculator.",
        "Enter your numbers (decimals are fully supported).",
        "Click Calculate to view the answer, the mathematical formula used, and a step-by-step breakdown.",
      ]}
      features={[
        "5 Advanced Modes: Standard, Ratio, Increase, Decrease, and Reverse Percentage",
        "Educational Step-by-Step Breakdown: Shows exactly how the math was performed",
        "Formula Display: Provides the algebraic equation used for the calculation",
        "History Tracking: Automatically saves your last 10 calculations for easy reference",
        "High Precision: Automatically formats long decimals for clean, readable outputs",
        "100% Client-Side: Lightning fast and totally private with no server calls",
      ]}
      faqs={[
        {
          question: "How do I calculate a percentage of a number?",
          answer: "To find a percentage of a number, convert the percentage to a decimal (e.g., 20% becomes 0.20) and multiply. For example, 20% of 80 is calculated as 80 × 0.20 = 16.",
        },
        {
          question: "What is Reverse Percentage calculation?",
          answer: "Reverse percentage is used when you know the final amount and the percentage, but need to find the original whole. For example, if you know that $50 is 20% of the total price, our 'X is Y% of what?' tool will tell you the total price was $250.",
        },
        {
          question: "What is the formula for percentage increase or decrease?",
          answer: "To calculate a percentage increase/decrease, use the formula: [(New Value - Original Value) / Original Value] × 100. Or, if you know the original value and the percentage change, multiply the original by the decimal form of the percentage and add/subtract it.",
        },
        {
          question: "Can I use decimals in the percentage calculator?",
          answer: "Yes! Our calculator fully supports decimal values for both the numbers and the percentages. You can easily calculate highly specific figures like 4.25% of 1,299.99.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start mb-8">
        
        {/* Main Calculator Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
           <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 border-b border-border pb-2">Calculation Mode</h3>
              
              {/* Mode Selector */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
                {modes.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setMode(m.id);
                      setResult(null);
                      setValueA("");
                      setValueB("");
                    }}
                    className={`flex flex-col items-center justify-center gap-2 rounded-xl p-4 text-center transition-all border ${
                      mode === m.id
                        ? "bg-primary text-primary-foreground border-primary shadow-md scale-[1.02]"
                        : "bg-surface border-border text-muted-foreground hover:bg-muted hover:text-foreground hover:border-muted-foreground/30"
                    }`}
                  >
                    <span className={`text-xl font-black ${mode === m.id ? "text-primary-foreground" : "text-primary"}`}>{m.icon}</span>
                    <span className="text-xs font-bold leading-tight">{m.label}</span>
                  </button>
                ))}
              </div>

              {/* Inputs */}
              <div className="grid gap-6 sm:grid-cols-2 mb-6">
                <div>
                  <label htmlFor="calc-value-a" className="mb-2 block text-sm font-bold text-foreground">
                    {currentMode.labelA}
                  </label>
                  <input
                    id="calc-value-a"
                    type="number"
                    value={valueA}
                    onChange={(e) => setValueA(e.target.value)}
                    placeholder="Enter value..."
                    className="w-full rounded-xl border border-input-border bg-input px-4 py-3.5 text-lg font-mono text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none shadow-inner"
                  />
                </div>
                <div>
                  <label htmlFor="calc-value-b" className="mb-2 block text-sm font-bold text-foreground">
                    {currentMode.labelB}
                  </label>
                  <input
                    id="calc-value-b"
                    type="number"
                    value={valueB}
                    onChange={(e) => setValueB(e.target.value)}
                    placeholder="Enter value..."
                    className="w-full rounded-xl border border-input-border bg-input px-4 py-3.5 text-lg font-mono text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none shadow-inner"
                  />
                </div>
              </div>

              <button
                onClick={calculate}
                disabled={!valueA || !valueB}
                className="w-full rounded-xl bg-primary px-6 py-4 text-sm font-bold tracking-wider text-primary-foreground hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
              >
                CALCULATE RESULT
              </button>
           </div>

           {/* Result Panel */}
           {result && (
             <div className="rounded-xl border border-success/30 bg-success/5 p-6 shadow-sm animate-in fade-in slide-in-from-bottom-4">
               <div className="text-xs font-bold text-success uppercase tracking-wider mb-2">Final Answer</div>
               <div className="text-3xl md:text-4xl font-black text-foreground mb-6">
                 {result.answer.split("=")[0]} = <span className="text-success">{result.answer.split("=")[1]}</span>
               </div>
               
               <div className="grid sm:grid-cols-2 gap-4 border-t border-success/20 pt-4 mt-2">
                  <div>
                     <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Mathematical Formula</div>
                     <code className="bg-surface px-2 py-1 rounded text-sm text-foreground font-mono">{result.formula}</code>
                  </div>
                  <div>
                     <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Step-by-Step Logic</div>
                     <p className="text-sm text-muted-foreground whitespace-pre-line">{result.stepByStep}</p>
                  </div>
               </div>
             </div>
           )}
        </div>

        {/* Sidebar: History */}
        <div className="lg:col-span-4 flex flex-col h-full rounded-xl border border-border bg-card shadow-sm overflow-hidden">
           <div className="p-4 border-b border-border bg-surface flex items-center justify-between">
             <div className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>
               History
             </div>
             {history.length > 0 && (
                <button onClick={clearHistory} className="text-xs text-muted-foreground hover:text-danger font-semibold transition-colors">Clear</button>
             )}
           </div>
           
           <div className="flex-1 p-4 overflow-y-auto bg-input/50 min-h-[300px]">
              {history.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>
                    <p className="text-sm">No calculations yet.</p>
                 </div>
              ) : (
                 <div className="space-y-3">
                    {history.map((item) => (
                       <div key={item.id} className="bg-card border border-border rounded-lg p-3 text-sm animate-in fade-in slide-in-from-right-4">
                          <div className="text-[10px] uppercase font-bold text-primary mb-1">{item.mode}</div>
                          <div className="font-bold text-foreground">{item.result}</div>
                          <div className="text-xs text-muted-foreground mt-1 font-mono bg-surface inline-block px-1.5 rounded">{item.formula}</div>
                       </div>
                    ))}
                 </div>
              )}
           </div>
        </div>

      </div>
    </ToolLayout>
  );
}
