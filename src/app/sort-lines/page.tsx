"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function SortLinesPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [naturalSort, setNaturalSort] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);

  const handleProcess = () => {
    if (!input) {
      setOutput("");
      return;
    }

    let lines = input.split(/\r?\n/);

    if (removeEmpty) {
      lines = lines.filter(line => line.trim() !== "");
    }

    lines.sort((a, b) => {
      let valA = a;
      let valB = b;

      if (!caseSensitive) {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      let comparison = 0;
      if (naturalSort) {
        comparison = valA.localeCompare(valB, undefined, { numeric: true, sensitivity: caseSensitive ? 'variant' : 'base' });
      } else {
        if (valA < valB) comparison = -1;
        if (valA > valB) comparison = 1;
      }

      return order === "asc" ? comparison : -comparison;
    });

    setOutput(lines.join("\n"));
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Sort Lines Alphabetically"
      description="Easily sort lists of text alphabetically or numerically (A-Z or Z-A). Supports natural number sorting and case-insensitivity."
      slug="sort-lines"
      howToUse={[
        "Paste your unordered list of text or data into the 'Original Text' box.",
        "Select your sorting direction: 'A-Z (Asc)' for ascending, or 'Z-A (Desc)' for descending.",
        "Configure advanced rules like Natural Sorting, Case Sensitivity, or Removing Empty Lines.",
        "Click the 'Sort Lines' button.",
        "Your neatly organized list will instantly appear in the 'Sorted Text' output box.",
        "Click 'Copy Result' to easily grab the formatted text.",
      ]}
      features={[
        "Instantly alphabetize massive lists of text (A-Z or Z-A)",
        "Advanced 'Natural Sorting' algorithm handles complex number strings logically",
        "Option for strict case-sensitive sorting (grouping capitals before lowercase)",
        "Automatically strips blank or empty lines during the sorting process",
        "Works flawlessly for developers sorting CSS properties or config files",
        "100% secure client-side execution—your data is never uploaded to a server",
      ]}
      faqs={[
        {
          question: "How do I sort a list alphabetically online?",
          answer:
            "Simply paste your unordered list into the input box and click 'Sort Lines'. The tool will automatically reorganize every line into strict alphabetical order (A to Z). You can also click 'Z-A' to reverse the alphabetization.",
        },
        {
          question: "What is the difference between standard sorting and Natural Sorting?",
          answer:
            "Standard computer sorting goes character-by-character. Because '1' comes before '2', a computer will incorrectly sort 'File 10' before 'File 2'. Natural Sorting intelligently reads the whole number, correctly organizing them as 'File 2', then 'File 10'.",
        },
        {
          question: "How does Case Sensitivity affect alphabetical sorting?",
          answer:
            "By default (case-insensitive), 'apple' and 'Apple' are treated equally. If you enable Case Sensitivity, the tool uses strict ASCII/Unicode values, meaning all uppercase letters (A-Z) will be sorted and grouped before any lowercase letters (a-z).",
        },
        {
          question: "Does sorting a list alphabetically remove duplicates?",
          answer:
            "No, this specific tool only changes the order of the lines. If you have three lines that say 'Apple', they will simply be grouped together. If you want to delete repeats, use our 'Remove Duplicate Lines' tool instead.",
        },
        {
          question: "Is this tool safe for sensitive office data?",
          answer:
            "Yes! This tool is entirely browser-based. All text sorting is executed locally on your computer's CPU. Your data is completely private and is never uploaded, stored, or processed on an external server.",
        },
      ]}
    >
      <div className="flex flex-col gap-6">
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4">
          <div className="flex rounded-lg border border-border bg-input p-1">
            <button
              onClick={() => setOrder("asc")}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                order === "asc" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              A-Z (Asc)
            </button>
            <button
              onClick={() => setOrder("desc")}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                order === "desc" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Z-A (Desc)
            </button>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={naturalSort}
                onChange={(e) => setNaturalSort(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm font-medium text-foreground" title="Sorts Item 2 before Item 10">Natural Sort</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm font-medium text-foreground">Case sensitive</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={removeEmpty}
                onChange={(e) => setRemoveEmpty(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span className="text-sm font-medium text-foreground">Remove empty</span>
            </label>
          </div>
        </div>

        {/* Input & Output Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Input */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Original Text</label>
              <button
                onClick={() => { setInput(""); setOutput(""); }}
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your lines of text here..."
              className="min-h-[300px] w-full resize-y rounded-xl border border-input-border bg-input p-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre"
            />
          </div>

          {/* Output */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Sorted Text</label>
              <button
                onClick={handleCopy}
                disabled={!output}
                className="rounded-lg bg-primary/10 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/20 disabled:opacity-50"
              >
                {copied ? "Copied!" : "Copy Result"}
              </button>
            </div>
            <textarea
              readOnly
              value={output}
              placeholder="Sorted lines will appear here..."
              className="min-h-[300px] w-full resize-y rounded-xl border border-input-border bg-surface p-4 font-mono text-sm text-foreground focus:outline-none whitespace-pre"
            />
          </div>
        </div>

        {/* Action */}
        <div className="flex">
          <button
            onClick={handleProcess}
            className="w-full sm:w-auto rounded-xl bg-primary px-8 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:scale-95 transition-transform"
          >
            Sort Lines
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
