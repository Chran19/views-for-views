"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

type CalcMode = "whatPercent" | "percentOf" | "increase" | "decrease";

export default function PercentageCalculatorPage() {
  const [mode, setMode] = useState<CalcMode>("percentOf");
  const [valueA, setValueA] = useState("");
  const [valueB, setValueB] = useState("");
  const [result, setResult] = useState<string | null>(null);

  const calculate = () => {
    const a = parseFloat(valueA);
    const b = parseFloat(valueB);
    if (isNaN(a) || isNaN(b)) return;

    let res: number;
    switch (mode) {
      case "percentOf":
        res = (a / 100) * b;
        setResult(`${a}% of ${b} = ${res.toFixed(2)}`);
        break;
      case "whatPercent":
        res = (a / b) * 100;
        setResult(`${a} is ${res.toFixed(2)}% of ${b}`);
        break;
      case "increase":
        res = a + (a * b) / 100;
        setResult(`${a} increased by ${b}% = ${res.toFixed(2)}`);
        break;
      case "decrease":
        res = a - (a * b) / 100;
        setResult(`${a} decreased by ${b}% = ${res.toFixed(2)}`);
        break;
    }
  };

  const modes: { id: CalcMode; label: string; labelA: string; labelB: string }[] =
    [
      {
        id: "percentOf",
        label: "What is X% of Y?",
        labelA: "Percentage (%)",
        labelB: "Number",
      },
      {
        id: "whatPercent",
        label: "X is what % of Y?",
        labelA: "Value",
        labelB: "Total",
      },
      {
        id: "increase",
        label: "Percentage Increase",
        labelA: "Original Number",
        labelB: "Increase (%)",
      },
      {
        id: "decrease",
        label: "Percentage Decrease",
        labelA: "Original Number",
        labelB: "Decrease (%)",
      },
    ];

  const currentMode = modes.find((m) => m.id === mode)!;

  return (
    <ToolLayout
      title="Percentage Calculator"
      description="Calculate percentages easily — find X% of Y, percentage increase/decrease, and more with this free online tool."
      slug="percentage-calculator"
      howToUse={[
        "Select a calculation mode from the tabs above.",
        "Enter the required values in the input fields.",
        "Click 'Calculate' to see the result.",
        "Switch between modes for different percentage calculations.",
      ]}
      features={[
        "Find X% of any number",
        "Calculate what percentage X is of Y",
        "Percentage increase calculation",
        "Percentage decrease calculation",
        "Instant results",
        "Clean and simple interface",
        "Works completely offline",
        "No data sent anywhere",
      ]}
      faqs={[
        {
          question: "How do I calculate a percentage?",
          answer:
            "To find X% of Y, multiply Y by X and divide by 100. For example, 20% of 50 = (50 × 20) / 100 = 10.",
        },
        {
          question: "How do I calculate percentage increase?",
          answer:
            "Percentage increase formula: New Value = Original + (Original × Percentage / 100). For example, 100 increased by 25% = 100 + 25 = 125.",
        },
        {
          question: "How do I find what percentage one number is of another?",
          answer:
            "Divide the part by the whole and multiply by 100. For example, 25 is what % of 200? → (25/200) × 100 = 12.5%.",
        },
        {
          question: "What is the difference between percentage increase and decrease?",
          answer:
            "Percentage increase adds a percentage of the original value, while percentage decrease subtracts it. Both use the original value as the base for calculation.",
        },
      ]}
    >
      {/* Mode Tabs */}
      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setMode(m.id);
              setResult(null);
            }}
            className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              mode === m.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="calc-value-a"
            className="mb-1 block text-sm font-medium text-muted-foreground"
          >
            {currentMode.labelA}
          </label>
          <input
            id="calc-value-a"
            type="number"
            value={valueA}
            onChange={(e) => setValueA(e.target.value)}
            placeholder="Enter value"
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="calc-value-b"
            className="mb-1 block text-sm font-medium text-muted-foreground"
          >
            {currentMode.labelB}
          </label>
          <input
            id="calc-value-b"
            type="number"
            value={valueB}
            onChange={(e) => setValueB(e.target.value)}
            placeholder="Enter value"
            className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>
      </div>

      <button
        onClick={calculate}
        className="mb-6 w-full rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover sm:w-auto"
        id="calculate-percent"
      >
        Calculate
      </button>

      {/* Result */}
      {result && (
        <div className="rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 p-6 text-center">
          <div className="text-sm text-muted-foreground">Result</div>
          <div className="mt-1 text-2xl font-bold text-foreground">
            {result}
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
