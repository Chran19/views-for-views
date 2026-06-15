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
        "Enter your desired Minimum and Maximum values (e.g., 1 to 100, or -50 to 50).",
        "Select exactly how many random numbers you want to generate at once.",
        "Check 'Prevent duplicates' if you are doing a giveaway, raffle, or drawing names from a hat.",
        "Click the large 'Generate Numbers' button.",
        "The numbers will instantly appear in the Results box.",
        "Click 'Copy All' to copy the generated numbers directly to your clipboard.",
      ]}
      features={[
        "Generate random numbers within any custom range (including negatives)",
        "Pick multiple numbers at the same time (up to 10,000 at once)",
        "Option to prevent duplicate numbers for strict raffles and lotteries",
        "Advanced algorithm handles huge number ranges effortlessly",
        "Clean, visual display of results with one-click copy to clipboard",
        "Works 100% offline securely in your browser",
      ]}
      faqs={[
        {
          question: "How does a random number generator work?",
          answer:
            "Our online tool uses the browser's built-in Math.random() algorithm to generate pseudo-random numbers. It takes these mathematical outputs and mathematically scales them to precisely fit between your chosen Minimum and Maximum values.",
        },
        {
          question: "What is the difference between true random and pseudo-random?",
          answer:
            "Pseudo-Random Number Generators (PRNGs), like this tool, use mathematical formulas to produce sequences that appear random. True Random Number Generators (TRNGs) use physical hardware phenomena (like atmospheric noise or radioactive decay) to generate absolute randomness.",
        },
        {
          question: "Are these computer-generated numbers truly random?",
          answer:
            "While they are technically pseudo-random, they are statistically random enough for nearly all casual, everyday uses. This tool is perfect for selecting giveaway winners, playing games, simulating dice rolls, and creating lottery numbers.",
        },
        {
          question: "Can I generate negative random numbers?",
          answer:
            "Yes! You can set the Minimum value to a negative number and the Maximum to a positive number (e.g., -100 to +100). The algorithm will seamlessly generate numbers across the zero threshold.",
        },
        {
          question: "Why do I get an error when preventing duplicates?",
          answer:
            "If you ask the tool to generate 10 unique numbers between 1 and 5, it will throw an error because there are mathematically only 5 possible unique numbers in that range. You must increase your range or decrease your count.",
        },
        {
          question: "Are random number generators secure?",
          answer:
            "Standard web RNGs are great for utilities but are not considered 'Cryptographically Secure' (CSPRNG). If you need to generate high-security passwords, encryption keys, or secure tokens, use our dedicated Password Generator tool instead.",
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
