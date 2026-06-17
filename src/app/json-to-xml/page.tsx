"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { json2xml } from "xml-js";

export default function JsonToXmlTool() {
  const [jsonInput, setJsonInput] = useState(`{
  "bookstore": {
    "book": [
      {
        "_attributes": {
          "category": "cooking"
        },
        "title": {
          "_attributes": {
            "lang": "en"
          },
          "_text": "Everyday Italian"
        },
        "author": {
          "_text": "Giada De Laurentiis"
        },
        "year": {
          "_text": "2005"
        },
        "price": {
          "_text": "30.00"
        }
      },
      {
        "_attributes": {
          "category": "web"
        },
        "title": {
          "_attributes": {
            "lang": "en"
          },
          "_text": "Learning XML"
        },
        "author": {
          "_text": "Erik T. Ray"
        },
        "year": {
          "_text": "2003"
        },
        "price": {
          "_text": "39.95"
        }
      }
    ]
  }
}`);
  
  const [xmlOutput, setXmlOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Options state
  const [compact, setCompact] = useState(true);
  const [ignoreDeclaration, setIgnoreDeclaration] = useState(false);

  const convertJsonToXml = () => {
    if (!jsonInput.trim()) {
      setXmlOutput("");
      setError(null);
      return;
    }

    try {
      // Validate JSON first
      JSON.parse(jsonInput);
      
      // Use xml-js to convert
      const result = json2xml(jsonInput, {
        compact: compact,
        spaces: 2,
        ignoreDeclaration: ignoreDeclaration,
        fullTagEmptyElement: true,
      });
      
      setXmlOutput(result);
      setError(null);
    } catch (err: any) {
      setXmlOutput("");
      setError(`JSON Parsing Error: ${err.message || "Invalid JSON format."}`);
    }
  };

  // Convert on initial load and when options change
  React.useEffect(() => {
    convertJsonToXml();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, ignoreDeclaration]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setJsonInput(e.target.value);
    setError(null); // Clear error on edit
  };

  const copyToClipboard = () => {
    if (!xmlOutput) return;
    navigator.clipboard.writeText(xmlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setJsonInput("");
    setXmlOutput("");
    setError(null);
  };

  return (
    <ToolLayout
      title="JSON to XML Converter"
      description="Convert JSON objects back into valid XML markup format instantly. Secure, fast, and purely client-side conversion."
      slug="json-to-xml"
      howToUse={[
        "Paste your JSON payload into the left text area.",
        "Toggle formatting options (like keeping or ignoring the XML declaration).",
        "Click 'Convert to XML' to generate the markup.",
        "Copy the resulting XML string for your legacy API or application."
      ]}
      features={[
        "Instant, secure client-side conversion",
        "Supports restoring XML attributes via the '_attributes' key",
        "Standardized 2-space XML indentation",
        "Strict JSON validation before conversion"
      ]}
      faqs={[
        {
          question: "How do I format JSON to include XML attributes?",
          answer: "Because JSON doesn't natively support attributes like XML does, this converter expects attributes to be placed inside an object named '_attributes'. For example, { \"_attributes\": { \"id\": \"1\" }, \"_text\": \"Hello\" } becomes <element id=\"1\">Hello</element>."
        },
        {
          question: "Is this secure?",
          answer: "Yes. All parsing and formatting happens directly inside your browser. Your JSON data is never sent to any external server."
        }
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={convertJsonToXml}
              className="rounded-xl bg-primary px-6 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
            >
              Convert to XML
            </button>
            <button
              onClick={clearAll}
              className="rounded-xl bg-muted/50 text-muted-foreground px-6 py-2.5 font-medium hover:bg-muted hover:text-foreground transition-colors"
            >
              Clear
            </button>
            
            <div className="h-6 w-px bg-border mx-2 hidden sm:block"></div>
            
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input 
                type="checkbox" 
                checked={compact}
                onChange={(e) => setCompact(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary h-4 w-4"
              />
              Compact Input format
            </label>
            
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input 
                type="checkbox" 
                checked={ignoreDeclaration}
                onChange={(e) => setIgnoreDeclaration(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary h-4 w-4"
              />
              Ignore &lt;?xml?&gt; Declaration
            </label>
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
              placeholder="Paste your JSON here..."
              className="flex-1 w-full bg-background p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>

          {/* Output */}
          <div className="rounded-2xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">XML Output</h3>
              <button
                onClick={copyToClipboard}
                disabled={!xmlOutput}
                className="text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copied ? "Copied!" : "Copy XML"}
              </button>
            </div>
            <textarea
              readOnly
              value={xmlOutput}
              placeholder="XML output will appear here..."
              className="flex-1 w-full bg-background/50 p-4 text-sm font-mono text-foreground focus:outline-none resize-none leading-relaxed"
              spellCheck="false"
            />
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
