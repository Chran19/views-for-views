"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";
import * as Diff from "diff";

export default function TextDiffCheckerPage() {
  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [diffMode, setDiffMode] = useState<"chars" | "words" | "lines">("lines");

  const diffResult = useMemo(() => {
    if (!original && !modified) return null;
    
    if (diffMode === "chars") {
      return Diff.diffChars(original, modified);
    } else if (diffMode === "words") {
      return Diff.diffWords(original, modified);
    } else {
      return Diff.diffLines(original, modified);
    }
  }, [original, modified, diffMode]);

  return (
    <ToolLayout
      title="Text Diff Checker"
      description="Compare two pieces of text to instantly highlight the differences. Perfect for code reviews, document comparison, and content editing."
      slug="text-diff-checker"
      howToUse={[
        "Step 1: Paste your original text or code snippet into the 'Original Text' box on the left.",
        "Step 2: Paste your updated or modified text into the 'Modified Text' box on the right.",
        "Step 3: Select your preferred comparison mode (Lines, Words, or Characters) from the controls.",
        "Step 4: The differences will be instantly calculated and highlighted in the 'Differences' view below.",
        "Step 5: Review the results. Red highlights with a strikethrough indicate removed text, while green highlights indicate newly added text.",
        "Step 6: You can clear both boxes at any time by clicking 'Clear All' to start a new comparison."
      ]}
      features={[
        "Instant real-time text comparison with zero loading screens or delays",
        "Supports line-by-line comparison, perfect for code reviews and programmers",
        "Supports word-by-word comparison, ideal for essay editing and article revisions",
        "Supports character-by-character comparison to catch subtle typos and spelling mistakes",
        "Clear, accessible color-coded highlights (Red = Removed, Green = Added)",
        "Works flawlessly for massive documents and extremely long source code files",
        "100% Client-side processing—your private documents, legal text, or proprietary code never leave your browser",
        "Mobile-friendly responsive design that scales perfectly to any screen size"
      ]}
      faqs={[
        {
          question: "What is a Text Diff Checker?",
          answer:
            "A 'diff' (difference) checker is a specialized tool that takes two bodies of text and mathematically compares them to find the exact differences. It highlights exactly what was added, removed, or changed, making it effortless to see revisions at a glance.",
        },
        {
          question: "What is the difference between Line, Word, and Character mode?",
          answer:
            "Line mode compares entire sentences or lines of code at once, making it the standard for programming. Word mode breaks the text down by individual words, which is perfect for essays or articles. Character mode is the most granular, highlighting individual letter changes (like fixing a typo in a single word).",
        },
        {
          question: "Is it safe to paste confidential or legal documents here?",
          answer:
            "Yes, absolutely. Unlike many online diff tools that send your documents to a remote server for processing, our tool uses a local JavaScript library to calculate the differences entirely within your browser. No data is ever uploaded, saved, or tracked.",
        },
        {
          question: "Can I use this tool for coding and programming?",
          answer:
            "Yes! In fact, the 'Line' comparison mode operates very similarly to git diff or GitHub's PR review system. You can paste your old code on the left and new code on the right to instantly see exactly which lines of code were modified.",
        },
        {
          question: "Are there any file size limits?",
          answer:
            "Because processing happens entirely on your own device's CPU and memory, there are no artificial server limits. You can paste thousands of lines of text and it will diff them instantly.",
        },
        {
          question: "Do I need an account to use this tool?",
          answer:
            "No. All tools on ToolPilot are 100% free forever, requiring no account, no sign-up, and no software downloads.",
        }
      ]}
    >
      <div className="flex flex-col gap-6">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">Compare by:</span>
            <div className="flex rounded-lg border border-border bg-input p-1">
              <button
                onClick={() => setDiffMode("lines")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  diffMode === "lines" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Lines
              </button>
              <button
                onClick={() => setDiffMode("words")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  diffMode === "words" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Words
              </button>
              <button
                onClick={() => setDiffMode("chars")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  diffMode === "chars" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Characters
              </button>
            </div>
          </div>
          
          <button
            onClick={() => { setOriginal(""); setModified(""); }}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Clear All
          </button>
        </div>

        {/* Input Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Original */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Original Text</label>
            <textarea
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              placeholder="Paste original text here..."
              className="min-h-[250px] w-full resize-y rounded-xl border border-input-border bg-input p-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre"
            />
          </div>

          {/* Modified */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Modified Text</label>
            <textarea
              value={modified}
              onChange={(e) => setModified(e.target.value)}
              placeholder="Paste modified text here..."
              className="min-h-[250px] w-full resize-y rounded-xl border border-input-border bg-input p-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre"
            />
          </div>
        </div>

        {/* Diff Output */}
        {(original || modified) && (
          <div className="mt-4 flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Differences</label>
            <div className="w-full overflow-x-auto rounded-xl border border-border bg-card p-4 custom-scrollbar">
              <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap">
                {diffResult?.map((part, index) => {
                  const colorClass = part.added
                    ? "bg-success/20 text-success-foreground px-1 rounded"
                    : part.removed
                    ? "bg-danger/20 text-danger-foreground line-through px-1 rounded"
                    : "text-foreground";
                  return (
                    <span key={index} className={colorClass}>
                      {part.value}
                    </span>
                  );
                })}
              </pre>
            </div>
            
            <div className="flex items-center gap-4 mt-2 text-xs font-medium">
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-danger/20 rounded"></div> Removed</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-success/20 rounded"></div> Added</span>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
