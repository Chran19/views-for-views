"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CsvToJsonPage() {
  const [input, setInput] = useState<string>("id,name,role,skills\n1,John Doe,Developer,\"React, Node, SQL\"\n2,Jane Smith,Designer,\"Figma, Photoshop\"");
  const [isCopied, setIsCopied] = useState(false);

  const { jsonOutput, error } = useMemo(() => {
    if (!input.trim()) return { jsonOutput: "", error: null };

    try {
      // Robust client-side CSV Parser state machine
      // This perfectly handles commas inside quotes (e.g. "React, Node") and escaped quotes
      const arr: string[][] = [];
      let quote = false;
      let row = 0;
      let col = 0;
      
      for (let c = 0; c < input.length; c++) {
        let cc = input[c];
        let nc = input[c + 1];
        
        arr[row] = arr[row] || [];
        arr[row][col] = arr[row][col] || '';
        
        if (cc === '"' && quote && nc === '"') { 
          arr[row][col] += cc; 
          ++c; 
          continue; 
        }
        if (cc === '"') { 
          quote = !quote; 
          continue; 
        }
        if (cc === ',' && !quote) { 
          ++col; 
          continue; 
        }
        if (cc === '\r' && nc === '\n' && !quote) { 
          ++row; 
          col = 0; 
          ++c; 
          continue; 
        }
        if (cc === '\n' && !quote) { 
          ++row; 
          col = 0; 
          continue; 
        }
        if (cc === '\r' && !quote) { 
          ++row; 
          col = 0; 
          continue; 
        }
        arr[row][col] += cc;
      }

      // If less than 2 rows, it's just headers or empty
      if (arr.length < 2) {
        return { jsonOutput: "[]", error: "CSV must contain at least a header row and one data row." };
      }

      // The first row is the headers
      const headers = arr[0].map(h => h.trim());
      
      // The rest is data
      const jsonArray = [];
      for (let i = 1; i < arr.length; i++) {
        const rowData = arr[i];
        
        // Skip entirely empty rows
        if (rowData.length === 1 && rowData[0].trim() === "") continue;

        const obj: any = {};
        headers.forEach((header, index) => {
          // Parse numbers automatically if they are purely numeric
          let val = rowData[index] !== undefined ? rowData[index] : "";
          if (val !== "" && !isNaN(Number(val))) {
            obj[header] = Number(val);
          } else {
            obj[header] = val;
          }
        });
        jsonArray.push(obj);
      }

      return { jsonOutput: JSON.stringify(jsonArray, null, 2), error: null };

    } catch (e: any) {
      return { jsonOutput: "", error: "Failed to parse CSV. Please ensure formatting is correct." };
    }
  }, [input]);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonOutput);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!jsonOutput) return;
    const blob = new Blob([jsonOutput], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "data.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="CSV to JSON Converter"
      description="Convert CSV files or text from Excel and Google Sheets directly into a beautifully formatted JSON array."
      slug="csv-to-json"
      howToUse={[
        "Step 1: Paste your raw CSV data into the left input box.",
        "Step 2: Ensure your first row contains your column headers (e.g. `id,name,role`).",
        "Step 3: The tool will automatically map each row into a JSON Object.",
        "Step 4: Review the converted JSON output on the right.",
        "Step 5: Click 'Download .JSON' to save the file, or 'Copy' to copy the raw text."
      ]}
      features={[
        "100% Client-Side: Your sensitive CSV data is never uploaded to a server",
        "Advanced CSV Parser perfectly handles commas inside quotes (e.g. \"Dallas, TX\")",
        "Automatically detects headers and uses them as JSON keys",
        "Automatically converts numeric text (e.g. '123') into actual JSON numbers",
        "Instant one-click JSON download"
      ]}
      faqs={[
        {
          question: "Can it handle commas inside a CSV column?",
          answer: "Yes! A common problem with bad CSV parsers is that they split the text on every comma. Our parser uses an advanced state machine that respects double quotes. For example, `\"Dallas, TX\"` will correctly remain a single string.",
        },
        {
          question: "Will my numbers remain numbers in JSON?",
          answer: "Yes, our algorithm automatically detects if a CSV column contains purely numeric data, and casts it into an actual number in the JSON output, rather than keeping it as a string.",
        },
        {
          question: "What happens if a row is missing data?",
          answer: "If a row has fewer columns than the header row, the missing keys will simply be assigned an empty string `\"\"` in the resulting JSON object.",
        },
        {
          question: "Is my data secure?",
          answer: "Absolutely. The entire parsing process happens locally inside your browser using JavaScript. We do not have a database and cannot see your data.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">

        <div className="grid lg:grid-cols-2 gap-6">
          
          {/* CSV Input */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground">
                CSV Input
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
              placeholder="Paste CSV here...&#10;header1,header2&#10;value1,value2"
              className="w-full h-[600px] rounded-2xl border border-input-border bg-input px-4 py-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none resize-none shadow-sm whitespace-pre"
              spellCheck="false"
              style={{ whiteSpace: "pre" }} // Help with long rows
            />
            {error && (
              <div className="p-3 mt-1 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-bold animate-in fade-in">
                {error}
              </div>
            )}
          </div>

          {/* JSON Output */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-primary">
                JSON Output
              </label>
            </div>
            <div className="relative h-full">
              <textarea
                value={jsonOutput}
                readOnly
                placeholder="Converted JSON will appear here..."
                className="w-full h-[600px] rounded-2xl border border-primary/30 bg-primary/5 px-4 py-4 font-mono text-sm text-foreground focus:outline-none resize-none shadow-sm whitespace-pre"
                spellCheck="false"
              />
              <div className="absolute bottom-4 right-4 flex gap-2 flex-col sm:flex-row">
                <button 
                  onClick={handleCopy}
                  disabled={!jsonOutput}
                  className="px-4 py-3 bg-surface text-foreground font-bold rounded-xl hover:bg-muted active:scale-95 transition-all shadow-md disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 border border-border"
                >
                  {isCopied ? "Copied!" : "Copy Text"}
                </button>
                <button 
                  onClick={handleDownload}
                  disabled={!jsonOutput}
                  className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary-hover active:scale-95 transition-all shadow-md disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  Download .JSON
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
