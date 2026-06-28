"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

type SortMode = "asc" | "desc" | "length" | "reverse" | "random" | "numeric" | "wordCount" | "ipAddress";

export default function SortLinesPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  
  const [sortMode, setSortMode] = useState<SortMode>("asc");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [naturalSort, setNaturalSort] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeDuplicates, setRemoveDuplicates] = useState(false);
  const [autoProcess, setAutoProcess] = useState(false);
  
  const [useColumn, setUseColumn] = useState(false);
  const [delimiter, setDelimiter] = useState(",");
  const [columnIndex, setColumnIndex] = useState(1);
  const [ignorePrefixes, setIgnorePrefixes] = useState(false);

  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProcess = (overrideInput?: string) => {
    const targetInput = overrideInput !== undefined ? overrideInput : input;
    
    if (!targetInput) {
      setOutput("");
      return;
    }

    let lines = targetInput.split(/\r?\n/);

    // Pre-processing
    if (trimLines) {
      lines = lines.map(line => line.trim());
    }

    if (removeEmpty) {
      lines = lines.filter(line => line !== "");
    }

    if (removeDuplicates) {
       if (caseSensitive) {
          lines = [...new Set(lines)];
       } else {
          const uniqueLines = [];
          const seen = new Set();
          for(const line of lines) {
             const lower = line.toLowerCase();
             if (!seen.has(lower)) {
                seen.add(lower);
                uniqueLines.push(line);
             }
          }
          lines = uniqueLines;
       }
     }

    const getSortKey = (line: string) => {
      let key = line;
      if (useColumn && delimiter) {
        const d = delimiter === "\\t" ? "\t" : delimiter;
        const parts = line.split(d);
        key = parts[columnIndex - 1] ?? "";
      }
      
      if (ignorePrefixes) {
        key = key.replace(/^(?:\d+[\.\)]\s*|[\-\*•]\s*)/, "");
        key = key.replace(/^(?:a|an|the)\s+/i, "");
      }
      
      return key;
    };

    const parseIp = (ipStr: string) => {
      const clean = ipStr.trim();
      const ipv4Match = clean.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
      if (ipv4Match) {
        return ipv4Match.slice(1).map(x => parseInt(x, 10));
      }
      return [NaN];
    };

    const compareIps = (aStr: string, bStr: string) => {
      const ipA = parseIp(aStr);
      const ipB = parseIp(bStr);
      if (isNaN(ipA[0]) && isNaN(ipB[0])) {
        return aStr.localeCompare(bStr);
      }
      if (isNaN(ipA[0])) return 1;
      if (isNaN(ipB[0])) return -1;
      for (let i = 0; i < 4; i++) {
        if (ipA[i] !== ipB[i]) {
          return ipA[i] - ipB[i];
        }
      }
      return 0;
    };

    const getWordCount = (str: string) => {
      const clean = str.trim();
      if (!clean) return 0;
      return clean.split(/\s+/).length;
    };

    const parseNumeric = (str: string) => {
      const clean = str.replace(/[^0-9\.\-\+eE]/g, "");
      const num = parseFloat(clean);
      return isNaN(num) ? -Infinity : num;
    };

    const compareNumeric = (aStr: string, bStr: string) => {
      const numA = parseNumeric(aStr);
      const numB = parseNumeric(bStr);
      if (numA === -Infinity && numB === -Infinity) {
        return aStr.localeCompare(bStr);
      }
      if (numA === -Infinity) return 1;
      if (numB === -Infinity) return -1;
      return numA - numB;
    };

    // Sorting
    if (sortMode === "asc" || sortMode === "desc") {
       lines.sort((a, b) => {
         let valA = getSortKey(a);
         let valB = getSortKey(b);

         if (!caseSensitive) {
           valA = valA.toLowerCase();
           valB = valB.toLowerCase();
         }

         let comparison = 0;
         if (naturalSort) {
           comparison = valA.localeCompare(valB, undefined, { numeric: true, sensitivity: caseSensitive ? 'variant' : 'base' });
         } else {
           if (valA < valB) comparison = -1;
           if (valA > valB) comparison = 1;
         }

         return sortMode === "asc" ? comparison : -comparison;
       });
    } else if (sortMode === "numeric") {
       lines.sort((a, b) => compareNumeric(getSortKey(a), getSortKey(b)));
    } else if (sortMode === "wordCount") {
       lines.sort((a, b) => getWordCount(getSortKey(a)) - getWordCount(getSortKey(b)));
    } else if (sortMode === "ipAddress") {
       lines.sort((a, b) => compareIps(getSortKey(a), getSortKey(b)));
    } else if (sortMode === "length") {
       lines.sort((a, b) => getSortKey(a).length - getSortKey(b).length);
    } else if (sortMode === "reverse") {
       lines.reverse();
    } else if (sortMode === "random") {
       for (let i = lines.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [lines[i], lines[j]] = [lines[j], lines[i]];
       }
    }

    setOutput(lines.join("\n"));
  };

  useEffect(() => {
     if (autoProcess) {
        handleProcess();
     }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, sortMode, caseSensitive, naturalSort, removeEmpty, trimLines, removeDuplicates, autoProcess, useColumn, delimiter, columnIndex, ignorePrefixes]);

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
    e.target.value = '';
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName ? `sorted-${fileName}` : "sorted-lines.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
     setInput("");
     setOutput("");
     setFileName(null);
  };

  return (
    <ToolLayout
      title="Advanced Text Sorter"
      description="Sort lists alphabetically, by length, or randomly. Supports natural numbering, file uploads, deduplication, and case sensitivity."
      slug="sort-lines"
      howToUse={[
        "Step 1: Paste your text into the Original Text box, or upload a .txt/.csv file.",
        "Step 2: Choose your Sort Mode: A-Z, Z-A, Sort by Length, Reverse, or Random Shuffle.",
        "Step 3: Configure pre-processing rules like Natural Sort or Remove Duplicates.",
        "Step 4: Click 'Sort Lines' (or enable Auto-Process to see it update instantly).",
        "Step 5: Copy your sorted text or download it as a new file.",
      ]}
      features={[
        "5 Sort Modes: Ascending, Descending, Sort by Length, Reverse Order, and Random Shuffle.",
        "Natural Sorting: Correctly sorts 'File 2' before 'File 10'.",
        "File Support: Upload massive text files directly from your device and download the result.",
        "Integrated Deduplication: Optionally strip duplicate lines while sorting.",
        "Pre-Processing: Trim whitespace and eliminate blank lines automatically.",
        "Live Preview: Toggle Auto-Process to watch your list sort as you type.",
        "100% Client-Side Privacy: No data is uploaded to any server.",
      ]}
      faqs={[
        {
          question: "What is Natural Sorting?",
          answer: "Standard computer logic alphabetizes strictly by character, so '10' comes before '2' (because 1 comes before 2). Natural Sorting fixes this by reading full numbers, correctly placing '2' before '10'."
        },
        {
          question: "Can I just reverse a list without alphabetizing?",
          answer: "Yes! Select 'Reverse Order' as your Sort Mode. This simply flips your list upside down without changing alphabetical sorting."
        },
        {
          question: "How does 'Sort by Length' work?",
          answer: "It ignores the alphabet completely and organizes your lines from shortest (fewest characters) to longest (most characters)."
        },
        {
          question: "Are my files secure?",
          answer: "Absolutely. All processing is done via JavaScript locally on your device. We do not have servers that read your text files."
        }
      ]}
    >
      <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto">
        
        {/* Settings Panel */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-5 md:p-6">
           <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border">
              <span className="text-xl">🔀</span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Sort Configuration</h3>
           </div>
           
           <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
             {/* Sort Mode Select */}
             <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Sort Mode</label>
                <div className="flex flex-wrap gap-2">
                   <button onClick={() => setSortMode("asc")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${sortMode === "asc" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>A-Z</button>
                   <button onClick={() => setSortMode("desc")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${sortMode === "desc" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>Z-A</button>
                   <button onClick={() => setSortMode("numeric")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${sortMode === "numeric" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>Numeric</button>
                   <button onClick={() => setSortMode("length")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${sortMode === "length" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>Length</button>
                   <button onClick={() => setSortMode("wordCount")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${sortMode === "wordCount" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>Words</button>
                   <button onClick={() => setSortMode("ipAddress")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${sortMode === "ipAddress" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>IP Address</button>
                   <button onClick={() => setSortMode("reverse")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${sortMode === "reverse" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>Reverse</button>
                   <button onClick={() => setSortMode("random")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${sortMode === "random" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>Shuffle 🎲</button>
                </div>
             </div>

             {/* Rules 1 */}
             <div className="space-y-3">
               <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block">General Options</label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={naturalSort} onChange={(e) => setNaturalSort(e.target.checked)} disabled={sortMode !== "asc" && sortMode !== "desc"} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90 disabled:opacity-50" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors peer-disabled:opacity-50">Natural Sorting</span>
               </label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} disabled={sortMode !== "asc" && sortMode !== "desc"} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90 disabled:opacity-50" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors peer-disabled:opacity-50">Case Sensitive</span>
               </label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={removeDuplicates} onChange={(e) => setRemoveDuplicates(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Remove Duplicates</span>
               </label>
             </div>

             {/* Rules 2 */}
             <div className="space-y-3">
               <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Pre-processing</label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Trim Whitespace</span>
               </label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={removeEmpty} onChange={(e) => setRemoveEmpty(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Remove Empty Lines</span>
               </label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={autoProcess} onChange={(e) => setAutoProcess(e.target.checked)} className="h-5 w-5 accent-success cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-success group-hover:text-success/80 transition-colors">Auto-Process Live</span>
               </label>
             </div>

             {/* Rules 3: Delimiter and Column / Prefix Options */}
             <div className="space-y-4 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block flex items-center gap-2">
                  <input type="checkbox" checked={useColumn} onChange={(e) => setUseColumn(e.target.checked)} className="h-4 w-4 accent-primary cursor-pointer" />
                  Sort by Column
                </label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <span className="text-[9px] font-medium text-muted-foreground block mb-1">Delimiter</span>
                    <select disabled={!useColumn} value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-full text-xs bg-surface border border-border rounded p-1 text-foreground disabled:opacity-50">
                      <option value=",">Comma (,)</option>
                      <option value="\t">Tab</option>
                      <option value="|">Pipe (|)</option>
                      <option value=";">Semicolon (;)</option>
                      <option value=" ">Space</option>
                    </select>
                  </div>
                  <div className="w-20">
                    <span className="text-[9px] font-medium text-muted-foreground block mb-1">Col Index</span>
                    <input disabled={!useColumn} type="number" min={1} value={columnIndex} onChange={(e) => setColumnIndex(Math.max(1, parseInt(e.target.value) || 1))} className="w-full text-xs bg-surface border border-border rounded p-1 text-foreground disabled:opacity-50 text-center" />
                  </div>
                </div>
                
                <label className="flex cursor-pointer items-center gap-3 group mt-2 pt-2 border-t border-border/50">
                  <input type="checkbox" checked={ignorePrefixes} onChange={(e) => setIgnorePrefixes(e.target.checked)} className="h-4 w-4 accent-primary cursor-pointer" />
                  <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">Ignore Prefixes</span>
                </label>
             </div>
           </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-3">
            {!autoProcess && (
              <button onClick={() => handleProcess()} className="rounded-xl bg-primary px-6 py-3 text-sm font-bold tracking-wider uppercase text-primary-foreground shadow-sm hover:bg-primary-hover active:scale-95 transition-all">
                Sort Lines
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
               <label className="text-sm font-bold text-foreground">Sorted Data</label>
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
              placeholder="Sorted list will appear here..."
              className="min-h-[400px] w-full resize-y rounded-2xl border border-border bg-surface p-5 font-mono text-sm leading-relaxed text-foreground shadow-sm focus:outline-none whitespace-pre custom-scrollbar"
            />
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
