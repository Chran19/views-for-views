"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function JsonFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [indentSize, setIndentSize] = useState(2);
  const [copied, setCopied] = useState(false);

  const format = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, indentSize));
      setError("");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Invalid JSON";
      setError(msg);
      setOutput("");
    }
  };

  const minify = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError("");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Invalid JSON";
      setError(msg);
      setOutput("");
    }
  };

  const handleCopy = async () => {
    if (output) {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const loadSample = () => {
    const sample = JSON.stringify(
      {
        name: "ToolPilot",
        version: "1.0.0",
        tools: ["Word Counter", "JSON Formatter", "QR Generator"],
        features: {
          free: true,
          offline: true,
          darkMode: true,
        },
      },
      null,
      2
    );
    setInput(sample);
    setOutput("");
    setError("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) setInput(ev.target.result.toString());
    };
    reader.readAsText(file);
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = "formatted.json";
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  return (
    <ToolLayout
      title="JSON Formatter"
      description="Format, validate, and beautify JSON data online. Minify or prettify JSON with syntax highlighting and error detection."
      slug="json-formatter"
      howToUse={[
        "Paste your JSON data into the input field on the left.",
        "Click 'Format' to prettify or 'Minify' to compress.",
        "If there are errors, they will be shown below the input.",
        "Copy the formatted output using the 'Copy' button.",
      ]}
      features={[
        "JSON formatting & prettifying",
        "JSON minification",
        "Syntax error detection",
        "Adjustable indentation (2 or 4 spaces)",
        "One-click copy to clipboard",
        "Sample JSON data for testing",
        "Works completely offline",
        "No data sent to any server",
      ]}
      faqs={[
        {
          question: "What is JSON?",
          answer:
            "JSON (JavaScript Object Notation) is a lightweight data format used for storing and exchanging data. It is easy for humans to read and write and easy for machines to parse and generate.",
        },
        {
          question: "What does formatting JSON do?",
          answer:
            "Formatting (or prettifying) JSON adds proper indentation and line breaks, making it much easier to read and understand the structure of the data.",
        },
        {
          question: "What does minifying JSON do?",
          answer:
            "Minifying removes all unnecessary whitespace, making the JSON data as compact as possible. This is useful for reducing file size in production.",
        },
        {
          question: "Is my JSON data secure?",
          answer:
            "Yes. All processing happens entirely in your browser. Your JSON data never leaves your device.",
        },
      ]}
    >
      {/* Controls */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          onClick={format}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          id="format-json"
        >
          Format
        </button>
        <button
          onClick={minify}
          className="rounded-lg bg-muted px-4 py-2 text-sm font-medium text-foreground hover:bg-border"
          id="minify-json"
        >
          Minify
        </button>
        <button
          onClick={loadSample}
          className="rounded-lg bg-muted px-4 py-2 text-sm font-medium text-foreground hover:bg-border"
        >
          Load Sample
        </button>
        <label className="cursor-pointer rounded-lg bg-muted px-4 py-2 text-sm font-medium text-foreground hover:bg-border">
          Upload JSON
          <input type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
        </label>
        {output && (
          <button
            onClick={handleDownload}
            className="rounded-lg bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20"
          >
            Download JSON
          </button>
        )}
        <div className="ml-auto flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Indent:</label>
          <select
            value={indentSize}
            onChange={(e) => setIndentSize(parseInt(e.target.value))}
            className="rounded-lg border border-input-border bg-input px-2 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </div>
      </div>

      {/* Editor */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-muted-foreground">
            Input
          </label>
          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError("");
            }}
            placeholder='Paste your JSON here...\n\n{"key": "value"}'
            className="min-h-[350px] w-full resize-y rounded-xl border border-input-border bg-input p-4 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            id="json-input"
            spellCheck={false}
          />
          {error && (
            <div className="mt-2 rounded-lg bg-danger/10 p-3 text-sm text-danger">
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-medium text-muted-foreground">
              Output
            </label>
            {output && (
              <button
                onClick={handleCopy}
                className="text-xs text-primary hover:text-primary-hover"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            )}
          </div>
          <textarea
            value={output}
            readOnly
            placeholder="Formatted JSON will appear here..."
            className="min-h-[350px] w-full resize-y rounded-xl border border-input-border bg-muted/30 p-4 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            id="json-output"
            spellCheck={false}
          />
        </div>
      </div>
    </ToolLayout>
  );
}
