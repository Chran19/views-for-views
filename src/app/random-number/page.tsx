"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

type SortOrder = "none" | "asc" | "desc";

export default function RandomNumberPage() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(1);
  const [noDuplicates, setNoDuplicates] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>("none");
  
  const [results, setResults] = useState<number[]>([]);
  const [history, setHistory] = useState<{ id: string; nums: number[] }[]>([]);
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

    let newResults: number[] = [];
    
    if (noDuplicates) {
      const range = max - min + 1;
      if (range <= 100000) {
        const pool = Array.from({ length: range }, (_, i) => i + min);
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        newResults.push(...pool.slice(0, count));
      } else {
        const picked = new Set<number>();
        while (picked.size < count) {
          picked.add(Math.floor(Math.random() * range) + min);
        }
        newResults.push(...Array.from(picked));
      }
    } else {
      const range = max - min + 1;
      for (let i = 0; i < count; i++) {
        newResults.push(Math.floor(Math.random() * range) + min);
      }
    }

    if (sortOrder === "asc") newResults.sort((a, b) => a - b);
    if (sortOrder === "desc") newResults.sort((a, b) => b - a);

    setResults(newResults);
    
    setHistory(prev => {
      const newHist = [{ id: new Date().toISOString(), nums: newResults }, ...prev];
      return newHist.slice(0, 5); // Keep last 5
    });
  };

  const handleCopy = async (numsToCopy: number[] = results) => {
    if (numsToCopy.length === 0) return;
    await navigator.clipboard.writeText(numsToCopy.join(", "));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (results.length === 0) return;
    const csvContent = results.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `random-numbers-${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate stats
  const sum = results.reduce((a, b) => a + b, 0);
  const average = results.length > 0 ? sum / results.length : 0;
  const minResult = results.length > 0 ? Math.min(...results) : 0;
  const maxResult = results.length > 0 ? Math.max(...results) : 0;

  return (
    <ToolLayout
      title="Advanced Random Number Generator"
      description="Generate true random numbers instantly. Set custom limits, prevent duplicates, sort results automatically, and export to CSV."
      slug="random-number"
      howToUse={[
        "Enter your desired Minimum and Maximum values (e.g., 1 to 100, or -50 to 50).",
        "Select exactly how many random numbers you want to generate at once.",
        "Check 'Prevent duplicates' if you are doing a giveaway, raffle, or drawing names.",
        "Choose an automatic sorting option (Ascending, Descending, or Random Order).",
        "Click the large 'Generate Numbers' button.",
        "Use the Export buttons to Copy to clipboard or Download as a CSV file.",
      ]}
      features={[
        "Generate random numbers within any custom range (including negatives)",
        "Pick multiple numbers at the same time (up to 10,000 at once)",
        "Option to prevent duplicate numbers for strict raffles and lotteries",
        "Automatic sorting capabilities (Ascending or Descending)",
        "Live statistical analysis of your generated numbers (Sum, Average, Min, Max)",
        "Download results directly as a CSV file for Excel/Sheets",
        "Local generation history saves your last 5 draws automatically",
        "Works 100% offline securely in your browser",
      ]}
      faqs={[
        {
          question: "How does a random number generator work?",
          answer:
            "Our online tool uses the browser's built-in pseudo-random number generator algorithm. It takes these mathematical outputs and securely scales them to precisely fit between your chosen Minimum and Maximum values.",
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
            "Standard web RNGs are great for utilities, statistics, and games but are not considered 'Cryptographically Secure' (CSPRNG). If you need to generate high-security passwords, use our dedicated Password Generator tool instead.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Controls */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
             <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">Configuration</h3>
             
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-muted-foreground">Minimum</label>
                <input
                  type="number"
                  value={min}
                  onChange={(e) => setMin(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-muted-foreground">Maximum</label>
                <input
                  type="number"
                  value={max}
                  onChange={(e) => setMax(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-muted-foreground">Count (How many?)</label>
              <input
                type="number"
                min={1}
                max={10000}
                value={count}
                onChange={(e) => setCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-muted-foreground">Sorting Options</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className="w-full rounded-lg border border-input-border bg-input px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="none">Original (Random)</option>
                <option value="asc">Ascending (Low to High)</option>
                <option value="desc">Descending (High to Low)</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-surface p-3 transition-colors hover:bg-muted">
              <input
                type="checkbox"
                checked={noDuplicates}
                onChange={(e) => setNoDuplicates(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm font-medium text-foreground">Prevent duplicates</span>
            </label>

            {error && (
               <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-sm text-danger flex items-start gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
                 <span>{error}</span>
               </div>
            )}

            <button
              onClick={generate}
              className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-bold tracking-wide text-primary-foreground hover:bg-primary-hover shadow-sm"
            >
              Generate Numbers
            </button>
          </div>

          {/* History */}
          {history.length > 1 && (
             <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
               <div className="p-3 bg-surface border-b border-border flex justify-between items-center">
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Recent Rolls</h3>
                  <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Last 5</span>
               </div>
               <div className="p-2 space-y-1">
                 {history.slice(1).map((h) => (
                   <div key={h.id} className="flex justify-between items-center p-2 rounded-lg hover:bg-muted text-sm group">
                     <div className="truncate pr-4 font-mono text-muted-foreground">
                        {h.nums.length > 3 ? `${h.nums.slice(0,3).join(", ")} ...` : h.nums.join(", ")}
                     </div>
                     <button onClick={() => handleCopy(h.nums)} className="opacity-0 group-hover:opacity-100 text-xs text-primary font-medium">Copy</button>
                   </div>
                 ))}
               </div>
             </div>
          )}
        </div>

        {/* Output */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-6">
          <div className="flex-1 rounded-xl border border-border bg-card p-6 shadow-sm flex flex-col">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><path d="M12 8h.01"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/><path d="M12 16h.01"/></svg>
                 Results
              </h3>
              {results.length > 0 && (
                <div className="flex gap-2">
                   <button
                    onClick={() => handleCopy()}
                    className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors"
                  >
                    {copied ? "Copied!" : "Copy All"}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-muted-hover transition-colors"
                    title="Download CSV"
                  >
                    CSV
                  </button>
                </div>
              )}
            </div>
            
            <div className="flex flex-1 content-start items-center justify-center flex-wrap gap-4 min-h-[300px]">
              {results.length === 0 ? (
                <div className="text-center">
                   <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                   </div>
                   <p className="text-muted-foreground font-medium">Click "Generate Numbers" to begin</p>
                </div>
              ) : results.length === 1 ? (
                <span className="text-[120px] font-black text-primary leading-none tracking-tighter drop-shadow-sm">{results[0]}</span>
              ) : (
                <div className="flex flex-wrap gap-3 justify-center w-full max-h-[500px] overflow-y-auto p-2 scrollbar-thin">
                  {results.map((num, i) => (
                    <div
                      key={i}
                      className="flex h-14 min-w-[3.5rem] items-center justify-center rounded-xl border border-border bg-surface px-4 text-xl font-bold text-foreground shadow-sm"
                    >
                      {num}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Statistical Analysis (Only show if > 1 result) */}
          {results.length > 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
               <div className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                  <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Sum</div>
                  <div className="text-2xl font-bold text-foreground">{sum.toLocaleString()}</div>
               </div>
               <div className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                  <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Average</div>
                  <div className="text-2xl font-bold text-foreground">{Number.isInteger(average) ? average : average.toFixed(2)}</div>
               </div>
               <div className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                  <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Min</div>
                  <div className="text-2xl font-bold text-foreground">{minResult.toLocaleString()}</div>
               </div>
               <div className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                  <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Max</div>
                  <div className="text-2xl font-bold text-foreground">{maxResult.toLocaleString()}</div>
               </div>
            </div>
          )}
        </div>

      </div>
    </ToolLayout>
  );
}
