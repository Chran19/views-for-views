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
        "Type or paste your text directly into the main input box.",
        "Select your desired text format from the buttons below (e.g., 'Sentence case', 'Title Case', 'UPPER CASE').",
        "The text will instantly transform without reloading the page.",
        "Check the real-time word count and character count in the bottom right corner.",
        "Click the 'Copy to Clipboard' button to instantly grab your newly formatted text.",
        "Click 'Clear' if you want to wipe the input box and start over.",
      ]}
      features={[
        "Standard formatting: Sentence case, lower case, UPPER CASE, and Title Case",
        "Programming variables: camelCase, PascalCase, snake_case, and kebab-case",
        "Real-time live word and character counting as you type",
        "Instantly fixes accidental CAPS LOCK text",
        "One-click copy to clipboard for lightning-fast workflows",
        "100% Client-side processing - ensuring absolute privacy of your text",
        "Works completely offline with zero server delays",
      ]}
      faqs={[
        {
          question: "What is a case converter tool?",
          answer:
            "A case converter is a free online utility that allows you to instantly change the capitalization of text into formats like UPPERCASE, lowercase, Title Case, or Sentence case without manually re-typing it.",
        },
        {
          question: "What is the difference between Title Case and Sentence case?",
          answer:
            "Title Case capitalizes the first letter of major words while keeping minor words (like 'and', 'the', 'of') lowercase. Sentence case only capitalizes the very first letter of the sentence, and the first letter after periods or exclamation marks, just like a standard book.",
        },
        {
          question: "What are programming specific cases like camelCase?",
          answer:
            "Developers use specific formats so computers can read multi-word variables without spaces. 'camelCase' capitalizes the first letter of every word except the first (e.g., thisIsCamelCase). 'snake_case' uses underscores (this_is_snake_case). 'kebab-case' uses hyphens (this-is-kebab-case).",
        },
        {
          question: "Is it safe to paste sensitive documents here?",
          answer:
            "Yes! Most online text tools send your data to a server to process it. Our tool is different; it uses local JavaScript to format your text entirely inside your browser. Your text never leaves your device.",
        },
        {
          question: "How do I fix accidental CAPS LOCK text?",
          answer:
            "Simply paste your accidental ALL CAPS text into the box and click the 'Sentence case' or 'lower case' button. It will instantly fix the capitalization for you.",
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
