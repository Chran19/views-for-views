"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function ScientificCalculatorPage() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState<{expr: string, res: string}[]>([]);
  const [isRad, setIsRad] = useState(true);
  const [ans, setAns] = useState("");

  const inputRef = useRef<HTMLDivElement>(null);

  const handlePress = (val: string) => {
    setExpression((prev) => prev + val);
  };

  const handleClear = () => {
    setExpression("");
    setResult("");
  };

  const handleDelete = () => {
    setExpression((prev) => prev.slice(0, -1));
  };

  const calculate = () => {
    try {
      if (!expression) return;
      
      let evalStr = expression
        .replace(/π/g, "Math.PI")
        .replace(/e/g, "Math.E")
        .replace(/log\(/g, "Math.log10(")
        .replace(/ln\(/g, "Math.log(")
        .replace(/sqrt\(/g, "Math.sqrt(")
        .replace(/\^/g, "**")
        .replace(/Ans/g, ans || "0");

      // Handle Trig Degree vs Radian
      if (!isRad) {
         // Convert degrees to radians inside trig functions
         evalStr = evalStr
            .replace(/sin\(([^)]+)\)/g, "Math.sin(($1) * Math.PI / 180)")
            .replace(/cos\(([^)]+)\)/g, "Math.cos(($1) * Math.PI / 180)")
            .replace(/tan\(([^)]+)\)/g, "Math.tan(($1) * Math.PI / 180)");
      } else {
         evalStr = evalStr
            .replace(/sin\(/g, "Math.sin(")
            .replace(/cos\(/g, "Math.cos(")
            .replace(/tan\(/g, "Math.tan(");
      }

      // A simple eval, since we are only allowing mathematical inputs and this runs client-side.
      // eslint-disable-next-line no-new-func
      const func = new Function(`return ${evalStr}`);
      const res = func();
      
      if (isNaN(res) || !isFinite(res)) {
        setResult("Error");
      } else {
        const finalRes = String(Math.round(res * 1e10) / 1e10);
        setResult(finalRes);
        setAns(finalRes);
        setHistory(prev => [{expr: expression, res: finalRes}, ...prev].slice(0, 10));
      }
    } catch (e) {
      setResult("Error");
    }
  };

  // Keyboard Support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      const validChars = /^[0-9\+\-\*\/\(\)\.\^]$/;
      
      if (validChars.test(key)) {
        e.preventDefault();
        handlePress(key);
      } else if (key === "Enter" || key === "=") {
        e.preventDefault();
        calculate();
      } else if (key === "Backspace") {
        e.preventDefault();
        handleDelete();
      } else if (key === "Escape") {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expression, isRad, ans]);

  // Scroll to right when expression changes
  useEffect(() => {
    if (inputRef.current) {
       inputRef.current.scrollLeft = inputRef.current.scrollWidth;
    }
  }, [expression]);

  return (
    <ToolLayout
      title="Advanced Scientific Calculator"
      description="A free online scientific calculator featuring real-time evaluation, keyboard support, calculation history, and Degrees/Radians toggling."
      slug="scientific-calculator"
      howToUse={[
        "Step 1: Click the buttons or use your physical keyboard to build an expression.",
        "Step 2: Use advanced functions like sin, cos, tan, log, and ln.",
        "Step 3: Toggle between 'RAD' (Radians) and 'DEG' (Degrees) for trigonometry.",
        "Step 4: Press 'Enter' or the '=' button to calculate.",
        "Step 5: View your previous calculations in the History panel, or click 'Ans' to use the last result."
      ]}
      features={[
        "Full Keyboard Support: Type your equations naturally (0-9, +, -, *, /, ^, Enter, Backspace).",
        "Calculation History: Automatically saves your last 10 equations so you never lose track.",
        "Degrees vs Radians: Toggle trig calculations with a single click.",
        "Prior Answer (Ans): Chain multiple calculations together seamlessly.",
        "100% Client-Side Engine: Fast, private, and works completely offline."
      ]}
      faqs={[
        {
          question: "Can I use my keyboard?",
          answer: "Yes! You can type numbers, operators (+, -, *, /), parentheses, and press Enter to calculate. Backspace and Escape also work for deleting or clearing."
        },
        {
          question: "Is this calculator using degrees or radians?",
          answer: "It supports both! Use the DEG/RAD toggle button at the top left of the keypad to switch modes instantly. Your current mode is highlighted."
        },
        {
          question: "What does the 'Ans' button do?",
          answer: "The 'Ans' button inserts the exact result from your previous calculation into your new equation, allowing you to chain complex operations together without re-typing."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        <div className="grid lg:grid-cols-12 gap-8 w-full">
           
           {/* Left Calculator Body */}
           <div className="lg:col-span-8 flex flex-col gap-6 bg-card p-6 sm:p-8 rounded-[40px] border border-border shadow-2xl h-fit w-full max-w-xl mx-auto relative overflow-hidden">
              {/* Gloss effect overlay */}
              <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-white/5 to-transparent pointer-events-none rounded-t-[40px]"></div>

              {/* Screen */}
              <div className="rounded-3xl border-2 border-border bg-[#0f172a] p-6 text-right overflow-hidden flex flex-col justify-end min-h-[160px] shadow-inner relative">
                <div 
                  ref={inputRef}
                  className="text-muted-foreground text-lg sm:text-2xl font-mono tracking-widest mb-2 min-h-[30px] overflow-x-auto whitespace-nowrap scrollbar-hide text-opacity-80"
                >
                  {expression || "\u00A0"}
                </div>
                <div className="text-5xl sm:text-6xl font-black text-white font-mono overflow-x-auto whitespace-nowrap scrollbar-hide tracking-wider">
                  {result || "\u00A0"}
                </div>
              </div>

              {/* Toggles & Functions */}
              <div className="flex justify-between items-center px-2">
                 <div className="flex bg-input rounded-xl p-1 border border-border">
                    <button 
                       onClick={() => setIsRad(true)}
                       className={`px-4 py-1.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${isRad ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                       Rad
                    </button>
                    <button 
                       onClick={() => setIsRad(false)}
                       className={`px-4 py-1.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${!isRad ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                       Deg
                    </button>
                 </div>
                 <div className="flex gap-2">
                    <button onClick={() => handlePress("Ans")} className="px-4 py-2 bg-surface hover:bg-muted text-foreground text-xs font-black uppercase tracking-widest rounded-xl border border-border transition-colors">Ans</button>
                 </div>
              </div>

              {/* Keypad Grid */}
              <div className="grid grid-cols-5 gap-3 sm:gap-4">
                 {/* Row 1 */}
                 <button onClick={() => handlePress("sin(")} className="bg-surface hover:bg-muted text-foreground font-bold rounded-2xl py-4 transition-all shadow-sm border border-border/50 text-sm active:scale-95">sin</button>
                 <button onClick={() => handlePress("cos(")} className="bg-surface hover:bg-muted text-foreground font-bold rounded-2xl py-4 transition-all shadow-sm border border-border/50 text-sm active:scale-95">cos</button>
                 <button onClick={() => handlePress("tan(")} className="bg-surface hover:bg-muted text-foreground font-bold rounded-2xl py-4 transition-all shadow-sm border border-border/50 text-sm active:scale-95">tan</button>
                 <button onClick={() => handlePress("log(")} className="bg-surface hover:bg-muted text-foreground font-bold rounded-2xl py-4 transition-all shadow-sm border border-border/50 text-sm active:scale-95">log</button>
                 <button onClick={() => handlePress("ln(")} className="bg-surface hover:bg-muted text-foreground font-bold rounded-2xl py-4 transition-all shadow-sm border border-border/50 text-sm active:scale-95">ln</button>

                 {/* Row 2 */}
                 <button onClick={() => handlePress("(")} className="bg-surface hover:bg-muted text-foreground font-bold rounded-2xl py-4 transition-all shadow-sm border border-border/50 text-base active:scale-95">(</button>
                 <button onClick={() => handlePress(")")} className="bg-surface hover:bg-muted text-foreground font-bold rounded-2xl py-4 transition-all shadow-sm border border-border/50 text-base active:scale-95">)</button>
                 <button onClick={() => handlePress("sqrt(")} className="bg-surface hover:bg-muted text-foreground font-bold rounded-2xl py-4 transition-all shadow-sm border border-border/50 text-sm active:scale-95">sqrt</button>
                 <button onClick={handleClear} className="bg-danger/10 hover:bg-danger/20 text-danger font-black rounded-2xl py-4 transition-all shadow-sm border border-danger/20 text-sm active:scale-95">AC</button>
                 <button onClick={handleDelete} className="bg-danger/10 hover:bg-danger/20 text-danger font-black rounded-2xl py-4 transition-all shadow-sm border border-danger/20 text-sm flex items-center justify-center active:scale-95">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><line x1="18" x2="12" y1="9" y2="15"/><line x1="12" x2="18" y1="9" y2="15"/></svg>
                 </button>

                 {/* Row 3 */}
                 <button onClick={() => handlePress("7")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">7</button>
                 <button onClick={() => handlePress("8")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">8</button>
                 <button onClick={() => handlePress("9")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">9</button>
                 <button onClick={() => handlePress("π")} className="bg-surface hover:bg-muted text-primary font-bold text-lg rounded-2xl py-4 transition-all shadow-sm border border-border/50 active:scale-95">π</button>
                 <button onClick={() => handlePress("/")} className="bg-[#0ea5e9]/10 hover:bg-[#0ea5e9]/20 text-[#0ea5e9] font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-[#0ea5e9]/20 active:scale-95">÷</button>

                 {/* Row 4 */}
                 <button onClick={() => handlePress("4")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">4</button>
                 <button onClick={() => handlePress("5")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">5</button>
                 <button onClick={() => handlePress("6")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">6</button>
                 <button onClick={() => handlePress("e")} className="bg-surface hover:bg-muted text-primary font-bold text-lg rounded-2xl py-4 transition-all shadow-sm border border-border/50 active:scale-95">e</button>
                 <button onClick={() => handlePress("*")} className="bg-[#0ea5e9]/10 hover:bg-[#0ea5e9]/20 text-[#0ea5e9] font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-[#0ea5e9]/20 active:scale-95">×</button>

                 {/* Row 5 */}
                 <button onClick={() => handlePress("1")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">1</button>
                 <button onClick={() => handlePress("2")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">2</button>
                 <button onClick={() => handlePress("3")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">3</button>
                 <button onClick={() => handlePress("^")} className="bg-surface hover:bg-muted text-primary font-bold text-lg rounded-2xl py-4 transition-all shadow-sm border border-border/50 active:scale-95">^</button>
                 <button onClick={() => handlePress("-")} className="bg-[#0ea5e9]/10 hover:bg-[#0ea5e9]/20 text-[#0ea5e9] font-black text-2xl rounded-2xl py-4 transition-all shadow-sm border border-[#0ea5e9]/20 active:scale-95">-</button>

                 {/* Row 6 */}
                 <button onClick={() => handlePress("0")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">0</button>
                 <button onClick={() => handlePress(".")} className="bg-input hover:bg-surface text-foreground font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-border active:scale-95">.</button>
                 <button onClick={calculate} className="col-span-2 bg-primary hover:bg-primary-hover text-white font-black text-2xl rounded-2xl py-4 transition-all shadow-lg active:scale-95">=</button>
                 <button onClick={() => handlePress("+")} className="bg-[#0ea5e9]/10 hover:bg-[#0ea5e9]/20 text-[#0ea5e9] font-black text-xl rounded-2xl py-4 transition-all shadow-sm border border-[#0ea5e9]/20 active:scale-95">+</button>
              </div>
           </div>

           {/* Right History Panel */}
           <div className="lg:col-span-4 flex flex-col gap-4">
              <h3 className="text-xl font-black text-foreground flex items-center gap-2 mb-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                 Calculation History
              </h3>
              <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col gap-4 flex-1 h-[600px] overflow-auto">
                 {history.length > 0 ? (
                    history.map((h, i) => (
                       <div key={i} className="flex flex-col gap-1 p-4 bg-surface rounded-2xl border border-border animate-in slide-in-from-right-4 duration-300">
                          <span className="text-muted-foreground font-mono text-sm break-all">{h.expr} =</span>
                          <span className="text-foreground font-black text-xl font-mono">{h.res}</span>
                       </div>
                    ))
                 ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center gap-3 opacity-50">
                       <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                       <span className="font-bold">No History</span>
                       <span className="text-xs">Your previous calculations will appear here.</span>
                    </div>
                 )}
              </div>
              {history.length > 0 && (
                 <button onClick={() => setHistory([])} className="w-full bg-surface hover:bg-muted text-muted-foreground hover:text-danger font-bold text-xs uppercase tracking-widest py-3 rounded-2xl transition-colors border border-border">
                    Clear History
                 </button>
              )}
           </div>

        </div>

      </div>
    </ToolLayout>
  );
}
