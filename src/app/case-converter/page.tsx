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

  const toSentenceCase = () => {
    setText((prev) =>
      prev.toLowerCase().replace(/(^\s*\w|[\.\!\?]\s*\w)/g, (c) => c.toUpperCase())
    );
  };

  const toLowerCase = () => setText((prev) => prev.toLowerCase());
  const toUpperCase = () => setText((prev) => prev.toUpperCase());
  
  const toTitleCase = () => {
    setText((prev) =>
      prev.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
    );
  };

  const toCamelCase = () => {
    setText((prev) =>
      prev
        .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
          index === 0 ? word.toLowerCase() : word.toUpperCase()
        )
        .replace(/\s+/g, "")
    );
  };

  const toPascalCase = () => {
    setText((prev) =>
      prev
        .replace(/\w+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
        .replace(/\s+/g, "")
    );
  };

  const toSnakeCase = () => {
    setText((prev) =>
      prev
        .match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g)
        ?.map((x) => x.toLowerCase())
        .join("_") || prev
    );
  };

  const toKebabCase = () => {
    setText((prev) =>
      prev
        .match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g)
        ?.map((x) => x.toLowerCase())
        .join("-") || prev
    );
  };

  const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  const chars = text.length;

  return (
    <ToolLayout
      title="Text Case Converter"
      description="Convert text instantly to UPPERCASE, lowercase, Title Case, camelCase, snake_case, and more. Free online tool with live character count."
      slug="case-converter"
      howToUse={[
        "Type or paste your text into the input box.",
        "Click any of the case conversion buttons (e.g., UPPERCASE, Title Case).",
        "The text will instantly update to the selected format.",
        "Click the 'Copy' button to copy the converted text to your clipboard.",
      ]}
      features={[
        "Instant text case conversion",
        "Supports Sentence case, Title Case, UPPERCASE, lowercase",
        "Developer formats: camelCase, PascalCase, snake_case, kebab-case",
        "Live character and word count",
        "One-click copy to clipboard",
        "100% secure - everything runs locally in your browser",
      ]}
      faqs={[
        {
          question: "What is Title Case?",
          answer:
            "Title Case capitalizes the first letter of every word. It is commonly used for article titles, book titles, and headings.",
        },
        {
          question: "What is camelCase?",
          answer:
            "camelCase is a naming convention often used in programming where the first letter of each word is capitalized except for the first word, and all spaces are removed (e.g., 'thisIsCamelCase').",
        },
        {
          question: "Is my text sent to a server?",
          answer:
            "No, all text conversions happen entirely within your browser. None of your text is ever uploaded or saved, ensuring complete privacy.",
        },
      ]}
    >
      <div className="flex flex-col gap-4">
        {/* Input Area */}
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste your text here..."
            className="min-h-[250px] w-full resize-y rounded-xl border border-input-border bg-input p-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {words} words | {chars} chars
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={toSentenceCase}
            className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-muted"
          >
            Sentence case
          </button>
          <button
            onClick={toLowerCase}
            className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-muted"
          >
            lower case
          </button>
          <button
            onClick={toUpperCase}
            className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-muted"
          >
            UPPER CASE
          </button>
          <button
            onClick={toTitleCase}
            className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-muted"
          >
            Title Case
          </button>
          <button
            onClick={toCamelCase}
            className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-muted"
          >
            camelCase
          </button>
          <button
            onClick={toPascalCase}
            className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-muted"
          >
            PascalCase
          </button>
          <button
            onClick={toSnakeCase}
            className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-muted"
          >
            snake_case
          </button>
          <button
            onClick={toKebabCase}
            className="rounded-lg bg-surface px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-muted"
          >
            kebab-case
          </button>
        </div>

        {/* Main Actions */}
        <div className="mt-2 flex items-center gap-3">
          <button
            onClick={handleCopy}
            disabled={!text}
            className="flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {copied ? "Copied!" : "Copy to Clipboard"}
          </button>
          <button
            onClick={() => setText("")}
            disabled={!text}
            className="rounded-xl bg-muted px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-border hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
