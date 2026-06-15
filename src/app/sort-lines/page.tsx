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
        "Paste your list of text into the input box.",
        "Select your sorting preferences (A-Z or Z-A, Natural sorting, etc.).",
        "Click 'Sort Lines'.",
        "The sorted list will appear in the output box, ready to copy.",
      ]}
      features={[
        "Sort alphabetically (A-Z or Z-A)",
        "Natural Sorting: Treats numbers logically (e.g., 'Item 2' comes before 'Item 10')",
        "Option to sort case-sensitively or case-insensitively",
        "Optionally remove blank/empty lines automatically",
        "One-click copy to clipboard",
        "Works 100% locally in your browser for privacy and speed",
      ]}
      faqs={[
        {
          question: "What is Natural Sorting?",
          answer:
            "Standard alphabetical sorting treats numbers character-by-character, meaning 'Item 10' would be placed before 'Item 2' (because 1 comes before 2). Natural sorting looks at the whole number, correctly placing 'Item 2' before 'Item 10'.",
        },
        {
          question: "Is this tool safe for sensitive data?",
          answer:
            "Yes! Your data never leaves your device. All sorting is done using JavaScript running locally within your browser.",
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
