"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import yaml from "js-yaml";

export default function YamlToJsonTool() {
  const [yamlInput, setYamlInput] = useState("name: John Doe\nage: 30\nskills:\n  - JavaScript\n  - Next.js\n  - React\naddress:\n  city: New York\n  zip: 10001\nisDeveloper: true");
  const [jsonOutput, setJsonOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const convertYamlToJson = () => {
    if (!yamlInput.trim()) {
      setJsonOutput("");
      setError(null);
      return;
    }

    try {
      // Parse YAML to JS Object
      const parsedObj = yaml.load(yamlInput);
      
      // Convert JS Object to JSON String
      const jsonStr = JSON.stringify(parsedObj, null, 2);
      
      setJsonOutput(jsonStr);
      setError(null);
    } catch (err: any) {
      setJsonOutput("");
      setError(`YAML Error: ${err.message || "Invalid YAML formatting."}`);
    }
  };

  // Convert on initial load
  React.useEffect(() => {
    convertYamlToJson();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setYamlInput(e.target.value);
    setError(null); // Clear error on edit
  };

  const copyToClipboard = () => {
    if (!jsonOutput) return;
    navigator.clipboard.writeText(jsonOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setYamlInput("");
    setJsonOutput("");
    setError(null);
  };

  const loadExample = () => {
    setYamlInput(`server:
  port: 8080
  host: 0.0.0.0
database:
  type: postgres
  url: postgres://user:pass@localhost/db
  poolSize: 10
features:
  enableCache: true
  betaAccess:
    - user1
    - user2`);
    setTimeout(convertYamlToJson, 10);
  };

  return (
    <ToolLayout
      title="YAML to JSON Converter"
      description="Convert YAML configuration files into standard JSON format instantly. Validates syntax and formats the output perfectly in your browser."
      slug="yaml-to-json"
      howToUse={[
        "Paste or type your YAML data into the left text area.",
        "Click the 'Convert to JSON' button.",
        "If there are any syntax errors in your YAML, a warning will appear.",
        "Copy the formatted JSON output to your clipboard."
      ]}
      features={[
        "Instant, secure client-side parsing (no data sent to servers)",
        "Strict YAML validation and error highlighting",
        "Pretty-printed JSON output (2-space indent)",
        "Handles complex nested arrays and objects"
      ]}
      faqs={[
        {
          question: "What is YAML?",
          answer: "YAML (YAML Ain't Markup Language) is a human-readable data-serialization language. It is commonly used for configuration files (like Docker, Kubernetes, and CI/CD pipelines) because it is less verbose than JSON."
        },
        {
          question: "Can all YAML be converted to JSON?",
          answer: "Most standard YAML can be converted to JSON. However, YAML supports some features (like relational anchors or custom data types) that do not have direct equivalents in standard JSON."
        }
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex gap-2">
            <button
              onClick={convertYamlToJson}
              className="rounded-xl bg-primary px-6 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
            >
              Convert to JSON
            </button>
            <button
              onClick={clearAll}
              className="rounded-xl bg-muted/50 text-muted-foreground px-6 py-2.5 font-medium hover:bg-muted hover:text-foreground transition-colors"
            >
              Clear
            </button>
          </div>
          <button
            onClick={loadExample}
            className="text-sm font-medium text-primary hover:underline"
          >
            Load Example
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive border border-destructive/20 flex items-start gap-3">
            <svg className="h-5 w-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <pre className="whitespace-pre-wrap font-mono text-xs">{error}</pre>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">YAML Input</h3>
            </div>
            <textarea
              value={yamlInput}
              onChange={handleInputChange}
              placeholder="Paste your YAML here..."
              className="flex-1 w-full bg-background p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>

          {/* Output */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">JSON Output</h3>
              <button
                onClick={copyToClipboard}
                disabled={!jsonOutput}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? "Copied!" : "Copy JSON"}
              </button>
            </div>
            <textarea
              readOnly
              value={jsonOutput}
              placeholder="JSON output will appear here..."
              className="flex-1 w-full bg-background/50 p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
