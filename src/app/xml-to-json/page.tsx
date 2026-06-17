"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import { xml2json } from "xml-js";

export default function XmlToJsonTool() {
  const [xmlInput, setXmlInput] = useState(`<?xml version="1.0" encoding="UTF-8"?>
<bookstore>
  <book category="cooking">
    <title lang="en">Everyday Italian</title>
    <author>Giada De Laurentiis</author>
    <year>2005</year>
    <price>30.00</price>
  </book>
  <book category="web">
    <title lang="en">Learning XML</title>
    <author>Erik T. Ray</author>
    <year>2003</year>
    <price>39.95</price>
  </book>
</bookstore>`);
  
  const [jsonOutput, setJsonOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Options state
  const [compact, setCompact] = useState(true);
  const [ignoreAttributes, setIgnoreAttributes] = useState(false);

  const convertXmlToJson = () => {
    if (!xmlInput.trim()) {
      setJsonOutput("");
      setError(null);
      return;
    }

    try {
      // Use xml-js to convert
      const result = xml2json(xmlInput, {
        compact: compact,
        spaces: 2,
        ignoreAttributes: ignoreAttributes,
        ignoreDeclaration: false,
        textKey: "_text",
        attributesKey: "_attributes",
      });
      
      setJsonOutput(result);
      setError(null);
    } catch (err: any) {
      setJsonOutput("");
      setError(`XML Parsing Error: ${err.message || "Invalid XML format."}`);
    }
  };

  // Convert on initial load and when options change
  React.useEffect(() => {
    convertXmlToJson();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, ignoreAttributes]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setXmlInput(e.target.value);
    setError(null); // Clear error on edit
  };

  const copyToClipboard = () => {
    if (!jsonOutput) return;
    navigator.clipboard.writeText(jsonOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setXmlInput("");
    setJsonOutput("");
    setError(null);
  };

  return (
    <ToolLayout
      title="XML to JSON Converter"
      description="Parse XML documents and convert them to standard JSON object format for easy API integration. Fast, secure, and purely client-side."
      slug="xml-to-json"
      howToUse={[
        "Paste your XML string into the left text area.",
        "Toggle formatting options (like keeping or ignoring XML attributes).",
        "Click 'Convert to JSON' to parse.",
        "Copy the resulting JSON payload for your API or application."
      ]}
      features={[
        "Instant, secure client-side conversion",
        "Preserves XML attributes as nested objects",
        "Configurable compact vs detailed formatting",
        "Clear syntax error highlighting"
      ]}
      faqs={[
        {
          question: "Why convert XML to JSON?",
          answer: "While XML is heavily used in legacy systems (like SOAP APIs), modern web and mobile applications prefer JSON. Converting XML payloads to JSON makes them easier to process in JavaScript and most modern frameworks."
        },
        {
          question: "How are XML attributes handled?",
          answer: "By default, XML attributes (e.g., <item id='1'>) are preserved in the JSON output under a special '_attributes' key to ensure no data is lost during the conversion. You can toggle this off in the settings."
        }
      ]}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-border shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={convertXmlToJson}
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
            
            <div className="h-6 w-px bg-border mx-2 hidden sm:block"></div>
            
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input 
                type="checkbox" 
                checked={compact}
                onChange={(e) => setCompact(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary h-4 w-4"
              />
              Compact Output
            </label>
            
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input 
                type="checkbox" 
                checked={ignoreAttributes}
                onChange={(e) => setIgnoreAttributes(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary h-4 w-4"
              />
              Ignore Attributes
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
              <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">XML Input</h3>
            </div>
            <textarea
              value={xmlInput}
              onChange={handleInputChange}
              placeholder="Paste your XML here (e.g., <root><item>Hello</item></root>)..."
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
