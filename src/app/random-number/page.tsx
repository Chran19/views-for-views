"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function RandomNumberPage() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(1);
  const [noDuplicates, setNoDuplicates] = useState(false);
  const [results, setResults] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = () => {
    setError("");
    
    if (min >= max) {
      setError("Maximum must be greater than Minimum.");
      return;
    }
    
    if (noDuplicates && count > (max - min + 1)) {
      setError(`Cannot generate ${count} unique numbers between ${min} and ${max}.`);
      return;
    }

    const newResults: number[] = [];
    
    if (noDuplicates) {
      // For no duplicates, we can generate a pool and shuffle, or pick with rejection
      // If the range is small, generating an array and shuffling is fine.
      // If the range is huge, picking with a Set is better.
      const range = max - min + 1;
      if (range <= 100000) {
        // Pool method for reasonable ranges
        const pool = Array.from({ length: range }, (_, i) => i + min);
        // Fisher-Yates shuffle
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        newResults.push(...pool.slice(0, count));
      } else {
        // Set method for huge ranges
        const picked = new Set<number>();
        while (picked.size < count) {
          picked.add(Math.floor(Math.random() * range) + min);
        }
        newResults.push(...Array.from(picked));
      }
    } else {
      // With duplicates allowed
      const range = max - min + 1;
      for (let i = 0; i < count; i++) {
        newResults.push(Math.floor(Math.random() * range) + min);
      }
    }

    setResults(newResults);
  };

  const handleCopy = async () => {
    if (results.length === 0) return;
    await navigator.clipboard.writeText(results.join(", "));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Random Number Generator"
      description="Generate random numbers instantly. Set your minimum and maximum limits, pick multiple numbers at once, and optionally prevent duplicates."
      slug="random-number"
      howToUse={[
        "Enter your desired Minimum and Maximum values (e.g., 1 to 100).",
        "Select how many numbers you want to generate at once.",
        "Check 'Prevent duplicates' if you are doing a giveaway or raffle.",
        "Click 'Generate Numbers' to see your results instantly.",
      ]}
      features={[
        "Generate numbers within any custom range",
        "Pick multiple numbers at the same time",
        "Option to prevent duplicate numbers (unique results)",
        "Handles huge number ranges effortlessly",
        "One-click copy to clipboard",
        "Works 100% offline securely in your browser",
      ]}
      faqs={[
        {
          question: "Are these numbers truly random?",
          answer:
            "This tool uses the browser's built-in Math.random() function, which provides pseudo-random numbers that are statistically random enough for nearly all casual uses like giveaways, games, and lotteries.",
        },
        {
          question: "Can I generate negative random numbers?",
          answer:
            "Yes! You can set the Minimum value to a negative number (e.g., -100 to 100).",
        },
        {
          question: "Why do I get an error when preventing duplicates?",
          answer:
            "If you ask for 10 unique numbers between 1 and 5, the tool will show an error because there are only 5 possible unique numbers in that range.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 md:flex-row">
        {/* Controls */}
        <div className="w-full md:w-64 shrink-0 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-muted-foreground">
                Minimum
              </label>
              <input
                type="number"
                value={min}
                onChange={(e) => setMin(parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-input-border bg-input px-3 py-2 text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-muted-foreground">
                Maximum
              </label>
              <input
                type="number"
                value={max}
                onChange={(e) => setMax(parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-input-border bg-input px-3 py-2 text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-muted-foreground">
              How many numbers?
            </label>
            <input
              type="number"
              min={1}
              max={10000}
              value={count}
              onChange={(e) => setCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full rounded-xl border border-input-border bg-input px-3 py-2 text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface p-3 transition-colors hover:bg-muted">
            <input
              type="checkbox"
              checked={noDuplicates}
              onChange={(e) => setNoDuplicates(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-sm font-medium text-foreground">Prevent duplicates</span>
          </label>

          {error && <p className="text-sm text-danger">{error}</p>}

          <button
            onClick={generate}
            className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Generate Numbers
          </button>
        </div>

        {/* Output */}
        <div className="flex-1 rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Results</h3>
            {results.length > 0 && (
              <button
                onClick={handleCopy}
                className="rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-border hover:text-foreground"
              >
                {copied ? "Copied!" : "Copy All"}
              </button>
            )}
          </div>
          
          <div className="flex min-h-[200px] flex-wrap content-start items-center justify-center gap-3">
            {results.length === 0 ? (
              <span className="text-muted-foreground">Click generate to start</span>
            ) : results.length === 1 ? (
              <span className="text-6xl font-bold text-primary">{results[0]}</span>
            ) : (
              results.map((num, i) => (
                <div
                  key={i}
                  className="flex h-12 min-w-[3rem] items-center justify-center rounded-lg border border-border bg-surface px-3 text-lg font-bold text-foreground"
                >
                  {num}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
