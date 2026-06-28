"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function RemoveDuplicateLinesPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [keepStrategy, setKeepStrategy] = useState<"first" | "last" | "unique">("first");
  const [autoProcess, setAutoProcess] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const [useColumn, setUseColumn] = useState(false);
  const [delimiter, setDelimiter] = useState(",");
  const [columnIndex, setColumnIndex] = useState(1);
  const [duplicateFrequencies, setDuplicateFrequencies] = useState<{ line: string; count: number }[]>([]);

  const [stats, setStats] = useState<{ original: number; new: number; removed: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProcess = (overrideInput?: string) => {
    const targetInput = overrideInput !== undefined ? overrideInput : input;
    
    if (!targetInput) {
      setOutput("");
      setStats(null);
      setDuplicateFrequencies([]);
      return;
    }

    let lines = targetInput.split(/\r?\n/);
    const originalCount = lines.length;

    const processedLines = lines.map(line => trimLines ? line.trim() : line);
    const activeLines = removeEmpty 
      ? processedLines.filter(line => line !== "") 
      : processedLines;

    const getCompareKey = (line: string) => {
      let key = line;
      if (useColumn && delimiter) {
        const d = delimiter === "\\t" ? "\t" : delimiter;
        const parts = line.split(d);
        key = parts[columnIndex - 1] ?? "";
      }
      return caseSensitive ? key : key.toLowerCase();
    };

    const countsMap = new Map<string, number>();
    const firstOccurrences = new Map<string, string>();
    const lastOccurrences = new Map<string, string>();

    for (const line of activeLines) {
      const key = getCompareKey(line);
      countsMap.set(key, (countsMap.get(key) || 0) + 1);
      if (!firstOccurrences.has(key)) {
        firstOccurrences.set(key, line);
      }
      lastOccurrences.set(key, line);
    }

    const uniqueLines: string[] = [];
    const seen = new Set<string>();

    if (keepStrategy === "first") {
      for (const line of activeLines) {
        const key = getCompareKey(line);
        if (!seen.has(key)) {
          seen.add(key);
          uniqueLines.push(line);
        }
      }
    } else if (keepStrategy === "last") {
      for (let i = activeLines.length - 1; i >= 0; i--) {
        const line = activeLines[i];
        const key = getCompareKey(line);
        if (!seen.has(key)) {
          seen.add(key);
          uniqueLines.push(line);
        }
      }
      uniqueLines.reverse();
    } else if (keepStrategy === "unique") {
      for (const line of activeLines) {
        const key = getCompareKey(line);
        if (countsMap.get(key) === 1) {
          uniqueLines.push(line);
        }
      }
    }

    setOutput(uniqueLines.join("\n"));
    setStats({
      original: originalCount,
      new: uniqueLines.length,
      removed: originalCount - uniqueLines.length,
    });

    const freqs: { line: string; count: number }[] = [];
    countsMap.forEach((count, key) => {
      if (count > 1) {
        freqs.push({
          line: firstOccurrences.get(key) || key,
          count,
        });
      }
    });
    freqs.sort((a, b) => b.count - a.count);
    setDuplicateFrequencies(freqs);
  };

  useEffect(() => {
     if (autoProcess) {
        handleProcess();
     }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, caseSensitive, trimLines, removeEmpty, keepStrategy, autoProcess, useColumn, delimiter, columnIndex]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setInput(content);
      if (autoProcess) handleProcess(content);
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName ? `cleaned-${fileName}` : "deduplicated-lines.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
     setInput("");
     setOutput("");
     setStats(null);
     setFileName(null);
     setDuplicateFrequencies([]);
  };

  return (
    <ToolLayout
      title="Advanced Duplicate Line Remover"
      description="Clean your text lists by instantly removing duplicate lines. Supports file uploads, custom keep strategies, trimming, and massive datasets."
      slug="remove-duplicate-lines"
      howToUse={[
        "Step 1: Paste your text into the Original Text box, or click 'Upload File' to load a .txt/.csv document.",
        "Step 2: Configure your exact duplicate rules (Case Sensitivity, Trim Whitespace, Keep First vs Last).",
        "Step 3: Click 'Remove Duplicates'. (Or toggle 'Auto-Process' to see results live as you type).",
        "Step 4: Review your data reduction in the Statistics bar.",
        "Step 5: Click 'Copy Result' or 'Download File' to save your cleaned list.",
      ]}
      features={[
        "Instant File Upload/Download: Process entire .txt or .csv files entirely in the browser.",
        "Keep Strategy: Choose whether to keep the 'First' occurrence or the 'Last' occurrence of a duplicate.",
        "Auto-Process Toggle: Instantly removes duplicates as you type or change settings.",
        "Advanced 'Trim whitespace' prevents hidden spaces from bypassing duplicate checks.",
        "Optional Case-Insensitivity treats 'Email@Test.com' and 'email@test.com' as exact duplicates.",
        "Highly Optimized: Processes hundreds of thousands of lines in milliseconds.",
        "100% Secure & Client-Side: Your lists never leave your device."
      ]}
      faqs={[
        {
          question: "How do I remove duplicate lines from a text file?",
          answer: "You can either paste the text directly into the box, or click 'Upload File' to select your document. Once processed, click 'Download' to save the cleaned file back to your computer."
        },
        {
          question: "What is 'Keep Strategy' (First vs Last)?",
          answer: "If the list has 'Apple' on line 2 and 'Apple' on line 10, 'Keep First' retains line 2 and deletes line 10. 'Keep Last' deletes line 2 and retains line 10. Both options maintain the overall sequence of your list."
        },
        {
          question: "Can this handle massive datasets?",
          answer: "Yes! The tool uses native JavaScript 'Set' mapping, meaning it can process lists with hundreds of thousands of lines nearly instantly without lagging your browser."
        },
        {
          question: "Is my data uploaded to a server?",
          answer: "No. All text processing and file reading happens locally inside your browser cache. We cannot see, store, or access your data."
        }
      ]}
    >
      <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto">
        
        {/* Settings Panel */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-5 md:p-6">
           <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border">
              <span className="text-xl">⚙️</span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Deduplication Rules</h3>
           </div>
           
           <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
             <div className="space-y-3">
               <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block">General Rules</label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Case Sensitive</span>
               </label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Trim Whitespace</span>
               </label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={removeEmpty} onChange={(e) => setRemoveEmpty(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Remove Empty Lines</span>
               </label>
             </div>

             <div className="space-y-3">
               <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Processing Settings</label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={autoProcess} onChange={(e) => setAutoProcess(e.target.checked)} className="h-5 w-5 accent-success cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-success group-hover:text-success/80 transition-colors">Auto-Process Live</span>
               </label>
             </div>

             <div className="flex flex-col justify-center border-t sm:border-t-0 sm:border-l border-border pt-4 sm:pt-0 sm:pl-6">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Keep Strategy</label>
                <div className="flex bg-surface p-1 rounded-lg border border-border shadow-inner w-full flex-wrap gap-1">
                  <button onClick={() => setKeepStrategy("first")} className={`flex-1 rounded-md py-1.5 px-2 text-xs font-bold transition-all ${keepStrategy === "first" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Keep First</button>
                  <button onClick={() => setKeepStrategy("last")} className={`flex-1 rounded-md py-1.5 px-2 text-xs font-bold transition-all ${keepStrategy === "last" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Keep Last</button>
                  <button onClick={() => setKeepStrategy("unique")} className={`flex-1 rounded-md py-1.5 px-2 text-xs font-bold transition-all ${keepStrategy === "unique" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Strictly Unique</button>
                </div>
             </div>

             <div className="flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-6">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                  <input type="checkbox" checked={useColumn} onChange={(e) => setUseColumn(e.target.checked)} className="h-4 w-4 accent-primary cursor-pointer" />
                  Deduplicate by Column
                </label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <span className="text-[9px] font-medium text-muted-foreground block mb-1">Delimiter</span>
                    <select disabled={!useColumn} value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-full text-xs bg-surface border border-border rounded p-1.5 text-foreground disabled:opacity-50">
                      <option value=",">Comma (,)</option>
                      <option value="\t">Tab</option>
                      <option value="|">Pipe (|)</option>
                      <option value=";">Semicolon (;)</option>
                      <option value=" ">Space</option>
                    </select>
                  </div>
                  <div className="w-20">
                    <span className="text-[9px] font-medium text-muted-foreground block mb-1">Col Index</span>
                    <input disabled={!useColumn} type="number" min={1} value={columnIndex} onChange={(e) => setColumnIndex(Math.max(1, parseInt(e.target.value) || 1))} className="w-full text-xs bg-surface border border-border rounded p-1.5 text-foreground disabled:opacity-50 text-center" />
                  </div>
                </div>
             </div>
           </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
           <div className="flex flex-wrap items-center gap-2">
              {!autoProcess && (
                <button onClick={() => handleProcess()} className="rounded-xl bg-primary px-6 py-3 text-sm font-bold tracking-wider uppercase text-primary-foreground shadow-sm hover:bg-primary-hover active:scale-95 transition-all">
                  Remove Duplicates
                </button>
              )}
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".txt,.csv,.log,.md" className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} className="rounded-xl border border-border bg-surface px-6 py-3 text-sm font-bold tracking-wider uppercase text-foreground shadow-sm hover:bg-muted active:scale-95 transition-all flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                 Upload File
              </button>
              <button onClick={clearAll} className="rounded-xl border border-transparent px-6 py-3 text-sm font-bold tracking-wider uppercase text-muted-foreground hover:text-foreground hover:bg-surface active:scale-95 transition-all">
                 Clear
              </button>
           </div>

           {stats && (
             <div className="flex items-center gap-6 bg-surface px-6 py-3 rounded-xl border border-border shadow-sm animate-in fade-in">
               <div className="flex flex-col"><span className="text-[10px] font-bold text-muted-foreground uppercase">Original</span><span className="font-mono font-bold text-foreground">{stats.original.toLocaleString()}</span></div>
               <div className="flex flex-col"><span className="text-[10px] font-bold text-muted-foreground uppercase">Removed</span><span className="font-mono font-black text-danger">{stats.removed.toLocaleString()}</span></div>
               <div className="flex flex-col"><span className="text-[10px] font-bold text-muted-foreground uppercase">Cleaned</span><span className="font-mono font-black text-success">{stats.new.toLocaleString()}</span></div>
             </div>
           )}
        </div>

        {/* IO Split Panels */}
        <div className="grid lg:grid-cols-2 gap-6">
          
          {/* Input Panel */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
               <label className="text-sm font-bold text-foreground flex items-center gap-2">
                  Original Data 
                  {fileName && <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-mono truncate max-w-[200px]">{fileName}</span>}
               </label>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your raw list here..."
              className="min-h-[400px] w-full resize-y rounded-2xl border border-input-border bg-input p-5 font-mono text-sm leading-relaxed text-foreground shadow-inner focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre custom-scrollbar"
            />
          </div>

          {/* Output Panel */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
               <label className="text-sm font-bold text-foreground">Cleaned Data</label>
               <div className="flex items-center gap-2">
                  <button onClick={handleCopy} disabled={!output} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${copied ? 'bg-success/20 text-success' : 'bg-primary/10 text-primary hover:bg-primary/20'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                     {copied ? "Copied!" : "Copy"}
                  </button>
                  <button onClick={handleDownload} disabled={!output} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold bg-surface border border-border text-foreground hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                     <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                     Download
                  </button>
               </div>
            </div>
            <textarea
              readOnly
              value={output}
              placeholder="Deduplicated list will appear here..."
              className="min-h-[400px] w-full resize-y rounded-2xl border border-border bg-surface p-5 font-mono text-sm leading-relaxed text-foreground shadow-sm focus:outline-none whitespace-pre custom-scrollbar"
            />
          </div>

        </div>

        {/* Duplicate Frequency Breakdown Table */}
        {duplicateFrequencies.length > 0 && (
          <div className="rounded-2xl border border-border bg-card shadow-sm p-5 md:p-6 mt-6">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <span className="text-xl">📊</span>
                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Duplicate Frequencies ({duplicateFrequencies.length})</h3>
              </div>
            </div>
            <div className="overflow-x-auto max-h-[300px] custom-scrollbar">
              <table className="w-full text-left text-sm font-mono border-collapse">
                <thead>
                  <tr className="border-b border-border text-muted-foreground text-xs uppercase">
                    <th className="py-2 px-4">Line Content</th>
                    <th className="py-2 px-4 text-right w-32">Occurrences</th>
                  </tr>
                </thead>
                <tbody>
                  {duplicateFrequencies.map((item, index) => (
                    <tr key={index} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="py-2 px-4 truncate max-w-[500px]" title={item.line}>{item.line}</td>
                      <td className="py-2 px-4 text-right font-black text-danger">{item.count}x</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
