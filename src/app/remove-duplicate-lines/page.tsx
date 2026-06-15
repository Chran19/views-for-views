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
        "Paste your raw list of text into the 'Original Text' input box.",
        "Configure your formatting rules using the checkboxes above (e.g., 'Trim whitespace').",
        "Click the 'Remove Duplicates' button.",
        "Your deduplicated list will instantly generate in the 'Cleaned Text' box.",
        "Review the statistics at the bottom to see exactly how many duplicate lines were removed.",
        "Click 'Copy Result' to save your clean list to your clipboard.",
      ]}
      features={[
        "Instantly remove identical entries from massive text lists and databases",
        "Advanced 'Trim whitespace' ensures hidden spaces don't bypass duplication checks",
        "Optional Case-Insensitivity treats 'Email@Test.com' and 'email@test.com' as duplicates",
        "Automatically strips blank or empty lines to compress your data",
        "Maintains original list order while stripping out the repeats",
        "Processes thousands of lines in milliseconds via local browser sets",
        "100% secure client-side execution—your lists never touch a server",
      ]}
      faqs={[
        {
          question: "How do I remove duplicate lines from a text file?",
          answer:
            "Simply copy the contents of your text file, paste it into our Original Text box, and hit 'Remove Duplicates'. The tool will automatically scan every line, discard identical repeats, and output a clean, consolidated list you can copy back to your file.",
        },
        {
          question: "Does this tool preserve the original order of my list?",
          answer:
            "Yes. Unlike some database deduplicators that scramble data, our tool scans from top to bottom. It keeps the very first instance of a line exactly where it was and simply deletes any subsequent matches it finds below it.",
        },
        {
          question: "What does 'Trim whitespace' do?",
          answer:
            "Often, copying data from Excel or PDFs adds invisible spaces to the end of lines. If Line 1 is 'Apple' and Line 2 is 'Apple ' (with a trailing space), they look identical but are technically different. Trimming removes these invisible spaces so true duplicates are caught.",
        },
        {
          question: "Is this tool case-sensitive?",
          answer:
            "By default, yes ('Apple' and 'apple' are treated as two different lines). However, you can uncheck the 'Case sensitive' box to force the tool to treat all capitalization variations as duplicates.",
        },
        {
          question: "Is my private data safe here?",
          answer:
            "Absolutely. Whether you are cleaning email marketing lists, server logs, or sensitive databases, your data is 100% private. All processing happens locally inside your browser via JavaScript. No data is ever uploaded or saved.",
        },
        {
          question: "Can this handle large datasets?",
          answer:
            "Yes, this tool is highly optimized using JavaScript 'Set' data structures, allowing it to process and deduplicate lists containing hundreds of thousands of lines in milliseconds without crashing your browser.",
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
