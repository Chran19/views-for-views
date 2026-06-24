"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function JsonToCsvPage() {
  const [input, setInput] = useState<string>(
    "[\n  {\n    \"id\": 1,\n    \"name\": \"John Doe\",\n    \"role\": \"Developer\",\n    \"contact\": {\n      \"email\": \"john@example.com\",\n      \"phone\": \"555-1234\"\n    }\n  },\n  {\n    \"id\": 2,\n    \"name\": \"Jane Smith\",\n    \"role\": \"Designer\",\n    \"contact\": {\n      \"email\": \"jane@example.com\",\n      \"phone\": \"555-9876\"\n    }\n  }\n]"
  );
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  const [delimiterType, setDelimiterType] = useState<string>(",");
  const [customDelimiter, setCustomDelimiter] = useState<string>("|");
  const [flattenObjects, setFlattenObjects] = useState<boolean>(true);
  const [includeHeaders, setIncludeHeaders] = useState<boolean>(true);
  const [forceQuotes, setForceQuotes] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"text" | "table">("text");
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to recursively flatten an object
  const flattenObj = (ob: any, prefix = "") => {
    let result: any = {};
    for (const i in ob);
    for (const i in ob) {
      if (typeof ob[i] === "object" && ob[i] !== null && !Array.isArray(ob[i])) {
        const temp = flattenObj(ob[i], prefix + i + ".");
        for (const j in temp) {
          result[j] = temp[j];
        }
      } else {
        result[prefix + i] = ob[i];
      }
    }
    return result;
  };

  // Helper to safe-stringify a preview cell value
  const getCellValue = (row: any, header: string): string => {
    const val = row[header];
    if (val === null || val === undefined) return "";
    if (typeof val === "object") return JSON.stringify(val);
    return String(val);
  };

  // Delimiter computation
  const actualDelimiter = useMemo(() => {
    if (delimiterType === "custom") {
      return customDelimiter || ",";
    }
    return delimiterType;
  }, [delimiterType, customDelimiter]);

  // JSON parser and CSV compiler
  const { csv, error, rowCount, columnCount, parsedData, headers, parseTime } = useMemo(() => {
    if (!input.trim()) return { csv: "", error: null, rowCount: 0, columnCount: 0, parsedData: [], headers: [], parseTime: 0 };
    const startTime = performance.now();

    try {
      let data = JSON.parse(input);

      // Smart Array detection: extract root array if wrapped in a single key object
      if (typeof data === "object" && !Array.isArray(data) && data !== null) {
        const keys = Object.keys(data);
        if (keys.length === 1 && Array.isArray(data[keys[0]])) {
          data = data[keys[0]];
        } else {
          data = [data];
        }
      }

      if (!Array.isArray(data) || data.length === 0) {
        const endTime = performance.now();
        return {
          csv: "",
          error: "Valid JSON Array required (e.g. [{...}, {...}]).",
          rowCount: 0,
          columnCount: 0,
          parsedData: [],
          headers: [],
          parseTime: Math.round((endTime - startTime) * 100) / 100,
        };
      }

      let processedData = data;
      if (flattenObjects) {
        processedData = data.map((item) =>
          typeof item === "object" && item !== null ? flattenObj(item) : item
        );
      }

      const keys = new Set<string>();
      processedData.forEach((item) => {
        if (typeof item === "object" && item !== null) {
          Object.keys(item).forEach((k) => keys.add(k));
        } else {
          keys.add("value");
        }
      });

      const headerList = Array.from(keys);
      if (headerList.length === 0) {
        const endTime = performance.now();
        return {
          csv: "",
          error: "JSON objects are empty or invalid.",
          rowCount: 0,
          columnCount: 0,
          parsedData: [],
          headers: [],
          parseTime: Math.round((endTime - startTime) * 100) / 100,
        };
      }

      const escapeValue = (val: any) => {
        if (val === null || val === undefined) return "";
        let str = typeof val === "object" ? JSON.stringify(val) : String(val);
        const needsQuotes =
          forceQuotes ||
          str.includes(actualDelimiter) ||
          str.includes('"') ||
          str.includes("\n") ||
          str.includes("\r");
        if (needsQuotes) {
          str = `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const csvRows = [];
      if (includeHeaders) {
        csvRows.push(headerList.map(escapeValue).join(actualDelimiter));
      }

      processedData.forEach((item) => {
        if (typeof item === "object" && item !== null) {
          const row = headerList.map((header) => escapeValue(item[header]));
          csvRows.push(row.join(actualDelimiter));
        } else {
          csvRows.push(escapeValue(item));
        }
      });

      const endTime = performance.now();
      return {
        csv: csvRows.join("\n"),
        error: null,
        rowCount: data.length,
        columnCount: headerList.length,
        parsedData: processedData,
        headers: headerList,
        parseTime: Math.round((endTime - startTime) * 100) / 100,
      };
    } catch (e: any) {
      const endTime = performance.now();
      return {
        csv: "",
        error: "Invalid JSON format. Please check for syntax errors.",
        rowCount: 0,
        columnCount: 0,
        parsedData: [],
        headers: [],
        parseTime: Math.round((endTime - startTime) * 100) / 100,
      };
    }
  }, [input, actualDelimiter, flattenObjects, includeHeaders, forceQuotes]);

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
    let ext = "csv";
    if (actualDelimiter === "\t") ext = "tsv";
    link.download = fileName ? fileName.replace(/\.[^/.]+$/, `.${ext}`) : `data_export.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const loadSample = () => {
    setInput(
      "[\n  {\n    \"id\": 1,\n    \"name\": \"John Doe\",\n    \"role\": \"Developer\",\n    \"contact\": {\n      \"email\": \"john@example.com\",\n      \"phone\": \"555-1234\"\n    }\n  },\n  {\n    \"id\": 2,\n    \"name\": \"Jane Smith\",\n    \"role\": \"Designer\",\n    \"contact\": {\n      \"email\": \"jane@example.com\",\n      \"phone\": \"555-9876\"\n    }\n  }\n]"
    );
    setFileName(null);
    setFileSize(null);
  };

  // Drag and drop implementation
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
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setInput(text);
    };
    reader.readAsText(file);
  };

  const previewRows = useMemo(() => parsedData.slice(0, 10), [parsedData]);

  return (
    <ToolLayout
      title="Advanced JSON to CSV Converter"
      description="Convert JSON arrays into highly formatted CSV files. Features automatic object flattening, custom delimiters, and smart array detection for nested API responses."
      slug="json-to-csv"
      howToUse={[
        "Step 1: Upload a file (.json, .txt) or paste your JSON text into the input panel.",
        "Step 2: Define your output delimiter (Comma, Tab, Semicolon, or a custom separator).",
        "Step 3: Toggle 'Flatten Objects' to extract nested properties as columns like 'user.profile.age'.",
        "Step 4: View parsing benchmarks and preview the output in Code View or Grid Preview.",
        "Step 5: Copy the output to your clipboard or download it directly as a formatted .csv / .tsv file."
      ]}
      features={[
        "Nested Object Flattening: Automatically flattens structured JSON payloads into search-friendly table rows.",
        "Root Array Auto-detection: Instantly finds and extracts JSON arrays even if wrapped in a single root object key.",
        "Integrated Drag & Drop: Drag files directly onto the input box to instantly import them locally.",
        "Interactive Table View: Preview your output formatted as an actual spreadsheet inside your browser.",
        "100% Client-Side: Your confidential JSON structures or sensitive API data are never uploaded to any server."
      ]}
      faqs={[
        {
          question: "What does flattening do?",
          answer: "If your JSON has nested keys like {'contact': {'email': 'test@test.com'}}, standard converters fail or output [object Object]. Flattening creates a search-friendly column 'contact.email' with the correct string value."
        },
        {
          question: "What happens if keys are missing in some objects?",
          answer: "The tool parses all objects to build the complete set of unique headers. If an object is missing a specific property, that cell is simply left empty."
        },
        {
          question: "Can this process raw objects?",
          answer: "Yes. If you paste a single object instead of an array, the converter wraps it as a single-row array automatically, generating standard CSV output."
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
              Compiler Options
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Flatten Objects */}
              <label className="flex items-center justify-between cursor-pointer group bg-zinc-50 dark:bg-zinc-900/40 px-4 py-3 rounded-2xl border border-border hover:border-cyan-500/50 transition-colors shadow-sm">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-foreground uppercase tracking-widest">Flatten Objects</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Unnest sub-keys
                  </span>
                </div>
                <div
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors relative flex items-center shrink-0 ml-2 ${
                    flattenObjects ? "bg-cyan-500" : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      flattenObjects ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={flattenObjects}
                  onChange={(e) => setFlattenObjects(e.target.checked)}
                />
              </label>

              {/* Include Headers */}
              <label className="flex items-center justify-between cursor-pointer group bg-zinc-50 dark:bg-zinc-900/40 px-4 py-3 rounded-2xl border border-border hover:border-cyan-500/50 transition-colors shadow-sm">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-foreground uppercase tracking-widest">Header Row</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Print columns row
                  </span>
                </div>
                <div
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors relative flex items-center shrink-0 ml-2 ${
                    includeHeaders ? "bg-cyan-500" : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      includeHeaders ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={includeHeaders}
                  onChange={(e) => setIncludeHeaders(e.target.checked)}
                />
              </label>

              {/* Force Quotes */}
              <label className="flex items-center justify-between cursor-pointer group bg-zinc-50 dark:bg-zinc-900/40 px-4 py-3 rounded-2xl border border-border hover:border-cyan-500/50 transition-colors shadow-sm">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-foreground uppercase tracking-widest">Force Quotes</span>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                    Quote all columns
                  </span>
                </div>
                <div
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors relative flex items-center shrink-0 ml-2 ${
                    forceQuotes ? "bg-cyan-500" : "bg-zinc-200 dark:bg-zinc-800"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      forceQuotes ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </div>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={forceQuotes}
                  onChange={(e) => setForceQuotes(e.target.checked)}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Compact Live Analytics */}
        <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card px-5 py-3.5 rounded-2xl border border-border shadow-sm flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Rows Created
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
                {(input.length / 1024).toFixed(1)}K → {(csv.length / 1024).toFixed(1)}K
              </span>
              {input.length > 0 && (
                <span className={`text-[9px] font-black uppercase ${csv.length < input.length ? "text-success" : "text-amber-500"}`}>
                  ({csv.length < input.length ? "-" : "+"}
                  {Math.abs(((csv.length - input.length) / Math.max(input.length, 1)) * 100).toFixed(0)}%)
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
          accept=".json,.txt"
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
                  JSON Input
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
              placeholder="Paste JSON Array here..."
              className="w-full h-[500px] bg-zinc-50 dark:bg-zinc-950/40 text-zinc-800 dark:text-zinc-100 px-6 py-6 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 resize-none whitespace-pre border-none rounded-b-3xl"
              spellCheck="false"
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
                  disabled={!!error || !csv}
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
                CSV / TSV Output
              </h3>
            </div>

            {/* Panel Body depending on active view tab */}
            {activeTab === "text" ? (
              <div className="relative">
                <textarea
                  value={csv}
                  readOnly
                  placeholder="Converted output will appear here instantly..."
                  className="w-full h-[500px] bg-zinc-50 dark:bg-zinc-950/40 text-zinc-800 dark:text-zinc-100 px-6 py-6 font-mono text-sm leading-relaxed focus:outline-none resize-none whitespace-pre border-none rounded-b-3xl"
                  spellCheck="false"
                  style={{ whiteSpace: "pre" }}
                />

                {/* Floating Actions */}
                <div className="absolute bottom-6 right-6 flex gap-3">
                  <button
                    onClick={handleCopy}
                    disabled={!csv}
                    className="px-6 py-3 bg-card text-foreground font-black uppercase tracking-widest text-xs rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 border border-border cursor-pointer focus:outline-none"
                  >
                    {isCopied ? "Copied!" : "Copy Data"}
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={!csv}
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
                    <span className="hidden sm:inline">Export {delimiterType === "\t" ? "TSV" : "CSV"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full h-[500px] bg-zinc-50 dark:bg-zinc-950/40 p-6 rounded-b-3xl flex flex-col justify-between">
                <div className="overflow-auto border border-border rounded-2xl bg-card max-h-[400px] shadow-inner">
                  <table className="min-w-full divide-y divide-border text-left">
                    <thead className="bg-zinc-100 dark:bg-zinc-900/60 sticky top-0 backdrop-blur-sm">
                      <tr>
                        {headers.map((header) => (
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
                          {headers.map((header) => (
                            <td
                              key={header}
                              className="px-4 py-3 whitespace-nowrap truncate max-w-[200px]"
                              title={getCellValue(row, header)}
                            >
                              {getCellValue(row, header)}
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
