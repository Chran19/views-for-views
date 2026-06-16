"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function ScientificCalculatorPage() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");

  const handlePress = (val: string) => {
    setExpression((prev) => prev + val);
    setResult("");
  };

  const handleClear = () => {
    setExpression("");
    setResult("");
  };

  const handleDelete = () => {
    setExpression((prev) => prev.slice(0, -1));
    setResult("");
  };

  const calculate = () => {
    try {
      if (!expression) return;
      
      let evalStr = expression
        .replace(/π/g, "Math.PI")
        .replace(/e/g, "Math.E")
        .replace(/sin\(/g, "Math.sin(")
        .replace(/cos\(/g, "Math.cos(")
        .replace(/tan\(/g, "Math.tan(")
        .replace(/log\(/g, "Math.log10(")
        .replace(/ln\(/g, "Math.log(")
        .replace(/sqrt\(/g, "Math.sqrt(")
        .replace(/\^/g, "**");

      // A simple eval, since we are only allowing mathematical inputs and this runs client-side.
      // eslint-disable-next-line no-new-func
      const func = new Function(`return ${evalStr}`);
      const res = func();
      
      if (isNaN(res) || !isFinite(res)) {
        setResult("Error");
      } else {
        // Round to 10 decimal places to avoid floating point issues like 0.1+0.2=0.30000000000000004
        setResult(String(Math.round(res * 1e10) / 1e10));
      }
    } catch (e) {
      setResult("Error");
    }
  };

  const buttons = [
    { label: "sin", value: "sin(" },
    { label: "cos", value: "cos(" },
    { label: "tan", value: "tan(" },
    { label: "log", value: "log(" },
    { label: "ln", value: "ln(" },
    
    { label: "(", value: "(" },
    { label: ")", value: ")" },
    { label: "sqrt", value: "sqrt(" },
    { label: "C", value: "C", isAction: true },
    { label: "DEL", value: "DEL", isAction: true },
    
    { label: "7", value: "7", isNum: true },
    { label: "8", value: "8", isNum: true },
    { label: "9", value: "9", isNum: true },
    { label: "π", value: "π" },
    { label: "/", value: "/" },
    
    { label: "4", value: "4", isNum: true },
    { label: "5", value: "5", isNum: true },
    { label: "6", value: "6", isNum: true },
    { label: "e", value: "e" },
    { label: "*", value: "*" },
    
    { label: "1", value: "1", isNum: true },
    { label: "2", value: "2", isNum: true },
    { label: "3", value: "3", isNum: true },
    { label: "^", value: "^" },
    { label: "-", value: "-" },
    
    { label: "0", value: "0", isNum: true },
    { label: ".", value: ".", isNum: true },
    { label: "=", value: "=", isAction: true, isEquals: true },
    { label: "+", value: "+" },
  ];

  return (
    <ToolLayout
      title="Scientific Calculator"
      description="A free online scientific calculator with advanced mathematical functions including trigonometry, logarithms, and exponents."
      slug="scientific-calculator"
      howToUse={[
        "Click the buttons to build your mathematical expression.",
        "Use advanced functions like sin, cos, tan, log, and ln.",
        "Use parentheses to group parts of your equation.",
        "Click the '=' button to evaluate the expression.",
      ]}
      features={[
        "Basic arithmetic operations (+, -, *, /)",
        "Trigonometric functions (sin, cos, tan)",
        "Logarithmic functions (log base 10, natural log ln)",
        "Exponents (^) and Square Roots (sqrt)",
        "Constants (π, e)",
        "Works offline and is completely free",
      ]}
      faqs={[
        {
          question: "Is this calculator using degrees or radians?",
          answer: "Currently, all trigonometric functions (sin, cos, tan) in this calculator expect input in radians.",
        },
        {
          question: "What does the 'ln' button do?",
          answer: "The 'ln' button calculates the natural logarithm (base e) of a number, while the 'log' button calculates the common logarithm (base 10).",
        }
      ]}
    >
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-sm">
        {/* Screen */}
        <div className="mb-6 rounded-xl border border-input-border bg-input p-4 text-right overflow-hidden flex flex-col justify-end min-h-[100px]">
          <div className="text-muted-foreground text-sm tracking-widest mb-1 min-h-[20px] overflow-hidden whitespace-nowrap break-normal scrollbar-hide">
            {expression || "\u00A0"}
          </div>
          <div className="text-4xl font-bold text-foreground overflow-x-auto whitespace-nowrap scrollbar-hide">
            {result || "\u00A0"}
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {buttons.map((btn, i) => {
            let btnClass = "rounded-xl py-3 text-sm sm:text-base font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 ";
            
            if (btn.isEquals) {
              btnClass += "col-span-2 bg-primary text-primary-foreground hover:bg-primary-hover";
            } else if (btn.isAction) {
              btnClass += "bg-destructive/10 text-destructive hover:bg-destructive/20";
            } else if (btn.isNum) {
              btnClass += "bg-muted text-foreground hover:bg-muted-hover border border-border/50";
            } else {
              btnClass += "bg-accent/10 text-accent hover:bg-accent/20";
            }

            return (
              <button
                key={i}
                className={btnClass}
                onClick={() => {
                  if (btn.value === "C") handleClear();
                  else if (btn.value === "DEL") handleDelete();
                  else if (btn.value === "=") calculate();
                  else handlePress(btn.value);
                }}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>
    </ToolLayout>
  );
}
