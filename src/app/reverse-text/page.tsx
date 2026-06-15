"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function ReverseTextPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<"text" | "words" | "lines">("text");

  const handleProcess = () => {
    if (!input) {
      setOutput("");
      return;
    }

    let result = "";

    if (mode === "text") {
      // Reverse entire string character by character
      // Using Array.from to correctly handle surrogate pairs (emojis)
      result = Array.from(input).reverse().join("");
    } else if (mode === "words") {
      // Reverse word order but keep letters in words same
      // Split by whitespace but keep the whitespace tokens
      const tokens = input.match(/(\S+|\s+)/g) || [];
      // Filter out pure whitespace tokens, reverse the words, and join with a single space
      // Or just reverse the words in each line
      const lines = input.split(/\r?\n/);
      const reversedLines = lines.map(line => {
        return line.split(/\s+/).filter(w => w !== "").reverse().join(" ");
      });
      result = reversedLines.join("\n");
    } else if (mode === "lines") {
      // Reverse line order
      result = input.split(/\r?\n/).reverse().join("\n");
    }

    setOutput(result);
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="Reverse Text Generator"
      description="Reverse text backwards, flip word order, or reverse the order of lines instantly. Supports emojis and complex characters."
      slug="reverse-text"
      howToUse={[
        "Paste your text into the Original Text box.",
        "Choose what you want to reverse: Text (backwards), Word order, or Line order.",
        "Click 'Reverse'.",
        "The flipped text will appear in the Output box.",
      ]}
      features={[
        "Reverse text character by character (txet sdrawkcab)",
        "Reverse word order (order word Reverse)",
        "Reverse line order (bottom line becomes top line)",
        "Safe emoji handling (won't break emojis into garbage characters)",
        "One-click copy to clipboard",
        "100% secure - everything runs locally in your browser",
      ]}
      faqs={[
        {
          question: "Can it reverse emojis properly?",
          answer:
            "Yes! Standard text reversers often break emojis because emojis are made up of multiple hidden characters (surrogate pairs). This tool uses modern JavaScript features to safely reverse emojis without breaking them.",
        },
        {
          question: "What is 'Reverse Word Order'?",
          answer:
            "If you type 'Hello World', reversing the text makes it 'dlroW olleH'. Reversing the word order makes it 'World Hello'.",
        },
      ]}
    >
      <div className="flex flex-col gap-6">
        
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface p-2 sm:p-4">
          <button
            onClick={() => setMode("text")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              mode === "text" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Reverse Text (sdrawkcab)
          </button>
          <button
            onClick={() => setMode("words")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              mode === "words" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Reverse Wording
          </button>
          <button
            onClick={() => setMode("lines")}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              mode === "lines" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Reverse Line Order
          </button>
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
              placeholder="Type or paste your text here..."
              className="min-h-[250px] w-full resize-y rounded-xl border border-input-border bg-input p-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre"
            />
          </div>

          {/* Output */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Reversed Output</label>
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
              placeholder="Reversed text will appear here..."
              className="min-h-[250px] w-full resize-y rounded-xl border border-input-border bg-surface p-4 font-mono text-sm text-foreground focus:outline-none whitespace-pre"
            />
          </div>
        </div>

        {/* Action */}
        <div className="flex">
          <button
            onClick={handleProcess}
            className="w-full sm:w-auto rounded-xl bg-primary px-8 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover active:scale-95 transition-transform"
          >
            Reverse {mode === "text" ? "Text" : mode === "words" ? "Words" : "Lines"}
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
