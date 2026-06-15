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
        "Paste your raw JSON string or data directly into the left Input field.",
        "Alternatively, click 'Upload JSON' to select a local .json file from your computer.",
        "Select your preferred indentation size (2 spaces or 4 spaces) from the top dropdown.",
        "Click the 'Format' button to instantly beautify and properly indent the JSON data.",
        "Click the 'Minify' button to strip all whitespace and compress the JSON data into a single line.",
        "If your JSON contains syntax errors (like missing quotes or trailing commas), an error message will display highlighting the issue.",
        "Once formatted, click 'Copy' to copy the result, or 'Download JSON' to save it as a local file.",
      ]}
      features={[
        "Advanced JSON formatting and prettifying with perfect indentation",
        "Instant JSON minification and compression for production environments",
        "Strict JSON syntax error detection and validation with helpful error messages",
        "Adjustable indentation settings (supports 2 or 4 spaces)",
        "Local file upload support for formatting massive JSON documents",
        "Export functionality to download the formatted output as a .json file",
        "One-click copy to clipboard",
        "100% Client-Side Processing ensures maximum privacy and security",
        "Works completely offline with no API calls or server requests",
      ]}
      faqs={[
        {
          question: "What is a JSON formatter?",
          answer:
            "A JSON formatter (also known as a JSON beautifier or JSON pretty printer) is a tool that takes messy, unreadable, or minified JSON data and organizes it with proper line breaks, spacing, and indentation, making it easy for humans to read and debug.",
        },
        {
          question: "How do I format minified JSON?",
          answer:
            "Simply paste your compressed, single-line minified JSON string into the input box and click 'Format'. The tool will automatically parse the string and rebuild it with perfect indentation.",
        },
        {
          question: "Is it safe to use online JSON formatters?",
          answer:
            "Many online tools send your pasted JSON to a remote backend server, which is a massive security risk if your data contains API keys, passwords, or PII. Our tool is 100% safe because it processes everything client-side in your browser. Your JSON never leaves your device.",
        },
        {
          question: "How can I validate my JSON to check for syntax errors?",
          answer:
            "Our tool automatically validates your JSON when you click 'Format'. If you missed a comma, forgot a quotation mark, or left a trailing comma, the parser will instantly catch the error and display an alert below the input box.",
        },
        {
          question: "What does minifying JSON do?",
          answer:
            "Minifying JSON removes all unnecessary whitespace, line breaks, and tabs. This compresses the data, making the file size as small as possible, which is highly recommended for optimizing API payloads in production web applications.",
        },
        {
          question: "What is the difference between JSON and XML?",
          answer:
            "JSON (JavaScript Object Notation) is a lightweight, key-value data format that is natively understood by JavaScript. XML is a much older, heavier markup language that relies on opening and closing tags. JSON is faster to parse and vastly preferred in modern REST APIs.",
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
