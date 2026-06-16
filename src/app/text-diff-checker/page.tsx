"use client";

import { useState, useMemo, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";
import * as Diff from "diff";

type ViewMode = "inline" | "split";
type DiffMode = "chars" | "words" | "lines";

export default function TextDiffCheckerPage() {
  const [original, setOriginal] = useState("");
  const [modified, setModified] = useState("");
  const [originalName, setOriginalName] = useState<string>("Original Text");
  const [modifiedName, setModifiedName] = useState<string>("Modified Text");

  const [diffMode, setDiffMode] = useState<DiffMode>("lines");
  const [viewMode, setViewMode] = useState<ViewMode>("inline");
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);

  const fileRefOriginal = useRef<HTMLInputElement>(null);
  const fileRefModified = useRef<HTMLInputElement>(null);

  const diffResult = useMemo(() => {
    if (!original && !modified) return null;
    
    const options = { ignoreWhitespace, ignoreCase };

    if (diffMode === "chars") {
      return Diff.diffChars(original, modified, options);
    } else if (diffMode === "words") {
      return Diff.diffWordsWithSpace(original, modified, options);
    } else {
      return Diff.diffLines(original, modified, options);
    }
  }, [original, modified, diffMode, ignoreWhitespace, ignoreCase]);

  const stats = useMemo(() => {
    if (!diffResult) return null;
    let additions = 0;
    let deletions = 0;
    diffResult.forEach(part => {
      if (part.added) additions += part.count || 0;
      if (part.removed) deletions += part.count || 0;
    });
    return { additions, deletions };
  }, [diffResult]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isOriginal: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (isOriginal) {
        setOriginal(content);
        setOriginalName(file.name);
      } else {
        setModified(content);
        setModifiedName(file.name);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const clearAll = () => {
    setOriginal("");
    setModified("");
    setOriginalName("Original Text");
    setModifiedName("Modified Text");
  };

  const swapInputs = () => {
    setOriginal(modified);
    setModified(original);
    setOriginalName(modifiedName);
    setModifiedName(originalName);
  };

  // Split View rendering logic
  const renderSplitView = () => {
    if (!diffResult) return null;

    let leftLines: React.ReactNode[] = [];
    let rightLines: React.ReactNode[] = [];
    let leftLineNum = 1;
    let rightLineNum = 1;

    // For simplicity in line mode split view:
    if (diffMode === "lines") {
       diffResult.forEach((part, index) => {
          const lines = part.value.replace(/\n$/, "").split("\n");
          lines.forEach(line => {
             if (part.added) {
                // right side only
                rightLines.push(
                   <div key={`r-${index}-${rightLineNum}`} className="flex bg-success/10 text-success-foreground hover:bg-success/20 transition-colors">
                      <div className="w-10 flex-shrink-0 text-right pr-2 text-xs text-muted-foreground select-none border-r border-border py-0.5 bg-surface">{rightLineNum++}</div>
                      <div className="pl-4 py-0.5 break-all whitespace-pre-wrap flex-1">+ {line}</div>
                   </div>
                );
                // left side gets empty filler
                leftLines.push(
                   <div key={`l-fill-${index}-${rightLineNum}`} className="flex bg-muted/30">
                      <div className="w-10 flex-shrink-0 border-r border-border py-0.5 bg-surface"></div>
                      <div className="pl-4 py-0.5 flex-1"> </div>
                   </div>
                );
             } else if (part.removed) {
                // left side only
                leftLines.push(
                   <div key={`l-${index}-${leftLineNum}`} className="flex bg-danger/10 text-danger-foreground hover:bg-danger/20 transition-colors">
                      <div className="w-10 flex-shrink-0 text-right pr-2 text-xs text-muted-foreground select-none border-r border-border py-0.5 bg-surface">{leftLineNum++}</div>
                      <div className="pl-4 py-0.5 break-all whitespace-pre-wrap flex-1">- {line}</div>
                   </div>
                );
                // right side gets empty filler
                rightLines.push(
                   <div key={`r-fill-${index}-${leftLineNum}`} className="flex bg-muted/30">
                      <div className="w-10 flex-shrink-0 border-r border-border py-0.5 bg-surface"></div>
                      <div className="pl-4 py-0.5 flex-1"> </div>
                   </div>
                );
             } else {
                // unchanged on both
                leftLines.push(
                   <div key={`l-${index}-${leftLineNum}`} className="flex text-foreground hover:bg-muted/50 transition-colors">
                      <div className="w-10 flex-shrink-0 text-right pr-2 text-xs text-muted-foreground select-none border-r border-border py-0.5 bg-surface">{leftLineNum++}</div>
                      <div className="pl-4 py-0.5 break-all whitespace-pre-wrap flex-1">  {line}</div>
                   </div>
                );
                rightLines.push(
                   <div key={`r-${index}-${rightLineNum}`} className="flex text-foreground hover:bg-muted/50 transition-colors">
                      <div className="w-10 flex-shrink-0 text-right pr-2 text-xs text-muted-foreground select-none border-r border-border py-0.5 bg-surface">{rightLineNum++}</div>
                      <div className="pl-4 py-0.5 break-all whitespace-pre-wrap flex-1">  {line}</div>
                   </div>
                );
             }
          });
       });

       return (
          <div className="grid grid-cols-2 gap-px bg-border rounded-xl overflow-hidden border border-border shadow-sm text-sm font-mono">
             <div className="bg-card w-full overflow-x-auto custom-scrollbar flex flex-col">
                <div className="sticky top-0 bg-surface border-b border-border py-2 px-4 text-xs font-bold text-muted-foreground z-10">{originalName}</div>
                <div className="min-w-max pb-4">{leftLines}</div>
             </div>
             <div className="bg-card w-full overflow-x-auto custom-scrollbar flex flex-col">
                <div className="sticky top-0 bg-surface border-b border-border py-2 px-4 text-xs font-bold text-muted-foreground z-10">{modifiedName}</div>
                <div className="min-w-max pb-4">{rightLines}</div>
             </div>
          </div>
       );
    }

    // Split view for Words/Chars requires a different mapping that is complex to align, 
    // so we fallback to inline view or just standard split for non-line diffs.
    return (
       <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card shadow-sm p-4 text-sm font-mono whitespace-pre-wrap custom-scrollbar overflow-x-auto">
             <div className="text-xs font-bold text-muted-foreground mb-2 pb-2 border-b border-border">{originalName}</div>
             {diffResult.map((part, index) => (
                <span key={index} className={part.added ? "hidden" : part.removed ? "bg-danger/20 text-danger-foreground line-through px-1 rounded mx-0.5" : "text-foreground"}>
                   {part.value}
                </span>
             ))}
          </div>
          <div className="rounded-xl border border-border bg-card shadow-sm p-4 text-sm font-mono whitespace-pre-wrap custom-scrollbar overflow-x-auto">
             <div className="text-xs font-bold text-muted-foreground mb-2 pb-2 border-b border-border">{modifiedName}</div>
             {diffResult.map((part, index) => (
                <span key={index} className={part.removed ? "hidden" : part.added ? "bg-success/20 text-success-foreground px-1 rounded mx-0.5" : "text-foreground"}>
                   {part.value}
                </span>
             ))}
          </div>
       </div>
    );
  };

  return (
    <ToolLayout
      title="Advanced Text Diff Checker"
      description="Compare two pieces of text, code, or configuration files to instantly highlight the exact differences. Supports GitHub-style Split View and File Uploads."
      slug="text-diff-checker"
      howToUse={[
        "Step 1: Paste or upload your original document on the left.",
        "Step 2: Paste or upload your modified document on the right.",
        "Step 3: Select your preferred comparison granularity (Lines, Words, or Characters).",
        "Step 4: Choose between 'Inline' view (all changes merged) or 'Split' view (side-by-side).",
        "Step 5: Review the results. Red highlights indicate deletions, green indicates additions.",
      ]}
      features={[
        "GitHub-Style Split View: Compare files side-by-side with synchronized line numbers.",
        "Instant File Uploads: Directly diff .txt, .json, or .log files without copy/pasting.",
        "Advanced Ignore Rules: Optionally ignore whitespace and case sensitivity.",
        "3 Comparison Modes: Diff by exact Line, by individual Word, or by granular Character.",
        "Detailed Statistics: Immediately see the total number of Additions and Deletions.",
        "100% Client-Side Processing: Your proprietary code and private documents never leave your browser."
      ]}
      faqs={[
        {
          question: "What is Split View vs Inline View?",
          answer: "Inline view merges both documents into a single block of text, crossing out old words and highlighting new ones next to them. Split view places the original on the left and the modified on the right, keeping line numbers perfectly synced for an easy GitHub-style code review."
        },
        {
          question: "Is it safe to diff confidential files here?",
          answer: "Yes, completely safe. Unlike other diff tools that upload your code to a server to run `diff` commands, this tool uses a local JavaScript engine. All comparisons happen directly on your own device."
        },
        {
          question: "How do I compare two config files?",
          answer: "Click the 'Upload File' button on the Original side and select your first config. Then click 'Upload File' on the Modified side. Select 'Lines' mode and 'Split' view for the best results."
        }
      ]}
    >
      <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto">
        
        {/* Settings Panel */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6">
           <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
             
             {/* Mode Select */}
             <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Compare Granularity</label>
                <div className="flex rounded-lg border border-border bg-input p-1">
                  <button onClick={() => setDiffMode("lines")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${diffMode === "lines" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Lines</button>
                  <button onClick={() => setDiffMode("words")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${diffMode === "words" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Words</button>
                  <button onClick={() => setDiffMode("chars")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${diffMode === "chars" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Chars</button>
                </div>
             </div>

             {/* View Mode */}
             <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Display View</label>
                <div className="flex rounded-lg border border-border bg-input p-1">
                  <button onClick={() => setViewMode("inline")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === "inline" ? "bg-surface border border-border text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Inline (Unified)</button>
                  <button onClick={() => setViewMode("split")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === "split" ? "bg-surface border border-border text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Split (Side-by-Side)</button>
                </div>
             </div>

             {/* Ignore Toggles */}
             <div className="space-y-3">
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={ignoreWhitespace} onChange={(e) => setIgnoreWhitespace(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Ignore Whitespace</span>
               </label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">Ignore Case</span>
               </label>
             </div>

             {/* Actions */}
             <div className="flex flex-col gap-2">
                <button onClick={swapInputs} className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-bold uppercase tracking-wider text-foreground hover:bg-muted transition-colors flex items-center justify-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 3-4 4 4 4"/><path d="M20 7H4"/><path d="m8 21 4-4-4-4"/><path d="M4 17h16"/></svg>
                   Swap Texts
                </button>
                <button onClick={clearAll} className="rounded-lg border border-transparent bg-transparent px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors">
                   Clear All
                </button>
             </div>

           </div>
        </div>

        {/* Input Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Original */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
               <label className="text-sm font-bold text-foreground truncate mr-2" title={originalName}>{originalName}</label>
               <input type="file" ref={fileRefOriginal} onChange={(e) => handleFileUpload(e, true)} className="hidden" />
               <button onClick={() => fileRefOriginal.current?.click()} className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                 Upload File
               </button>
            </div>
            <textarea
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              placeholder="Paste original document here..."
              className="min-h-[250px] w-full resize-y rounded-2xl border border-input-border bg-input p-5 font-mono text-sm leading-relaxed text-foreground shadow-inner focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre custom-scrollbar"
            />
          </div>

          {/* Modified */}
          <div className="flex flex-col gap-2">
             <div className="flex items-center justify-between px-1">
               <label className="text-sm font-bold text-foreground truncate mr-2" title={modifiedName}>{modifiedName}</label>
               <input type="file" ref={fileRefModified} onChange={(e) => handleFileUpload(e, false)} className="hidden" />
               <button onClick={() => fileRefModified.current?.click()} className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                 Upload File
               </button>
            </div>
            <textarea
              value={modified}
              onChange={(e) => setModified(e.target.value)}
              placeholder="Paste updated document here..."
              className="min-h-[250px] w-full resize-y rounded-2xl border border-input-border bg-input p-5 font-mono text-sm leading-relaxed text-foreground shadow-inner focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre custom-scrollbar"
            />
          </div>
        </div>

        {/* Diff Output */}
        {(original || modified) && (
          <div className="mt-6 flex flex-col gap-4 animate-in fade-in">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-surface px-4 py-3 rounded-xl border border-border shadow-sm">
               <label className="text-sm font-bold text-foreground flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                  Comparison Results
               </label>
               {stats && (
                 <div className="flex items-center gap-6">
                    <span className="flex flex-col items-end"><span className="text-[10px] uppercase font-bold text-muted-foreground">Additions</span> <span className="text-sm font-black text-success">+{stats.additions.toLocaleString()} {diffMode === 'chars' ? 'chars' : diffMode === 'words' ? 'words' : 'lines'}</span></span>
                    <span className="flex flex-col items-end"><span className="text-[10px] uppercase font-bold text-muted-foreground">Deletions</span> <span className="text-sm font-black text-danger">-{stats.deletions.toLocaleString()} {diffMode === 'chars' ? 'chars' : diffMode === 'words' ? 'words' : 'lines'}</span></span>
                 </div>
               )}
            </div>

            {viewMode === "split" ? (
               renderSplitView()
            ) : (
               <div className="w-full rounded-xl border border-border bg-card p-6 shadow-sm overflow-x-auto custom-scrollbar">
                 <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-words">
                   {diffResult?.map((part, index) => {
                     const colorClass = part.added
                       ? "bg-success/20 text-success-foreground px-1 rounded mx-0.5"
                       : part.removed
                       ? "bg-danger/20 text-danger-foreground line-through px-1 rounded mx-0.5"
                       : "text-foreground opacity-90";
                     return (
                       <span key={index} className={colorClass}>
                         {part.value}
                       </span>
                     );
                   })}
                 </pre>
               </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
