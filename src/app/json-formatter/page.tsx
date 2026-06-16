"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

// --- Recursive Tree Component ---
const JsonNode = ({ data, name, isLast, depth = 0 }: { data: any; name?: string; isLast: boolean; depth?: number }) => {
  const [expanded, setExpanded] = useState(depth < 2);
  const isObject = data !== null && typeof data === "object";
  const isArray = Array.isArray(data);
  const type = isArray ? "array" : isObject ? "object" : typeof data;
  
  if (!isObject) {
    let valClass = "text-[#6A8759]"; // string
    if (type === "number") valClass = "text-[#6897BB]";
    if (type === "boolean") valClass = "text-[#CC7832]";
    if (data === null) valClass = "text-muted-foreground italic";

    return (
      <div className="font-mono text-sm leading-6" style={{ paddingLeft: `${depth * 20}px` }}>
        {name && <span className="text-[#9876AA]">"{name}"</span>}
        {name && <span className="text-foreground mx-1">:</span>}
        <span className={valClass}>
          {type === "string" ? `"${data}"` : String(data)}
        </span>
        {!isLast && <span className="text-foreground">,</span>}
      </div>
    );
  }

  const keys = Object.keys(data);
  const isEmpty = keys.length === 0;
  const bracketOpen = isArray ? "[" : "{";
  const bracketClose = isArray ? "]" : "}";

  if (isEmpty) {
    return (
      <div className="font-mono text-sm leading-6" style={{ paddingLeft: `${depth * 20}px` }}>
        {name && <span className="text-[#9876AA]">"{name}"</span>}
        {name && <span className="text-foreground mx-1">:</span>}
        <span className="text-foreground">{bracketOpen}{bracketClose}</span>
        {!isLast && <span className="text-foreground">,</span>}
      </div>
    );
  }

  return (
    <div className="font-mono text-sm leading-6">
      <div 
        className="flex items-center cursor-pointer hover:bg-muted/50 rounded px-1 -ml-1 transition-colors"
        style={{ paddingLeft: `${depth * 20}px` }}
        onClick={() => setExpanded(!expanded)}
      >
        <span className="inline-flex w-4 items-center justify-center text-muted-foreground hover:text-foreground">
          {expanded ? "▼" : "▶"}
        </span>
        {name && <span className="text-[#9876AA] ml-1">"{name}"</span>}
        {name && <span className="text-foreground mx-1">:</span>}
        <span className="text-foreground">{bracketOpen}</span>
        {!expanded && (
          <span className="text-muted-foreground mx-2 italic text-xs">
            {isArray ? `${keys.length} items` : `${keys.length} keys`}
          </span>
        )}
        {!expanded && <span className="text-foreground">{bracketClose}{!isLast ? "," : ""}</span>}
      </div>
      
      {expanded && (
        <>
          {keys.map((key, index) => (
            <JsonNode
              key={key}
              name={isArray ? undefined : key}
              data={data[key as keyof typeof data]}
              isLast={index === keys.length - 1}
              depth={depth + 1}
            />
          ))}
          <div style={{ paddingLeft: `${depth * 20 + 16}px` }}>
            <span className="text-foreground">{bracketClose}</span>
            {!isLast && <span className="text-foreground">,</span>}
          </div>
        </>
      )}
    </div>
  );
};
// --------------------------------

export default function JsonFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [parsedData, setParsedData] = useState<any>(null);
  const [error, setError] = useState("");
  const [indentSize, setIndentSize] = useState(2);
  const [copied, setCopied] = useState(false);
  
  // View states
  const [viewMode, setViewMode] = useState<"text" | "tree" | "csv">("text");
  const [sortKeys, setSortKeys] = useState(false);

  // Helper to recursively sort object keys
  const sortObjectKeys = (obj: any): any => {
    if (obj === null || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(sortObjectKeys);
    
    return Object.keys(obj)
      .sort()
      .reduce((result: any, key: string) => {
        result[key] = sortObjectKeys(obj[key]);
        return result;
      }, {});
  };

  // Convert flat JSON array to CSV
  const jsonToCsv = (obj: any): string => {
    if (!Array.isArray(obj) || obj.length === 0) {
      return "Error: JSON must be an array of objects to convert to CSV.";
    }
    
    // Get all unique keys from all objects
    const allKeys = new Set<string>();
    obj.forEach(item => {
      if (item && typeof item === 'object') {
        Object.keys(item).forEach(k => allKeys.add(k));
      }
    });

    const headers = Array.from(allKeys);
    if (headers.length === 0) return "Error: No valid keys found for CSV.";

    let csv = headers.join(",") + "\n";
    
    obj.forEach(item => {
      if (item && typeof item === 'object') {
        const row = headers.map(header => {
          let val = item[header];
          if (val === null || val === undefined) val = "";
          else if (typeof val === "object") val = JSON.stringify(val); // stringify nested objects
          else val = String(val);
          
          // Escape quotes and wrap in quotes if there's a comma
          if (val.includes(",") || val.includes('"') || val.includes("\n")) {
            val = `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        });
        csv += row.join(",") + "\n";
      }
    });
    return csv;
  };

  const processJson = (action: "format" | "minify") => {
    if (!input.trim()) {
       setError("Please enter some JSON first.");
       return;
    }
    try {
      let parsed = JSON.parse(input);
      
      if (sortKeys) {
         parsed = sortObjectKeys(parsed);
      }
      
      setParsedData(parsed);

      if (action === "minify") {
        setOutput(JSON.stringify(parsed));
        setViewMode("text");
      } else {
        setOutput(JSON.stringify(parsed, null, indentSize));
      }
      setError("");
    } catch (e: any) {
      // Try to extract line number from default V8 JSON parse error
      let msg = e.message || "Invalid JSON";
      setError(`Syntax Error: ${msg}. Please check your quotes, brackets, and ensure no trailing commas.`);
      setParsedData(null);
    }
  };

  const handleCopy = async () => {
    const textToCopy = viewMode === "csv" && parsedData ? jsonToCsv(parsedData) : output;
    if (textToCopy) {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const loadSample = () => {
    const sample = JSON.stringify(
      {
        "id": "12345",
        "name": "Jane Doe",
        "isActive": true,
        "balance": 1500.50,
        "roles": ["admin", "editor"],
        "metadata": {
          "lastLogin": "2026-06-16T12:00:00Z",
          "preferences": {
            "theme": "dark",
            "notifications": true
          }
        },
        "tags": null
      },
      null,
      2
    );
    setInput(sample);
    setOutput("");
    setParsedData(null);
    setError("");
    setViewMode("text");
  };

  const loadSampleArray = () => {
     const sample = JSON.stringify([
       { id: 1, name: "Alice", dept: "Engineering", salary: 90000 },
       { id: 2, name: "Bob", dept: "Marketing", salary: 65000 },
       { id: 3, name: "Charlie", dept: "Sales", salary: 85000, region: "NA" }
     ], null, 2);
     setInput(sample);
     setOutput("");
     setParsedData(null);
     setError("");
     setViewMode("text");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
         setInput(ev.target.result.toString());
         setError("");
      }
    };
    reader.readAsText(file);
  };

  const handleDownload = () => {
    let content = output;
    let filename = "formatted.json";
    let type = "application/json";

    if (viewMode === "csv" && parsedData) {
       content = jsonToCsv(parsedData);
       filename = "data.csv";
       type = "text/csv";
    }

    if (!content) return;
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = filename;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  return (
    <ToolLayout
      title="Advanced JSON Formatter"
      description="Format, validate, and beautify JSON data. Features an interactive Tree Viewer, alphabetical key sorting, and CSV conversion."
      slug="json-formatter"
      howToUse={[
        "Paste your raw JSON string or click 'Upload JSON' to select a local file.",
        "Adjust configurations: set indentation spaces and choose if you want to sort keys alphabetically.",
        "Click 'Format & Validate' to instantly beautify the JSON and check for syntax errors.",
        "Click 'Minify' to strip all whitespace for production use.",
        "Use the Output Tabs to switch between raw Text view, interactive Tree View, and CSV format.",
        "Click the Download button to save the current output view as a local file (.json or .csv).",
      ]}
      features={[
        "Interactive Tree Viewer: Navigate large JSON objects by collapsing and expanding nested nodes",
        "JSON to CSV Conversion: Instantly export flat arrays of objects to Excel-ready CSV files",
        "Alphabetical Key Sorting: Automatically sort all nested keys A-Z for easier comparison",
        "Syntax Validation: Catches trailing commas, missing quotes, and structural errors",
        "Adjustable indentation settings (2 or 4 spaces) and instant Minification",
        "One-click copy to clipboard and file exporting",
        "100% Client-Side Processing: Your sensitive API data never leaves your browser",
      ]}
      faqs={[
        {
          question: "What is an Interactive Tree View?",
          answer: "When dealing with massive JSON payloads (like 10,000 lines long), reading raw text is difficult. The Tree View visually parses the JSON into folders and items, allowing you to click to expand or collapse specific nested objects and arrays.",
        },
        {
          question: "How does JSON to CSV conversion work?",
          answer: "If your JSON is an Array of Objects (e.g., a list of users from a database), the tool will extract all unique keys and turn them into column headers, then map each object to a row. You can view the CSV instantly or download it for Excel.",
        },
        {
          question: "Why would I want to sort my JSON keys?",
          answer: "If you are trying to compare two different JSON payloads (e.g., checking for differences between a staging API and a production API), sorting the keys alphabetically ensures the structure is identical, making 'Diff checking' much easier.",
        },
        {
          question: "Is my JSON data kept private?",
          answer: "Absolutely. Most online JSON formatters send your data to a remote server. This tool is built entirely in local JavaScript, meaning your data is processed directly inside your own computer's browser and is never transmitted anywhere.",
        },
      ]}
    >
      
      {/* Top Controls Dashboard */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm mb-6 flex flex-col sm:flex-row gap-4 items-end sm:items-center justify-between">
         <div className="flex flex-wrap gap-2">
           <button
             onClick={() => processJson("format")}
             className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold tracking-wide text-primary-foreground hover:bg-primary-hover shadow-sm transition-all"
           >
             Format & Validate
           </button>
           <button
             onClick={() => processJson("minify")}
             className="rounded-lg bg-surface border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-all"
           >
             Minify
           </button>
           <div className="h-10 w-px bg-border hidden sm:block mx-2"></div>
           <button
             onClick={loadSample}
             className="rounded-lg bg-muted px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-border hover:text-foreground transition-all"
           >
             Sample Object
           </button>
           <button
             onClick={loadSampleArray}
             className="rounded-lg bg-muted px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-border hover:text-foreground transition-all"
           >
             Sample Array (CSV)
           </button>
         </div>

         <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            <label className="flex items-center gap-2 cursor-pointer bg-primary/5 border border-primary/20 px-3 py-2 rounded-lg">
               <span className="text-sm font-medium text-primary">Upload File</span>
               <input type="file" accept=".json,application/json" className="hidden" onChange={handleFileUpload} />
            </label>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Spaces:</label>
              <select
                value={indentSize}
                onChange={(e) => setIndentSize(parseInt(e.target.value))}
                className="rounded-md border border-input-border bg-input px-2 py-1 text-sm font-mono text-foreground focus:border-primary focus:outline-none"
              >
                <option value={2}>2</option>
                <option value={4}>4</option>
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={sortKeys} onChange={(e) => setSortKeys(e.target.checked)} className="accent-primary w-4 h-4" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sort Keys A-Z</span>
            </label>
         </div>
      </div>

      {/* Editor Layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Panel */}
        <div className="flex flex-col h-full">
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-bold text-foreground uppercase tracking-wider">
              Input
            </label>
            <span className="text-xs text-muted-foreground">{input.length.toLocaleString()} chars</span>
          </div>
          <div className="relative flex-1 min-h-[500px]">
             <textarea
               value={input}
               onChange={(e) => {
                 setInput(e.target.value);
                 if (error) setError("");
               }}
               placeholder='Paste your JSON data here...\n\n{\n  "key": "value"\n}'
               className="absolute inset-0 w-full resize-none rounded-xl border border-input-border bg-input p-5 font-mono text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none shadow-inner"
               spellCheck={false}
             />
          </div>
          
          {error && (
            <div className="mt-4 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger flex items-start gap-3 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
              <div>
                 <strong className="block mb-1 font-bold">Parsing Failed</strong>
                 {error}
              </div>
            </div>
          )}
        </div>

        {/* Output Panel */}
        <div className="flex flex-col h-full">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex bg-muted p-1 rounded-lg">
               <button 
                  onClick={() => setViewMode("text")}
                  disabled={!parsedData}
                  className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${viewMode === "text" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:hover:text-muted-foreground"}`}
               >
                 Raw
               </button>
               <button 
                  onClick={() => setViewMode("tree")}
                  disabled={!parsedData}
                  className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${viewMode === "tree" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:hover:text-muted-foreground"}`}
               >
                 Tree View
               </button>
               <button 
                  onClick={() => setViewMode("csv")}
                  disabled={!parsedData || !Array.isArray(parsedData)}
                  className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${viewMode === "csv" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:hover:text-muted-foreground"}`}
                  title={!parsedData ? "" : !Array.isArray(parsedData) ? "JSON must be an Array to convert to CSV" : "View as CSV"}
               >
                 CSV
               </button>
            </div>
            
            <div className="flex gap-2">
               <button
                 onClick={handleCopy}
                 disabled={!parsedData}
                 className="flex items-center gap-1.5 rounded-lg bg-surface border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50"
               >
                 {copied ? "Copied!" : "Copy"}
               </button>
               <button
                 onClick={handleDownload}
                 disabled={!parsedData}
                 className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
               >
                 Download
               </button>
            </div>
          </div>
          
          <div className="relative flex-1 min-h-[500px] rounded-xl border border-input-border bg-[#2b2b2b] overflow-hidden shadow-inner flex flex-col">
             {!parsedData ? (
                <div className="flex-1 flex items-center justify-center">
                   <p className="text-[#808080] font-mono text-sm">Output will appear here...</p>
                </div>
             ) : viewMode === "tree" ? (
                <div className="flex-1 overflow-auto p-5 scrollbar-thin">
                   <JsonNode data={parsedData} isLast={true} />
                </div>
             ) : viewMode === "csv" ? (
                <textarea
                  readOnly
                  value={jsonToCsv(parsedData)}
                  className="flex-1 w-full resize-none bg-transparent p-5 font-mono text-sm leading-relaxed text-[#A9B7C6] focus:outline-none"
                  spellCheck={false}
                />
             ) : (
                <textarea
                  readOnly
                  value={output}
                  className="flex-1 w-full resize-none bg-transparent p-5 font-mono text-sm leading-relaxed text-[#A9B7C6] focus:outline-none"
                  spellCheck={false}
                />
             )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
