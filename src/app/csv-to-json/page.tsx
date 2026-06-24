"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CsvToJsonPage() {
  const [input, setInput] = useState<string>(
    "id,user.name,user.role,skills,isActive\n1,John Doe,Developer,\"React, Node, SQL\",true\n2,Jane Smith,Designer,\"Figma, Photoshop\",false"
  );
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  const [delimiterType, setDelimiterType] = useState<string>(",");
  const [customDelimiter, setCustomDelimiter] = useState<string>("|");
  const [parseNested, setParseNested] = useState<boolean>(true);
  const [minifyOutput, setMinifyOutput] = useState<boolean>(false);
  const [indentSpacing, setIndentSpacing] = useState<string>("2");
  const [smartCasting, setSmartCasting] = useState<boolean>(true);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"text" | "table">("text");
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to deep set a value in an object based on dot-notation path
  const deepSet = (obj: any, path: string, value: any) => {
    const parts = path.split(".");
    let current = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]]) {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  };

  // Helper to retrieve flat headers from parsed objects
  const getFlatHeaders = (data: any[]) => {
    if (data.length === 0) return [];
    const paths = new Set<string>();
    const collectPaths = (obj: any, prefix = "") => {
      if (typeof obj !== "object" || obj === null) return;
      Object.keys(obj).forEach((key) => {
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof obj[key] === "object" && obj[key] !== null && !Array.isArray(obj[key])) {
          collectPaths(obj[key], path);
        } else {
          paths.add(path);
        }
      });
    };
    data.slice(0, 5).forEach((item) => collectPaths(item));
    return Array.from(paths);
  };

  // Helper to retrieve values from nested objects using dot-notation paths
  const getNestedValue = (obj: any, path: string): any => {
    const parts = path.split(".");
    let current = obj;
    for (let part of parts) {
      if (current === null || current === undefined) return "";
      current = current[part];
    }
    if (typeof current === "object" && current !== null) {
      return JSON.stringify(current);
    }
    return current === undefined || current === null ? "" : String(current);
  };

  // Delimiter computation
  const actualDelimiter = useMemo(() => {
    if (delimiterType === "custom") {
      return customDelimiter || ",";
    }
    return delimiterType;
  }, [delimiterType, customDelimiter]);

  // Indentation format computation
  const indentValue = useMemo(() => {
    if (indentSpacing === "tab") return "\t";
    const num = parseInt(indentSpacing, 10);
    return isNaN(num) ? 2 : num;
  }, [indentSpacing]);

  // Parser operation with execution time measurement
  const { jsonOutput, error, rowCount, columnCount, parsedData, parseTime } = useMemo(() => {
    if (!input.trim()) return { jsonOutput: "", error: null, rowCount: 0, columnCount: 0, parsedData: [], parseTime: 0 };

    const startTime = performance.now();
    try {
      // Robust client-side CSV Parser state machine
      const arr: string[][] = [];
      let quote = false;
      let row = 0;
      let col = 0;
      const delim = actualDelimiter;

      for (let c = 0; c < input.length; c++) {
        let cc = input[c];
        let nc = input[c + 1];

        arr[row] = arr[row] || [];
        arr[row][col] = arr[row][col] || "";

        if (cc === '"' && quote && nc === '"') {
          arr[row][col] += cc;
          ++c;
          continue;
        }
        if (cc === '"') {
          quote = !quote;
          continue;
        }
        if (cc === delim && !quote) {
          ++col;
          continue;
        }
        if (cc === "\r" && nc === "\n" && !quote) {
          ++row;
          col = 0;
          ++c;
          continue;
        }
        if (cc === "\n" && !quote) {
          ++row;
          col = 0;
          continue;
        }
        if (cc === "\r" && !quote) {
          ++row;
          col = 0;
          continue;
        }
        arr[row][col] += cc;
      }

      if (arr.length < 2) {
        const endTime = performance.now();
        return {
          jsonOutput: "[]",
          error: "CSV must contain at least a header row and one data row.",
          rowCount: 0,
          columnCount: arr.length === 1 ? arr[0].length : 0,
          parsedData: [],
          parseTime: Math.round((endTime - startTime) * 100) / 100,
        };
      }

      // First row is the header
      const headers = arr[0].map((h) => h.trim());

      const jsonArray = [];
      for (let i = 1; i < arr.length; i++) {
        const rowData = arr[i];
        if (rowData.length === 1 && rowData[0].trim() === "") continue;

        const obj: any = {};
        headers.forEach((header, index) => {
          let val = rowData[index] !== undefined ? rowData[index] : "";
          let finalVal: any = val;

          if (smartCasting) {
            if (val !== "" && !isNaN(Number(val))) {
              finalVal = Number(val);
            } else if (val.toLowerCase() === "true") {
              finalVal = true;
            } else if (val.toLowerCase() === "false") {
              finalVal = false;
            } else if (val.toLowerCase() === "null") {
              finalVal = null;
            }
          }

          if (parseNested && header.includes(".")) {
            deepSet(obj, header, finalVal);
          } else {
            obj[header] = finalVal;
          }
        });
        jsonArray.push(obj);
      }

      const formattedJson = minifyOutput
        ? JSON.stringify(jsonArray)
        : JSON.stringify(jsonArray, null, indentValue);

      const endTime = performance.now();
      return {
        jsonOutput: formattedJson,
        error: null,
        rowCount: jsonArray.length,
        columnCount: headers.length,
        parsedData: jsonArray,
        parseTime: Math.round((endTime - startTime) * 100) / 100,
      };
    } catch (e: any) {
      const endTime = performance.now();
      return {
        jsonOutput: "",
        error: "Failed to parse CSV. Please ensure formatting is correct.",
        rowCount: 0,
        columnCount: 0,
        parsedData: [],
        parseTime: Math.round((endTime - startTime) * 100) / 100,
      };
    }
  }, [input, actualDelimiter, parseNested, minifyOutput, indentValue, smartCasting]);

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
    link.download = fileName ? fileName.replace(/\.[^/.]+$/, ".json") : "data.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const loadSample = () => {
    setInput(
      "id,user.name,user.role,skills,isActive\n1,John Doe,Developer,\"React, Node, SQL\",true\n2,Jane Smith,Designer,\"Figma, Photoshop\",false"
    );
    setFileName(null);
    setFileSize(null);
  };

  // Drag and Drop implementation
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    setFileSize(file.size);
    if (file.name.endsWith(".tsv")) {
      setDelimiterType("\t");
    } else if (file.name.endsWith(".csv")) {
      setDelimiterType(",");
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setInput(text);
    };
    reader.readAsText(file);
  };

  const flatHeaders = useMemo(() => getFlatHeaders(parsedData), [parsedData]);
  const previewRows = useMemo(() => parsedData.slice(0, 10), [parsedData]);

  return (
    <ToolLayout
      title="Advanced CSV to JSON Converter"
      description="Convert CSV files or raw text into perfectly structured JSON arrays. Features automatic nested object reconstruction from dot-notation headers, smart type casting, and custom delimiters."
      slug="csv-to-json"
      howToUse={[
        "Step 1: Upload a file (.csv, .tsv, .txt) or paste raw CSV text into the input panel.",
        "Step 2: Define your delimiter (Comma, Semicolon, Tab, or type a custom character).",
        "Step 3: Toggle 'Smart Type Casting' and 'Parse Nested Objects' based on your CSV's format.",
        "Step 4: View parsing benchmarks and review the output via Code View or Grid Preview.",
        "Step 5: Copy the output to your clipboard or download it directly as a formatted .json file."
      ]}
      features={[
        "Deep Nested Objects: Turns dotted headers like 'user.profile.age' into deep nested JSON structures automatically.",
        "Auto Type Casting: Automatically parses numbers, true/false booleans, and null values instead of leaving everything as strings.",
        "Integrated Drag & Drop: Drag files directly onto the input box to instantly import them locally.",
        "Live Grid Preview: Visually inspect parsed data formatted into a clean, searchable HTML table.",
        "100% Client-Side Engine: Complete local processing ensures secure data handling. No server uploads."
      ]}
      faqs={[
        {
          question: "How does deep object parsing work?",
          answer: "If you have headers like 'user.name' and 'user.email', checking 'Parse Nested' will group them into a 'user' object: { 'user': { 'name': '...', 'email': '...' } }."
        },
        {
          question: "Can I use custom delimiters?",
          answer: "Yes! Choose the 'Custom' option in the delimiter bar and input any character (e.g. '|', '#', or '^') to parse non-standard datasets."
        },
        {
          question: "What is 'Smart Type Casting'?",
          answer: "By default, raw CSV values are parsed as text strings. Casting converts numeric text into JavaScript Numbers, and 'true'/'false' values into actual Boolean types."
        }
      ]}
    >
      <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full items-start">
        
        {/* Master Control Bar */}
        <div className="w-full bg-card p-6 rounded-3xl border border-border shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Delimiter Column */}
          <div className="flex flex-col gap-2.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
              Delimiter Format
            </label>
            <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-border">
              <button
                onClick={() => setDelimiterType(",")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer focus:outline-none ${
                  delimiterType === ","
                    ? "bg-cyan-500 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Comma
              </button>
              <button
                onClick={() => setDelimiterType("\t")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer focus:outline-none ${
                  delimiterType === "\t"
                    ? "bg-cyan-500 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Tab
              </button>
              <button
                onClick={() => setDelimiterType(";")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer focus:outline-none ${
                  delimiterType === ";"
                    ? "bg-cyan-500 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Semicolon
              </button>
              <button
                onClick={() => setDelimiterType("custom")}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer focus:outline-none ${
                  delimiterType === "custom"
                    ? "bg-cyan-500 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Custom
              </button>
            </div>

            {delimiterType === "custom" && (
              <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/40 p-2.5 rounded-xl border border-border mt-1 animate-in slide-in-from-top-2 duration-150">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Custom Character</span>
                <input
                  type="text"
                  value={customDelimiter}
                  onChange={(e) => setCustomDelimiter(e.target.value.slice(0, 1))}
                  maxLength={1}
                  className="w-10 h-8 bg-card border border-border text-foreground font-mono text-center rounded-lg focus:border-cyan-500 focus:outline-none text-xs"
                  placeholder="|"
                />
              </div>
            )}
          </div>

          {/* Settings Column */}
          <div className="lg:col-span-2 flex flex-col gap-2.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">
              Parsing & Formatting Options
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Parse Nested */}
              <label className="flex items-center justify-between cursor-pointer group bg-zinc-50 dark:bg-zinc-900/40 px-4 py-3 rounded-2xl border border-border hover:border-cyan-500/50 transition-colors shadow-sm">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-foreground uppercase tracking-widest">Nested Objects</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Deep structures
                  </span>
                </div>
                <div
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors relative flex items-center shrink-0 ml-2 ${
                    parseNested ? "bg-cyan-500" : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      parseNested ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={parseNested}
                  onChange={(e) => setParseNested(e.target.checked)}
                />
              </label>

              {/* Smart Casting */}
              <label className="flex items-center justify-between cursor-pointer group bg-zinc-50 dark:bg-zinc-900/40 px-4 py-3 rounded-2xl border border-border hover:border-cyan-500/50 transition-colors shadow-sm">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-foreground uppercase tracking-widest">Smart Casting</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Auto-cast types
                  </span>
                </div>
                <div
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors relative flex items-center shrink-0 ml-2 ${
                    smartCasting ? "bg-cyan-500" : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      smartCasting ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={smartCasting}
                  onChange={(e) => setSmartCasting(e.target.checked)}
                />
              </label>

              {/* Minify & Spacing Grid */}
              <div className="flex flex-col gap-2 bg-zinc-50 dark:bg-zinc-900/40 p-3.5 rounded-2xl border border-border shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-foreground uppercase tracking-widest">Minify</span>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                      Remove spacing
                    </span>
                  </div>
                  <label className="relative flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={minifyOutput}
                      onChange={(e) => setMinifyOutput(e.target.checked)}
                    />
                    <div
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors relative flex items-center shrink-0 ${
                        minifyOutput ? "bg-cyan-500" : "bg-zinc-200 dark:bg-zinc-800"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                          minifyOutput ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </div>
                  </label>
                </div>
                {!minifyOutput && (
                  <div className="flex items-center justify-between border-t border-border pt-1.5 mt-1.5 animate-in fade-in duration-200">
                    <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Indent:</span>
                    <select
                      value={indentSpacing}
                      onChange={(e) => setIndentSpacing(e.target.value)}
                      className="bg-card text-[10px] font-bold text-foreground border border-border rounded-lg px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    >
                      <option value="2">2 Spaces</option>
                      <option value="4">4 Spaces</option>
                      <option value="tab">Tab</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compact Live Analytics */}
        <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card px-5 py-3.5 rounded-2xl border border-border shadow-sm flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Rows Parsed
            </span>
            <span className="text-lg font-black text-cyan-500">{rowCount}</span>
          </div>
          <div className="bg-card px-5 py-3.5 rounded-2xl border border-border shadow-sm flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Columns
            </span>
            <span className="text-lg font-black text-cyan-500">{columnCount}</span>
          </div>
          <div className="bg-card px-5 py-3.5 rounded-2xl border border-border shadow-sm flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Size Ratio
            </span>
            <div className="flex items-end gap-1.5 leading-none">
              <span className="text-[10px] font-semibold text-foreground">
                {(input.length / 1024).toFixed(1)}K → {(jsonOutput.length / 1024).toFixed(1)}K
              </span>
              {input.length > 0 && (
                <span className={`text-[9px] font-black uppercase ${jsonOutput.length < input.length ? "text-success" : "text-amber-500"}`}>
                  ({jsonOutput.length < input.length ? "-" : "+"}
                  {Math.abs(((jsonOutput.length - input.length) / Math.max(input.length, 1)) * 100).toFixed(0)}%)
                </span>
              )}
            </div>
          </div>
          <div className="bg-card px-5 py-3.5 rounded-2xl border border-border shadow-sm flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Speed
            </span>
            <span className="text-lg font-black text-cyan-500">{isMounted && input ? `${parseTime} ms` : "0 ms"}</span>
          </div>
        </div>

        {/* Error Bar */}
        {error && input && (
          <div className="w-full p-4 rounded-2xl bg-danger/10 border-2 border-danger/20 text-danger text-sm font-black flex items-center gap-3 animate-in slide-in-from-top-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
            Error: {error}
          </div>
        )}

        {/* Hidden File Picker */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".csv,.tsv,.txt"
          className="hidden"
        />

        {/* Dual Panel Editor */}
        <div className="grid lg:grid-cols-2 gap-6 w-full">
          {/* Input Panel */}
          <div 
            className="relative flex flex-col rounded-3xl border border-border bg-card shadow-md overflow-hidden"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="bg-zinc-100 dark:bg-zinc-900/60 px-6 py-4 border-b border-border flex justify-between items-center h-14 shrink-0">
              <div className="flex items-center gap-3 overflow-hidden mr-2">
                <h3 className="font-black text-foreground flex items-center gap-2 uppercase tracking-widest text-xs shrink-0">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  >
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                  CSV Input
                </h3>
                {fileName && (
                  <div className="flex items-center gap-1 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded-md text-[9px] font-bold border border-cyan-500/20 max-w-[150px] overflow-hidden truncate">
                    <span className="truncate">{fileName}</span>
                    <button
                      onClick={() => {
                        setFileName(null);
                        setFileSize(null);
                        setInput("");
                      }}
                      className="text-cyan-600 dark:text-cyan-400 hover:text-danger ml-1 font-bold bg-transparent border-0 cursor-pointer p-0 focus:outline-none"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-cyan-500 transition-colors bg-zinc-200 dark:bg-zinc-800 px-2.5 py-1.5 rounded-md border border-border cursor-pointer focus:outline-none flex items-center gap-1"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Upload
                </button>
                <button
                  onClick={loadSample}
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-cyan-500 transition-colors bg-zinc-200 dark:bg-zinc-800 px-2.5 py-1.5 rounded-md border border-border cursor-pointer focus:outline-none"
                >
                  Sample
                </button>
                <button
                  onClick={() => { setInput(""); setFileName(null); setFileSize(null); }}
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-danger transition-colors bg-zinc-200 dark:bg-zinc-800 px-2.5 py-1.5 rounded-md border border-border cursor-pointer focus:outline-none"
                >
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste CSV here...&#10;header1,header2&#10;value1,value2"
              className="w-full h-[500px] bg-zinc-50 dark:bg-zinc-950/40 text-zinc-800 dark:text-zinc-100 px-6 py-6 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 resize-none whitespace-pre border-none rounded-b-3xl"
              spellCheck="false"
              style={{ whiteSpace: "pre" }}
            />

            {/* Drag and Drop Overlay inside editor */}
            {isDragging && (
              <div className="absolute inset-0 bg-cyan-500/5 dark:bg-cyan-950/20 backdrop-blur-[2px] border-2 border-dashed border-cyan-500 rounded-3xl flex flex-col items-center justify-center gap-2 pointer-events-none z-10 animate-in fade-in duration-100">
                <svg
                  className="w-10 h-10 text-cyan-500 animate-bounce"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <span className="text-xs font-bold text-cyan-500 uppercase tracking-widest">Drop file to import data</span>
              </div>
            )}
          </div>

          {/* Output Panel */}
          <div className="flex flex-col rounded-3xl border border-border bg-card shadow-md overflow-hidden">
            {/* View Tabs */}
            <div className="bg-zinc-100 dark:bg-zinc-900/60 px-6 py-4 border-b border-border flex justify-between items-center h-14 shrink-0">
              <div className="flex bg-zinc-200 dark:bg-zinc-800 p-0.5 rounded-lg border border-border">
                <button
                  onClick={() => setActiveTab("text")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer focus:outline-none ${
                    activeTab === "text"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Code View
                </button>
                <button
                  onClick={() => setActiveTab("table")}
                  disabled={!!error || !jsonOutput}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer focus:outline-none ${
                    activeTab === "table"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  Grid Preview
                </button>
              </div>
              <h3 className="font-black text-cyan-500 flex items-center gap-2 uppercase tracking-widest text-xs">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
                JSON Output
              </h3>
            </div>

            {/* Panel Body depending on active view tab */}
            {activeTab === "text" ? (
              <div className="relative">
                <textarea
                  value={jsonOutput}
                  readOnly
                  placeholder="Converted output will appear here instantly..."
                  className="w-full h-[500px] bg-zinc-50 dark:bg-zinc-950/40 text-zinc-800 dark:text-zinc-100 px-6 py-6 font-mono text-sm leading-relaxed focus:outline-none resize-none whitespace-pre border-none rounded-b-3xl"
                  spellCheck="false"
                />

                {/* Floating Actions */}
                <div className="absolute bottom-6 right-6 flex gap-3">
                  <button
                    onClick={handleCopy}
                    disabled={!jsonOutput}
                    className="px-6 py-3 bg-card text-foreground font-black uppercase tracking-widest text-xs rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 border border-border cursor-pointer focus:outline-none"
                  >
                    {isCopied ? "Copied!" : "Copy Data"}
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={!jsonOutput}
                    className="px-6 py-3 font-black uppercase tracking-widest text-xs rounded-xl transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 bg-cyan-500 hover:bg-cyan-600 text-white cursor-pointer focus:outline-none"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" x2="12" y1="15" y2="3" />
                    </svg>
                    <span className="hidden sm:inline">Export JSON</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full h-[500px] bg-zinc-50 dark:bg-zinc-950/40 p-6 rounded-b-3xl flex flex-col justify-between">
                <div className="overflow-auto border border-border rounded-2xl bg-card max-h-[400px] shadow-inner">
                  <table className="min-w-full divide-y divide-border text-left">
                    <thead className="bg-zinc-100 dark:bg-zinc-900/60 sticky top-0 backdrop-blur-sm">
                      <tr>
                        {flatHeaders.map((header) => (
                          <th
                            key={header}
                            className="px-4 py-3.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap border-b border-border"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono text-xs text-foreground bg-card">
                      {previewRows.map((row, i) => (
                        <tr
                          key={i}
                          className="hover:bg-zinc-100/50 dark:hover:bg-zinc-900/30 transition-colors"
                        >
                          {flatHeaders.map((header) => (
                            <td
                              key={header}
                              className="px-4 py-3 whitespace-nowrap truncate max-w-[200px]"
                              title={getNestedValue(row, header)}
                            >
                              {getNestedValue(row, header)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider text-right">
                  Showing first {previewRows.length} of {rowCount} rows
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
