"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CsvToJsonPage() {
  const [input, setInput] = useState<string>("id,user.name,user.role,skills,isActive\n1,John Doe,Developer,\"React, Node, SQL\",true\n2,Jane Smith,Designer,\"Figma, Photoshop\",false");
  const [delimiter, setDelimiter] = useState<string>(",");
  const [parseNested, setParseNested] = useState<boolean>(true);
  const [minifyOutput, setMinifyOutput] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState(false);

  // Helper to deep set a value in an object based on dot-notation path
  const deepSet = (obj: any, path: string, value: any) => {
    const parts = path.split('.');
    let current = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]]) {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  };

  const { jsonOutput, error, rowCount, columnCount } = useMemo(() => {
    if (!input.trim()) return { jsonOutput: "", error: null, rowCount: 0, columnCount: 0 };

    try {
      // Robust client-side CSV Parser state machine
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
        if (cc === delimiter && !quote) { 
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
        return { jsonOutput: "[]", error: "CSV must contain at least a header row and one data row.", rowCount: 0, columnCount: arr.length === 1 ? arr[0].length : 0 };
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
          let val = rowData[index] !== undefined ? rowData[index] : "";
          
          // Auto-cast types
          let finalVal: any = val;
          if (val !== "" && !isNaN(Number(val))) {
            finalVal = Number(val);
          } else if (val.toLowerCase() === "true") {
            finalVal = true;
          } else if (val.toLowerCase() === "false") {
            finalVal = false;
          } else if (val.toLowerCase() === "null") {
            finalVal = null;
          }

          if (parseNested && header.includes('.')) {
             deepSet(obj, header, finalVal);
          } else {
             obj[header] = finalVal;
          }
        });
        jsonArray.push(obj);
      }

      const formattedJson = minifyOutput 
         ? JSON.stringify(jsonArray) 
         : JSON.stringify(jsonArray, null, 2);

      return { jsonOutput: formattedJson, error: null, rowCount: jsonArray.length, columnCount: headers.length };

    } catch (e: any) {
      return { jsonOutput: "", error: "Failed to parse CSV. Please ensure formatting is correct.", rowCount: 0, columnCount: 0 };
    }
  }, [input, delimiter, parseNested, minifyOutput]);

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
      title="Advanced CSV to JSON"
      description="Convert CSV files or text directly into structured JSON arrays. Features automatic nested object reconstruction from dot-notation headers, smart type casting, and custom delimiters."
      slug="csv-to-json"
      howToUse={[
        "Step 1: Paste your raw CSV data into the left input box.",
        "Step 2: Ensure your first row contains your column headers (e.g. `id,name,role`).",
        "Step 3: Toggle 'Parse Nested Objects' if you want headers like `user.name` to be grouped into a `user` object.",
        "Step 4: Select your delimiter (Comma, Tab, or Semicolon).",
        "Step 5: Click 'Download Export' to safely save the file."
      ]}
      features={[
        "Deep Object Reconstruction: Automatically turns dot-notated columns like `contact.email` back into structured JSON nested objects.",
        "Smart Type Casting: Automatically converts text like '123' to Numbers, and 'true'/'false' to Booleans in the resulting JSON.",
        "Custom Delimiters: Import standard CSV, or switch to Tab-Separated Values (TSV) or Semicolon-Separated.",
        "100% Client-Side Engine: Your sensitive CSV/spreadsheet data is never uploaded to a server.",
        "Instantly handles multi-megabyte payloads directly in your browser memory."
      ]}
      faqs={[
        {
          question: "Can it handle commas inside a CSV column?",
          answer: "Yes! A common problem with basic parsers is that they split text on every comma. Our parser uses a rigorous state machine that respects double quotes. For example, `\"Dallas, TX\"` will correctly remain a single string."
        },
        {
          question: "What does 'Parse Nested Objects' do?",
          answer: "If you have a CSV column header named `user.name`, enabling this feature will instruct the parser to generate `{\"user\": {\"name\": \"John\"}}` instead of flatly mapping it to `{\"user.name\": \"John\"}`."
        },
        {
          question: "What happens if a row is missing data?",
          answer: "If a row has fewer columns than the header row, the missing keys will simply be assigned an empty string `\"\"` in the resulting JSON object."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        {/* Master Control Bar */}
        <div className="w-full bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
           
           <div className="flex flex-col gap-2 w-full lg:w-1/3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Delimiter Format</label>
              <div className="flex bg-input p-1 rounded-xl border border-border">
                <button 
                  onClick={() => setDelimiter(",")}
                  className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${delimiter === "," ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-surface"}`}
                >
                  Comma (CSV)
                </button>
                <button 
                  onClick={() => setDelimiter("\t")}
                  className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${delimiter === "\t" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-surface"}`}
                >
                  Tab (TSV)
                </button>
                <button 
                  onClick={() => setDelimiter(";")}
                  className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${delimiter === ";" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-surface"}`}
                >
                  Semicolon
                </button>
              </div>
           </div>

           <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <label className="flex items-center gap-3 cursor-pointer group bg-surface px-5 py-3.5 rounded-2xl border border-border hover:border-[#a855f7]/50 transition-colors shadow-sm">
                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${parseNested ? "bg-[#a855f7] border-[#a855f7] text-white shadow-md scale-105" : "bg-card border-input-border group-hover:border-[#a855f7]"}`}>
                  {parseNested && <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                </div>
                <div className="flex flex-col">
                   <span className="text-sm font-black text-foreground uppercase tracking-widest">Parse Nested</span>
                   <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Deep reconstruct objects</span>
                </div>
                <input type="checkbox" className="hidden" checked={parseNested} onChange={(e) => setParseNested(e.target.checked)} />
              </label>

              <label className="flex items-center gap-3 cursor-pointer group bg-surface px-5 py-3.5 rounded-2xl border border-border hover:border-primary/50 transition-colors shadow-sm">
                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${minifyOutput ? "bg-primary border-primary text-white shadow-md scale-105" : "bg-card border-input-border group-hover:border-primary"}`}>
                  {minifyOutput && <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                </div>
                <div className="flex flex-col">
                   <span className="text-sm font-black text-foreground uppercase tracking-widest">Minify Output</span>
                   <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Remove JSON whitespace</span>
                </div>
                <input type="checkbox" className="hidden" checked={minifyOutput} onChange={(e) => setMinifyOutput(e.target.checked)} />
              </label>
           </div>
        </div>

        {/* Live Analytics */}
        {!error && jsonOutput && (
          <div className="w-full grid grid-cols-2 bg-surface rounded-3xl border border-border shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-2">
             <div className="flex flex-col p-6 items-center justify-center border-r border-border bg-card">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Total Columns Detected</span>
                <span className="text-3xl font-black text-[#a855f7]">{columnCount}</span>
             </div>
             <div className="flex flex-col p-6 items-center justify-center bg-card">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Total Objects Created</span>
                <span className="text-3xl font-black text-primary">{rowCount}</span>
             </div>
          </div>
        )}

        {/* Error Bar */}
        {error && input && (
          <div className="w-full p-4 rounded-2xl bg-danger/10 border-2 border-danger/20 text-danger text-sm font-black flex items-center gap-3 animate-in slide-in-from-top-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
            Error: {error}
          </div>
        )}

        {/* Dual Panel Editor */}
        <div className="grid lg:grid-cols-2 gap-6 w-full">
          
          {/* Input Panel */}
          <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
             <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                <h3 className="font-black text-foreground flex items-center gap-2 uppercase tracking-widest text-sm">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                   Data Table Input
                </h3>
                <button 
                  onClick={() => setInput("")}
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-danger transition-colors bg-input px-3 py-1.5 rounded-md border border-border"
                >
                  Clear Input
                </button>
             </div>
             
             <textarea
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Paste CSV here...&#10;header1,header2&#10;value1,value2"
               className="w-full h-[500px] bg-input px-6 py-6 font-mono text-sm sm:text-base text-foreground focus:outline-none focus:ring-inset focus:ring-4 focus:ring-primary/20 resize-none whitespace-pre"
               spellCheck="false"
               style={{ whiteSpace: "pre" }} // Help with long rows
             />
          </div>

          {/* Output Panel */}
          <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
             <div className="bg-primary/10 px-6 py-4 border-b border-primary/20 flex justify-between items-center">
                <h3 className="font-black flex items-center gap-2 uppercase tracking-widest text-sm text-primary">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                   JSON Array Output
                </h3>
             </div>
             
             <div className="relative">
                <textarea
                  value={jsonOutput}
                  readOnly
                  placeholder="Converted output will appear here instantly..."
                  className="w-full h-[500px] px-6 py-6 font-mono text-sm sm:text-base focus:outline-none resize-none bg-primary/5 text-primary-foreground focus:ring-inset focus:ring-4 focus:ring-primary/20 whitespace-pre"
                  spellCheck="false"
                />
                
                {/* Floating Actions */}
                <div className="absolute bottom-6 right-6 flex gap-3">
                   <button 
                     onClick={handleCopy}
                     disabled={!jsonOutput}
                     className="px-6 py-3 bg-card text-foreground font-black uppercase tracking-widest rounded-xl hover:bg-surface transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 border border-border"
                   >
                     {isCopied ? "Copied!" : "Copy Data"}
                   </button>
                   <button 
                     onClick={handleDownload}
                     disabled={!jsonOutput}
                     className="px-6 py-3 font-black uppercase tracking-widest rounded-xl transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 bg-primary text-primary-foreground hover:bg-primary-hover"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                     <span className="hidden sm:inline">Export JSON</span>
                   </button>
                </div>
             </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
