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
        "Select the type of calculation you want to perform from the four tabs at the top.",
        "To find a percentage of a number, select 'What is X% of Y?'.",
        "To find the ratio between two numbers, select 'X is what % of Y?'.",
        "To calculate a markup or tax, select 'Percentage Increase'.",
        "To calculate a discount or sale price, select 'Percentage Decrease'.",
        "Enter your numbers into the two input fields.",
        "Click the 'Calculate' button to instantly see the mathematical result highlighted below.",
      ]}
      features={[
        "Four calculation modes: Percentage of, Ratio to Percentage, Increase, and Decrease",
        "Find X% of any number instantly (great for tips and taxes)",
        "Calculate what percentage X is of Y (great for test scores and grades)",
        "Percentage increase calculation (great for profit margins and markups)",
        "Percentage decrease calculation (great for sale discounts and depreciation)",
        "Handles decimals, large numbers, and fractional percentages with precision",
        "Works completely offline - no internet connection required after loading",
        "100% Privacy guaranteed - no data is sent to any server",
      ]}
      faqs={[
        {
          question: "How do I calculate a percentage of a number?",
          answer:
            "To find a percentage of a number, multiply the number by the percentage and then divide by 100. Alternatively, convert the percentage to a decimal (e.g., 20% becomes 0.20) and multiply. For example, 20% of 80 is calculated as 80 × 0.20 = 16.",
        },
        {
          question: "What is the formula for percentage increase or decrease?",
          answer:
            "To calculate a percentage increase/decrease, use the formula: [(New Value - Original Value) / Original Value] × 100. If the result is positive, it's an increase. If it's negative, it's a decrease.",
        },
        {
          question: "How do you find what percentage one number is of another?",
          answer:
            "Divide the part (the smaller number) by the whole (the larger number), and then multiply the result by 100. For example, to find out what percentage 15 is of 60: 15 / 60 = 0.25. Then, 0.25 × 100 = 25%.",
        },
        {
          question: "How do I calculate a tip or discount?",
          answer:
            "To calculate a tip or discount, simply find the percentage of the total. For a 15% tip on a $50 bill, use our 'What is X% of Y?' tool (15% of 50 = 7.5). To find the final price after a 20% discount on a $100 item, use our 'Percentage Decrease' tool (100 decreased by 20% = 80).",
        },
        {
          question: "What exactly is a percentage?",
          answer:
            "A percentage is a number or ratio expressed as a fraction of 100, denoted by the '%' symbol. 'Percent' literally translates to 'per hundred'. So, 50% means 50 per 100, or half.",
        },
        {
          question: "Can I use decimals in the percentage calculator?",
          answer:
            "Yes! Our calculator fully supports decimal values for both the numbers and the percentages. You can easily calculate highly specific figures like 4.25% of 1,299.99.",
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
