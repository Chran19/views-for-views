"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import yaml from "js-yaml";

export default function JsonToYamlTool() {
  const [jsonInput, setJsonInput] = useState(`{
  "server": {
    "port": 8080,
    "host": "0.0.0.0"
  },
  "database": {
    "type": "postgres",
    "url": "postgres://user:pass@localhost/db",
    "poolSize": 10
  },
  "features": {
    "enableCache": true,
    "betaAccess": [
      "user1",
      "user2"
    ]
  }
}`);
  const [yamlOutput, setYamlOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const convertJsonToYaml = () => {
    if (!jsonInput.trim()) {
      setYamlOutput("");
      setError(null);
      return;
    }

    try {
      // Parse JSON String to JS Object
      const parsedObj = JSON.parse(jsonInput);
      
      // Convert JS Object to YAML String
      const yamlStr = yaml.dump(parsedObj, {
        indent: 2,
        lineWidth: -1, // don't wrap long lines
        noRefs: true
      });
      
      setYamlOutput(yamlStr);
      setError(null);
    } catch (err: any) {
      setYamlOutput("");
      setError(`JSON Error: ${err.message || "Invalid JSON formatting."}`);
    }
  };

  // Convert on initial load
  React.useEffect(() => {
    convertJsonToYaml();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setJsonInput(e.target.value);
    setError(null); // Clear error on edit
  };

  const copyToClipboard = () => {
    if (!yamlOutput) return;
    navigator.clipboard.writeText(yamlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setJsonInput("");
    setYamlOutput("");
    setError(null);
  };

  return (
    <ToolLayout
      title="JSON to YAML Converter"
      description="Convert JSON data back into human-readable YAML configuration format instantly. Fast, secure, and purely client-side."
      slug="json-to-yaml"
      howToUse={[
        "Paste or type your JSON data into the left text area.",
        "Click the 'Convert to YAML' button.",
        "If there are any syntax errors in your JSON, a warning will appear.",
        "Copy the formatted YAML output to your clipboard."
      ]}
      features={[
        "Instant, secure client-side conversion",
        "Strict JSON validation",
        "Standardized 2-space YAML indentation",
        "Preserves arrays, booleans, and null values"
      ]}
      faqs={[
        {
          question: "Why convert JSON to YAML?",
          answer: "While JSON is great for data transmission between servers and browsers, YAML is much more readable for humans. Developers often convert JSON to YAML when creating configuration files (like docker-compose.yml or Github Actions workflows)."
        },
        {
          question: "Is YAML completely compatible with JSON?",
          answer: "YAML is technically a superset of JSON. This means any valid JSON can be parsed as YAML, but converting from JSON to native YAML syntax removes all the noisy brackets and quotes, making it cleaner."
        }
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex gap-2">
            <button
              onClick={convertJsonToYaml}
              className="rounded-xl bg-primary px-6 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
            >
              Convert to YAML
            </button>
            <button
              onClick={clearAll}
              className="rounded-xl bg-muted/50 text-muted-foreground px-6 py-2.5 font-medium hover:bg-muted hover:text-foreground transition-colors"
            >
              Clear
            </button>
          </div>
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
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">JSON Input</h3>
            </div>
            <textarea
              value={jsonInput}
              onChange={handleInputChange}
              placeholder='Paste your JSON here (e.g., {"key": "value"})...'
              className="flex-1 w-full bg-background p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>

          {/* Output */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">YAML Output</h3>
              <button
                onClick={copyToClipboard}
                disabled={!yamlOutput}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? "Copied!" : "Copy YAML"}
              </button>
            </div>
            <textarea
              readOnly
              value={yamlOutput}
              placeholder="YAML output will appear here..."
              className="flex-1 w-full bg-background/50 p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
