"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function RemoveDuplicateLinesPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [stats, setStats] = useState<{ original: number; new: number; removed: number } | null>(null);

  const handleProcess = () => {
    if (!input) {
      setOutput("");
      setStats(null);
      return;
    }

    let lines = input.split(/\r?\n/);
    const originalCount = lines.length;

    if (trimLines) {
      lines = lines.map(line => line.trim());
    }

    if (removeEmpty) {
      lines = lines.filter(line => line !== "");
    }

    const uniqueLines: string[] = [];
    const seen = new Set<string>();

    for (const line of lines) {
      const compareLine = caseSensitive ? line : line.toLowerCase();
      if (!seen.has(compareLine)) {
        seen.add(compareLine);
        uniqueLines.push(line); // Keep original casing even if matched case-insensitively
      }
    }

    setOutput(uniqueLines.join("\n"));
    setStats({
      original: originalCount,
      new: uniqueLines.length,
      removed: originalCount - uniqueLines.length,
    });
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Remove Duplicate Lines"
      description="Clean up your text lists by instantly removing duplicate lines. Supports case-insensitivity, trimming whitespace, and removing empty lines."
      slug="remove-duplicate-lines"
      howToUse={[
        "Paste your list of text into the input box.",
        "Select your desired options (e.g., Case Sensitive, Trim whitespace).",
        "Click 'Remove Duplicates'.",
        "The cleaned list will appear in the output box along with exact statistics of how many lines were removed.",
      ]}
      features={[
        "Instantly remove identical lines from any text or list",
        "Optionally trim leading and trailing whitespace before comparing",
        "Option to ignore letter casing (treat 'Apple' and 'apple' as duplicates)",
        "Automatically remove empty or blank lines",
        "Clear statistics showing exactly how many lines were deleted",
        "100% secure - everything runs locally in your browser",
      ]}
      faqs={[
        {
          question: "What does 'Trim whitespace' do?",
          answer:
            "If you have a line that says 'Apple ' (with a space at the end) and another that says 'Apple', they are technically different. Trimming whitespace removes invisible spaces so they are properly detected as duplicates.",
        },
        {
          question: "Are empty lines considered duplicates?",
          answer:
            "Yes, if you have multiple empty lines, all but one will be removed. However, if you check 'Remove empty lines', all of them will be deleted completely.",
        },
        {
          question: "Can this handle very large lists?",
          answer:
            "Yes! This tool uses highly optimized Set data structures in JavaScript, allowing it to easily process lists with tens of thousands of lines in milliseconds.",
        },
      ]}
    >
      <div className="flex flex-col gap-6">
        
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface p-4">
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
              checked={trimLines}
              onChange={(e) => setTrimLines(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-sm font-medium text-foreground">Trim whitespace</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={removeEmpty}
              onChange={(e) => setRemoveEmpty(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-sm font-medium text-foreground">Remove empty lines</span>
          </label>
        </div>

        {/* Input & Output Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Input */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Original Text</label>
              <button
                onClick={() => { setInput(""); setOutput(""); setStats(null); }}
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
              <label className="text-sm font-medium text-foreground">Cleaned Text</label>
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
              placeholder="Unique lines will appear here..."
              className="min-h-[300px] w-full resize-y rounded-xl border border-input-border bg-surface p-4 font-mono text-sm text-foreground focus:outline-none whitespace-pre"
            />
          </div>
        </div>

        {/* Action & Stats */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={handleProcess}
            className="w-full sm:w-auto rounded-xl bg-primary px-8 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:scale-95 transition-transform"
          >
            Remove Duplicates
          </button>
          
          {stats && (
            <div className="flex items-center gap-4 text-sm font-medium">
              <span className="text-muted-foreground">Original: <span className="text-foreground">{stats.original}</span></span>
              <span className="text-muted-foreground">New: <span className="text-success">{stats.new}</span></span>
              <span className="text-danger">Removed: {stats.removed}</span>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
