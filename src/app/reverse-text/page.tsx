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
        "Paste your paragraph, sentence, or list into the 'Original Text' box.",
        "Select your desired mode: 'Reverse Text' (backwards letters), 'Reverse Wording' (swaps word positions), or 'Reverse Line Order'.",
        "Click the large 'Reverse' button at the bottom.",
        "The perfectly flipped text will instantly generate in the output box.",
        "Click 'Copy Result' to copy the text to your clipboard for Instagram, gaming, or coding.",
      ]}
      features={[
        "Reverse text character by character (e.g., 'Hello' becomes 'olleH')",
        "Reverse word order while keeping letters intact (e.g., 'Hello World' becomes 'World Hello')",
        "Reverse line order (flips a list upside down so the bottom item is first)",
        "Advanced surrogate pair handling ensures Emojis (🔥) don't break or glitch",
        "Lightning-fast processing with zero character limits",
        "100% secure client-side execution—your data is entirely private",
      ]}
      faqs={[
        {
          question: "What is a reverse text generator used for?",
          answer:
            "Reverse text generators are incredibly popular for social media (creating unique Instagram bios or Twitter posts), creating secret cryptic messages, generating puzzle hints, or for developers debugging array data and string reversals.",
        },
        {
          question: "What is the difference between Reverse Text and Reverse Word Order?",
          answer:
            "If you enter the sentence 'I love pizza'. 'Reverse Text' literally flips every character backwards, resulting in 'azzip evol I'. 'Reverse Word Order' simply swaps the positions of the words, resulting in 'pizza love I'.",
        },
        {
          question: "Is reverse text the same as mirror text?",
          answer:
            "No. Reverse text simply flips the order of standard letters backwards (from right to left). Mirror text actually uses special Unicode symbols to make the letters themselves look physically flipped horizontally or upside down.",
        },
        {
          question: "Will reversing text break my emojis?",
          answer:
            "In poorly coded tools, yes. Emojis are complex 'surrogate pairs' made of multiple hidden characters. If you reverse them blindly, the emoji breaks into garbage text. Our tool uses advanced array mapping to safely reverse text while keeping emojis perfectly intact.",
        },
        {
          question: "How do I reverse a list from bottom to top?",
          answer:
            "Simply paste your list into the input box and click the 'Reverse Line Order' button. This will instantly flip the entire list upside down without changing the spelling of the words themselves.",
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
