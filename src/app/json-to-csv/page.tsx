"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function JsonToCsvPage() {
  const [input, setInput] = useState<string>("[\n  {\n    \"id\": 1,\n    \"name\": \"John Doe\",\n    \"role\": \"Developer\",\n    \"skills\": \"React, Node, SQL\"\n  },\n  {\n    \"id\": 2,\n    \"name\": \"Jane Smith\",\n    \"role\": \"Designer\",\n    \"skills\": \"Figma, Photoshop\"\n  }\n]");
  const [isCopied, setIsCopied] = useState(false);

  const { csv, error } = useMemo(() => {
    if (!input.trim()) return { csv: "", error: null };

    try {
      let data = JSON.parse(input);

      // If it's a single object, wrap it in an array
      if (typeof data === "object" && !Array.isArray(data)) {
        data = [data];
      }

      if (!Array.isArray(data) || data.length === 0) {
        return { csv: "", error: "Valid JSON Array required (e.g. [{...}, {...}])." };
      }

      // Collect all unique keys from all objects to form the headers
      const keys = new Set<string>();
      data.forEach(item => {
        if (typeof item === "object" && item !== null) {
          Object.keys(item).forEach(k => keys.add(k));
        }
      });

      const headers = Array.from(keys);
      if (headers.length === 0) {
        return { csv: "", error: "JSON objects are empty or invalid." };
      }

      // Helper to escape CSV values
      const escapeValue = (val: any) => {
        if (val === null || val === undefined) return "";
        let str = typeof val === "object" ? JSON.stringify(val) : String(val);
        // If the string contains a comma, a quote, or a newline, we must wrap it in quotes and escape internal quotes
        if (str.includes(",") || str.includes("\"") || str.includes("\n")) {
          str = `"${str.replace(/"/g, "\"\"")}"`;
        }
        return str;
      };

      // Generate CSV Rows
      const csvRows = [];
      
      // Header Row
      csvRows.push(headers.map(escapeValue).join(","));

      // Data Rows
      data.forEach(item => {
        const row = headers.map(header => escapeValue(item[header]));
        csvRows.push(row.join(","));
      });

      return { csv: csvRows.join("\n"), error: null };

    } catch (e: any) {
      return { csv: "", error: "Invalid JSON format. Please check for syntax errors." };
    }
  }, [input]);

  const handleCopy = () => {
    navigator.clipboard.writeText(csv);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!csv) return;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "data.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="JSON to CSV Converter"
      description="Convert JSON arrays into perfectly formatted CSV files instantly. Easily extract nested data into spreadsheet-ready formats for Excel or Google Sheets."
      slug="json-to-csv"
      howToUse={[
        "Step 1: Paste your raw JSON data into the left input box.",
        "Step 2: Ensure your JSON is formatted as an Array of Objects (e.g. `[ { id: 1 }, { id: 2 } ]`).",
        "Step 3: The tool will automatically parse all keys and generate the CSV header row.",
        "Step 4: Review the converted CSV output on the right.",
        "Step 5: Click 'Download .CSV' to save the file, or 'Copy' to copy the raw text."
      ]}
      features={[
        "100% Client-Side: Your sensitive JSON data is never uploaded to a server",
        "Automatically extracts all unique keys across all objects for headers",
        "Safely handles nested objects and arrays by stringifying them",
        "Perfectly escapes commas and quotes inside string values",
        "Instant one-click CSV download"
      ]}
      faqs={[
        {
          question: "What is CSV?",
          answer: "CSV stands for Comma-Separated Values. It is a simple text format used to store tabular data (like a spreadsheet or database). It is universally accepted by Excel, Google Sheets, and SQL databases.",
        },
        {
          question: "Can it handle nested JSON objects?",
          answer: "Yes. If a JSON value is itself an object or an array, our tool will safely convert that nested object into a string so it fits perfectly into a single CSV cell.",
        },
        {
          question: "What if my JSON objects have different keys?",
          answer: "The tool is smart enough to scan every object in the array to collect all unique keys. If an object is missing a key, that cell will simply be left blank in the CSV.",
        },
        {
          question: "Is my data secure?",
          answer: "Absolutely. The entire parsing process happens locally inside your browser using JavaScript. We have no access to your data.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">

        <div className="grid lg:grid-cols-2 gap-6">
          
          {/* JSON Input */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground">
                JSON Input
              </label>
              <button 
                onClick={() => setInput("")}
                className="text-xs font-semibold text-danger hover:underline"
              >
                Clear
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste JSON Array here..."
              className="w-full h-[600px] rounded-2xl border border-input-border bg-input px-4 py-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none resize-none shadow-sm whitespace-pre"
              spellCheck="false"
            />
            {error && (
              <div className="p-3 mt-1 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-bold animate-in fade-in">
                {error}
              </div>
            )}
          </div>

          {/* CSV Output */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-primary">
                CSV Output
              </label>
            </div>
            <div className="relative h-full">
              <textarea
                value={csv}
                readOnly
                placeholder="Converted CSV will appear here..."
                className="w-full h-[600px] rounded-2xl border border-primary/30 bg-primary/5 px-4 py-4 font-mono text-sm text-foreground focus:outline-none resize-none shadow-sm"
                spellCheck="false"
                style={{ whiteSpace: "pre" }} // Keep horizontal scrolling for CSV
              />
              <div className="absolute bottom-4 right-4 flex gap-2 flex-col sm:flex-row">
                <button 
                  onClick={handleCopy}
                  disabled={!csv}
                  className="px-4 py-3 bg-surface text-foreground font-bold rounded-xl hover:bg-muted active:scale-95 transition-all shadow-md disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 border border-border"
                >
                  {isCopied ? "Copied!" : "Copy Text"}
                </button>
                <button 
                  onClick={handleDownload}
                  disabled={!csv}
                  className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary-hover active:scale-95 transition-all shadow-md disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  Download .CSV
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
