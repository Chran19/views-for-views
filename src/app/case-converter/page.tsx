"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CaseConverterPage() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `case-converted-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Standard Cases
  const toSentenceCase = () => {
    setText((prev) =>
      prev.toLowerCase().replace(/(^\s*\w|[\.\!\?]\s*\w)/g, (c) => c.toUpperCase())
    );
  };

  const toLowerCase = () => setText((prev) => prev.toLowerCase());
  const toUpperCase = () => setText((prev) => prev.toUpperCase());
  
  const toSmartTitleCase = () => {
    // Exclude minor words unless it's the first word of the sentence
    const minorWords = new Set(["a", "an", "the", "and", "but", "or", "for", "nor", "on", "at", "to", "from", "by", "over", "in", "of"]);
    setText((prev) =>
      prev.toLowerCase().replace(/\b\w+\b/g, (word, index, fullString) => {
        // Always capitalize first word
        if (index === 0) return word.charAt(0).toUpperCase() + word.slice(1);
        // Check if preceded by punctuation like period or colon
        const prevChar = fullString.slice(0, index).trim().slice(-1);
        if ([".", ":", "!", "?"].includes(prevChar)) {
          return word.charAt(0).toUpperCase() + word.slice(1);
        }
        if (minorWords.has(word)) return word;
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
    );
  };

  const toAlternatingCase = () => {
    setText((prev) =>
      prev.split("").map((c, i) => (i % 2 === 0 ? c.toLowerCase() : c.toUpperCase())).join("")
    );
  };

  const toInverseCase = () => {
    setText((prev) =>
      prev.split("").map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("")
    );
  };

  // Developer Cases
  const toCamelCase = () => {
    setText((prev) =>
      prev
        .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
        .replace(/^[A-Z]/, (chr) => chr.toLowerCase())
    );
  };

  const toPascalCase = () => {
    setText((prev) =>
      prev
        .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
        .replace(/^[a-z]/, (chr) => chr.toUpperCase())
    );
  };

  const toSnakeCase = () => {
    setText((prev) =>
      prev
        .replace(/[A-Z]/g, (letter, index) => index === 0 ? letter.toLowerCase() : "_" + letter.toLowerCase())
        .replace(/[-\s]+/g, "_")
        .toLowerCase()
    );
  };

  const toKebabCase = () => {
    setText((prev) =>
      prev
        .replace(/[A-Z]/g, (letter, index) => index === 0 ? letter.toLowerCase() : "-" + letter.toLowerCase())
        .replace(/[_ \s]+/g, "-")
        .toLowerCase()
    );
  };

  const toConstantCase = () => {
    setText((prev) =>
      prev
        .replace(/[a-z]([A-Z])/g, (m) => `${m[0]}_${m[1]}`)
        .replace(/[-\s]+/g, "_")
        .toUpperCase()
    );
  };

  const toDotCase = () => {
    setText((prev) =>
      prev
        .replace(/[A-Z]/g, (letter, index) => index === 0 ? letter.toLowerCase() : "." + letter.toLowerCase())
        .replace(/[_-\s]+/g, ".")
        .toLowerCase()
    );
  };

  const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  const chars = text.length;
  const lines = text === "" ? 0 : text.split(/\r\n|\r|\n/).length;

  return (
    <ToolLayout
      title="Advanced Case Converter"
      description="Convert text instantly to UPPERCASE, lowercase, Smart Title Case, camelCase, snake_case, and more. Advanced formatting for writers and developers."
      slug="case-converter"
      howToUse={[
        "Type or paste your text directly into the main input box.",
        "Select your desired text format from the specific categories (Standard or Developer cases).",
        "The text will instantly transform without reloading the page.",
        "Check the real-time word, character, and line count at the bottom of the editor.",
        "Use 'Smart Title Case' to properly format article titles (keeps minor words lowercase).",
        "Click 'Copy to Clipboard' or 'Download' to grab your newly formatted text.",
      ]}
      features={[
        "Smart Title Case (AP Style) - ignores minor words like 'a', 'the', 'in'",
        "Standard formatting: Sentence case, lower case, UPPER CASE, aLtErNaTiNg cAsE, and InVeRsE CaSe",
        "Programming variables: camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and dot.case",
        "Real-time live word, line, and character counting",
        "Instantly fixes accidental CAPS LOCK text",
        "One-click copy to clipboard and TXT file download",
        "100% Client-side processing - ensuring absolute privacy of your text",
      ]}
      faqs={[
        {
          question: "What makes 'Smart Title Case' different?",
          answer: "Standard Title Case blindly capitalizes every single word. 'Smart Title Case' follows style guides (like AP or Chicago) by keeping minor words (like 'and', 'the', 'of', 'in') lowercase unless they are the first word of the sentence.",
        },
        {
          question: "What are programming specific cases?",
          answer: "Developers use specific formats so computers can read variables. 'camelCase' capitalizes words without spaces (thisIsCamelCase). 'snake_case' uses underscores (this_is_snake_case). 'CONSTANT_CASE' uses screaming caps with underscores (CONSTANT_CASE).",
        },
        {
          question: "Is it safe to paste sensitive documents here?",
          answer: "Yes! Most online text tools send your data to a server. Our tool uses local JavaScript to format your text entirely inside your browser. Your text never leaves your device.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Editor Column */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="relative flex-grow flex flex-col">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here to convert..."
              className="flex-grow min-h-[350px] w-full resize-y rounded-xl border border-input-border bg-input p-5 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none shadow-sm"
            />
            <div className="absolute bottom-4 right-4 flex items-center gap-3 rounded-lg bg-surface/80 backdrop-blur px-3 py-1.5 border border-border">
              <span className="text-xs font-semibold text-primary">{words} words</span>
              <span className="text-xs font-medium text-muted-foreground">|</span>
              <span className="text-xs font-semibold text-accent">{chars} chars</span>
              <span className="text-xs font-medium text-muted-foreground">|</span>
              <span className="text-xs font-semibold text-foreground">{lines} lines</span>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-border rounded-xl bg-card p-3 shadow-sm">
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={handleCopy}
                disabled={!text}
                className="flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors disabled:opacity-50 flex"
              >
                {copied ? "Copied!" : "Copy to Clipboard"}
              </button>
              <button
                onClick={handleDownload}
                disabled={!text}
                className="flex items-center justify-center gap-2 rounded-lg bg-muted px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted-hover transition-colors disabled:opacity-50"
                title="Download as .txt"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
              </button>
            </div>
            
            <button
              onClick={() => setText("")}
              disabled={!text}
              className="w-full sm:w-auto rounded-lg bg-destructive/10 px-4 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/20 transition-colors disabled:opacity-50"
            >
              Clear Text
            </button>
          </div>
        </div>

        {/* Formats Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Standard Cases */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">Standard Cases</h3>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={toSentenceCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-primary/5 hover:border-primary/30 transition-all text-left">
                Sentence case
              </button>
              <button onClick={toLowerCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-primary/5 hover:border-primary/30 transition-all text-left">
                lower case
              </button>
              <button onClick={toUpperCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-primary/5 hover:border-primary/30 transition-all text-left">
                UPPER CASE
              </button>
              <button onClick={toSmartTitleCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-primary/30 shadow-sm hover:bg-primary/5 transition-all text-left relative overflow-hidden group">
                <span className="relative z-10 font-bold text-primary">Smart Title Case</span>
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </button>
              <button onClick={toAlternatingCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-primary/5 hover:border-primary/30 transition-all text-left">
                aLtErNaTiNg
              </button>
              <button onClick={toInverseCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-primary/5 hover:border-primary/30 transition-all text-left">
                InVeRsE CaSe
              </button>
            </div>
          </div>

          {/* Developer Cases */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">Programming Cases</h3>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={toCamelCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-accent/5 hover:border-accent/30 transition-all text-left">
                <span className="text-xs text-muted-foreground block mb-0.5">JavaScript/Java</span>
                camelCase
              </button>
              <button onClick={toPascalCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-accent/5 hover:border-accent/30 transition-all text-left">
                <span className="text-xs text-muted-foreground block mb-0.5">C# / Classes</span>
                PascalCase
              </button>
              <button onClick={toSnakeCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-accent/5 hover:border-accent/30 transition-all text-left">
                <span className="text-xs text-muted-foreground block mb-0.5">Python / Ruby</span>
                snake_case
              </button>
              <button onClick={toConstantCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-accent/5 hover:border-accent/30 transition-all text-left">
                <span className="text-xs text-muted-foreground block mb-0.5">Globals / Enums</span>
                CONSTANT_CASE
              </button>
              <button onClick={toKebabCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-accent/5 hover:border-accent/30 transition-all text-left">
                <span className="text-xs text-muted-foreground block mb-0.5">URLs / CSS</span>
                kebab-case
              </button>
              <button onClick={toDotCase} className="rounded-lg bg-surface px-3 py-2 text-sm font-medium text-foreground border border-border hover:bg-accent/5 hover:border-accent/30 transition-all text-left">
                <span className="text-xs text-muted-foreground block mb-0.5">Properties</span>
                dot.case
              </button>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
