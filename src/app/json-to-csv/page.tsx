"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function JsonToCsvPage() {
  const [input, setInput] = useState<string>("[\n  {\n    \"id\": 1,\n    \"name\": \"John Doe\",\n    \"role\": \"Developer\",\n    \"contact\": {\n      \"email\": \"john@example.com\",\n      \"phone\": \"555-1234\"\n    }\n  },\n  {\n    \"id\": 2,\n    \"name\": \"Jane Smith\",\n    \"role\": \"Designer\",\n    \"contact\": {\n      \"email\": \"jane@example.com\",\n      \"phone\": \"555-9876\"\n    }\n  }\n]");
  const [delimiter, setDelimiter] = useState<string>(",");
  const [flattenObjects, setFlattenObjects] = useState<boolean>(true);
  const [isCopied, setIsCopied] = useState(false);

  // Helper to recursively flatten an object
  const flattenObj = (ob: any, prefix = "") => {
    let result: any = {};
    for (const i in ob) {
      if ((typeof ob[i]) === 'object' && ob[i] !== null && !Array.isArray(ob[i])) {
        const temp = flattenObj(ob[i], prefix + i + '.');
        for (const j in temp) {
          result[j] = temp[j];
        }
      } else {
        result[prefix + i] = ob[i];
      }
    }
    return result;
  };

  const { csv, error, rowCount, columnCount } = useMemo(() => {
    if (!input.trim()) return { csv: "", error: null, rowCount: 0, columnCount: 0 };

    try {
      let data = JSON.parse(input);

      // Smart Array detection: if it's an object with a single root array (like `{ data: [...] }`), extract it.
      if (typeof data === "object" && !Array.isArray(data) && data !== null) {
         const keys = Object.keys(data);
         if (keys.length === 1 && Array.isArray(data[keys[0]])) {
            data = data[keys[0]];
         } else {
            // Otherwise, treat the single object as a 1-item array
            data = [data];
         }
      }

      if (!Array.isArray(data) || data.length === 0) {
        return { csv: "", error: "Valid JSON Array required (e.g. [{...}, {...}]).", rowCount: 0, columnCount: 0 };
      }

      // Optionally flatten objects
      let processedData = data;
      if (flattenObjects) {
         processedData = data.map(item => typeof item === 'object' && item !== null ? flattenObj(item) : item);
      }

      // Collect all unique keys from all objects to form the headers
      const keys = new Set<string>();
      processedData.forEach(item => {
        if (typeof item === "object" && item !== null) {
          Object.keys(item).forEach(k => keys.add(k));
        } else {
          keys.add("value"); // Primitive array
        }
      });

      const headers = Array.from(keys);
      if (headers.length === 0) {
        return { csv: "", error: "JSON objects are empty or invalid.", rowCount: 0, columnCount: 0 };
      }

      // Helper to escape CSV values based on the chosen delimiter
      const escapeValue = (val: any) => {
        if (val === null || val === undefined) return "";
        let str = typeof val === "object" ? JSON.stringify(val) : String(val);
        // If the string contains the delimiter, a quote, or a newline, we must wrap it in quotes and escape internal quotes
        if (str.includes(delimiter) || str.includes("\"") || str.includes("\n") || str.includes("\r")) {
          str = `"${str.replace(/"/g, "\"\"")}"`;
        }
        return str;
      };

      // Generate CSV Rows
      const csvRows = [];
      
      // Header Row
      csvRows.push(headers.map(escapeValue).join(delimiter));

      // Data Rows
      processedData.forEach(item => {
        if (typeof item === "object" && item !== null) {
           const row = headers.map(header => escapeValue(item[header]));
           csvRows.push(row.join(delimiter));
        } else {
           // For arrays of primitives
           csvRows.push(escapeValue(item));
        }
      });

      return { csv: csvRows.join("\n"), error: null, rowCount: data.length, columnCount: headers.length };

    } catch (e: any) {
      return { csv: "", error: "Invalid JSON format. Please check for syntax errors.", rowCount: 0, columnCount: 0 };
    }
  }, [input, delimiter, flattenObjects]);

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
    // Set file extension based on delimiter
    let ext = "csv";
    if (delimiter === "\t") ext = "tsv";
    if (delimiter === ";") ext = "csv"; 
    link.download = `data_export.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="Advanced JSON to CSV"
      description="Convert complex JSON arrays into perfectly formatted CSV files. Features automatic object flattening, custom delimiters, and smart array detection for nested API responses."
      slug="json-to-csv"
      howToUse={[
        "Step 1: Paste your raw JSON data into the left input box.",
        "Step 2: Ensure your JSON is formatted as an Array of Objects, or an object containing an array.",
        "Step 3: Toggle 'Flatten Nested Objects' to break down complex inner JSON into top-level columns like 'user.address.city'.",
        "Step 4: Select your preferred delimiter (Comma, Tab, or Semicolon).",
        "Step 5: Click 'Download Export' to safely save the file."
      ]}
      features={[
        "Smart Flattening Engine: Automatically converts nested JSON structures into dot-notated columns (e.g. `contact.email`).",
        "Smart Root Array Detection: Automatically finds the root array even if your JSON is wrapped in `{ \"data\": [...] }`.",
        "Custom Delimiters: Export as a standard CSV, or switch to Tab-Separated Values (TSV) or Semicolon-Separated.",
        "100% Client-Side Engine: Your sensitive customer/API data is never uploaded to a server.",
        "Instantly handles multi-megabyte JSON payloads directly in your browser memory."
      ]}
      faqs={[
        {
          question: "What is CSV vs TSV?",
          answer: "CSV uses commas to separate columns, which is the default for Excel. TSV uses tabs instead, which is often better when your data naturally contains lots of commas (like addresses) to prevent parsing errors."
        },
        {
          question: "What does 'Flatten Nested Objects' do?",
          answer: "If your JSON looks like `{\"user\": {\"name\": \"John\"}}`, a standard converter will just output the string `{\"name\": \"John\"}` into a single Excel cell. Our flattening engine will instead create a new column called `user.name` with the value `John`, making the data perfectly searchable in Excel."
        },
        {
          question: "What if my JSON objects have different keys?",
          answer: "The tool is smart enough to scan every object in the array to collect all unique keys. If an object is missing a key, that cell will simply be left blank in the CSV."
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
              <label className="flex items-center gap-3 cursor-pointer group bg-surface px-5 py-3.5 rounded-2xl border border-border hover:border-[#0ea5e9]/50 transition-colors shadow-sm">
                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${flattenObjects ? "bg-[#0ea5e9] border-[#0ea5e9] text-white shadow-md scale-105" : "bg-card border-input-border group-hover:border-[#0ea5e9]"}`}>
                  {flattenObjects && <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                </div>
                <div className="flex flex-col">
                   <span className="text-sm font-black text-foreground uppercase tracking-widest">Flatten Objects</span>
                   <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Expand Nested JSON keys</span>
                </div>
                <input type="checkbox" className="hidden" checked={flattenObjects} onChange={(e) => setFlattenObjects(e.target.checked)} />
              </label>
           </div>
        </div>

        {/* Live Analytics */}
        {!error && csv && (
          <div className="w-full grid grid-cols-2 bg-surface rounded-3xl border border-border shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-2">
             <div className="flex flex-col p-6 items-center justify-center border-r border-border bg-card">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Total Columns</span>
                <span className="text-3xl font-black text-[#0ea5e9]">{columnCount}</span>
             </div>
             <div className="flex flex-col p-6 items-center justify-center bg-card">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Total Rows Extracted</span>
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
                   JSON Array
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
               placeholder="Paste JSON Array here..."
               className="w-full h-[500px] bg-input px-6 py-6 font-mono text-sm sm:text-base text-foreground focus:outline-none focus:ring-inset focus:ring-4 focus:ring-primary/20 resize-none whitespace-pre"
               spellCheck="false"
             />
          </div>

          {/* Output Panel */}
          <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
             <div className="bg-primary/10 px-6 py-4 border-b border-primary/20 flex justify-between items-center">
                <h3 className="font-black flex items-center gap-2 uppercase tracking-widest text-sm text-primary">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                   Data Table Output
                </h3>
             </div>
             
             <div className="relative">
                <textarea
                  value={csv}
                  readOnly
                  placeholder="Converted output will appear here instantly..."
                  className="w-full h-[500px] px-6 py-6 font-mono text-sm sm:text-base focus:outline-none resize-none bg-primary/5 text-primary-foreground focus:ring-inset focus:ring-4 focus:ring-primary/20"
                  spellCheck="false"
                  style={{ whiteSpace: "pre" }}
                />
                
                {/* Floating Actions */}
                <div className="absolute bottom-6 right-6 flex gap-3">
                   <button 
                     onClick={handleCopy}
                     disabled={!csv}
                     className="px-6 py-3 bg-card text-foreground font-black uppercase tracking-widest rounded-xl hover:bg-surface transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 border border-border"
                   >
                     {isCopied ? "Copied!" : "Copy Data"}
                   </button>
                   <button 
                     onClick={handleDownload}
                     disabled={!csv}
                     className="px-6 py-3 font-black uppercase tracking-widest rounded-xl transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 bg-primary text-primary-foreground hover:bg-primary-hover"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                     <span className="hidden sm:inline">Export {delimiter === '\t' ? 'TSV' : 'CSV'}</span>
                   </button>
                </div>
             </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
