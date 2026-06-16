"use client";

import { useState, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function JsonValidatorPage() {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid" | "repaired">("idle");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [indent, setIndent] = useState<number | string>(2);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateJson = () => {
    if (!input.trim()) {
      setStatus("idle");
      setMessage("");
      return;
    }

    try {
      const parsed = JSON.parse(input);
      // If valid, format it nicely
      setInput(JSON.stringify(parsed, null, indent));
      setStatus("valid");
      setMessage("Perfect! Your JSON is perfectly valid.");
    } catch (error: any) {
      setStatus("invalid");
      // Clean up the error message for better UX
      const errorMessage = error.message.replace("JSON.parse: ", "");
      setMessage(`Syntax Error: ${errorMessage}`);
    }
  };

  const minifyJson = () => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      setInput(JSON.stringify(parsed));
      setStatus("valid");
      setMessage("JSON successfully minified!");
    } catch (error: any) {
      setStatus("invalid");
      const errorMessage = error.message.replace("JSON.parse: ", "");
      setMessage(`Cannot Minify: Invalid JSON - ${errorMessage}`);
    }
  };

  const repairJson = () => {
    if (!input.trim()) return;
    try {
       // First try if it's already valid
       const parsed = JSON.parse(input);
       setInput(JSON.stringify(parsed, null, indent));
       setStatus("valid");
       setMessage("JSON is already valid.");
       return;
    } catch (e) {
       // Try some basic regex repairs
       let repaired = input;
       
       // Replace single quotes with double quotes around keys and values (dangerous but helps JS objects)
       // This regex is rudimentary and for basic object literals
       repaired = repaired.replace(/'([^']+)'\s*:/g, '"$1":');
       // Replace trailing commas
       repaired = repaired.replace(/,\s*([\]}])/g, '$1');
       // Try to quote unquoted keys
       repaired = repaired.replace(/([{,]\s*)([a-zA-Z0-9_]+)(\s*:)/g, '$1"$2"$3');

       try {
          const parsedRepaired = JSON.parse(repaired);
          setInput(JSON.stringify(parsedRepaired, null, indent));
          setStatus("repaired");
          setMessage("JSON Repaired! We fixed missing quotes or trailing commas.");
       } catch (err: any) {
          setStatus("invalid");
          setMessage("Could not auto-repair. The syntax is too broken. " + err.message);
       }
    }
  };

  const handleCopy = async () => {
    if (!input) return;
    await navigator.clipboard.writeText(input);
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
      setStatus("idle");
      setMessage("");
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownload = () => {
    if (!input) return;
    const blob = new Blob([input], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName ? `valid-${fileName}` : "formatted-data.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
     setInput("");
     setStatus("idle");
     setMessage("");
     setFileName(null);
  };

  return (
    <ToolLayout
      title="Advanced JSON Validator & Formatter"
      description="Instantly validate, format, minify, and auto-repair broken JSON. Catch syntax errors exactly where they happen and fix trailing commas securely."
      slug="json-validator"
      howToUse={[
        "Step 1: Paste your raw, minified, or broken JSON text into the editor, or upload a .json file.",
        "Step 2: Choose your indentation preference (2 spaces, 4 spaces, or Tabs).",
        "Step 3: Click 'Format & Validate'. If valid, it will beautifully indent your code.",
        "Step 4: If invalid, a red error will pinpoint the exact character causing the crash.",
        "Step 5: Click 'Auto-Repair' to attempt fixing common issues like trailing commas or single quotes.",
        "Step 6: Use the 'Minify' button to compress the JSON to a single line before deploying."
      ]}
      features={[
        "Strict ECMAScript JSON parsing engine catches deeply nested syntax errors.",
        "Auto-Repair Tool: Fixes trailing commas, single quotes, and unquoted keys automatically.",
        "One-Click Minification: Strips all whitespace for optimized API payloads.",
        "File Support: Upload massive .json files directly and download the formatted result.",
        "Custom Indentation: Choose between 2-space, 4-space, or Tab formatting.",
        "100% Client-Side Privacy: Your proprietary API responses never leave your browser."
      ]}
      faqs={[
        {
          question: "What makes JSON invalid?",
          answer: "JSON has very strict formatting rules. Common errors that break JSON include: using single quotes (') instead of double quotes (\"), forgetting to wrap property keys in quotes, leaving a trailing comma at the end of an array, or forgetting a closing bracket."
        },
        {
          question: "How does the Auto-Repair tool work?",
          answer: "If you accidentally copy a standard JavaScript object (which allows single quotes and trailing commas), standard JSON.parse will crash. The Auto-Repair tool uses regex patterns to clean up trailing commas and wrap unquoted keys in double quotes before parsing."
        },
        {
          question: "Is this tool safe for sensitive API payloads?",
          answer: "Yes! Developer privacy is our top priority. We use native browser APIs to validate and format your data locally. Absolutely zero data is uploaded or sent to a server."
        },
        {
          question: "Can it format unreadable, minified JSON?",
          answer: "Yes. When you copy JSON from an API response, it is often minified (crammed onto a single line). Paste it here and click Format, and the tool will automatically un-minify it with proper line breaks."
        }
      ]}
    >
      <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
        
        {/* Settings Panel */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6 flex flex-wrap items-center justify-between gap-4">
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                 <span className="text-xl">🛠️</span>
                 <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">JSON Toolset</h3>
              </div>
              <div className="h-6 w-px bg-border mx-2 hidden sm:block"></div>
              <div className="flex items-center gap-2">
                 <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Indent:</label>
                 <select value={indent} onChange={(e) => setIndent(e.target.value === "tab" ? "\t" : parseInt(e.target.value))} className="bg-surface border border-border text-foreground text-sm font-bold rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary">
                    <option value={2}>2 Spaces</option>
                    <option value={4}>4 Spaces</option>
                    <option value="tab">Tabs</option>
                 </select>
              </div>
           </div>

           <div className="flex items-center gap-2">
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".json,.txt" className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-bold uppercase tracking-wider text-foreground shadow-sm hover:bg-muted active:scale-95 transition-all flex items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                 Upload JSON
              </button>
           </div>
        </div>

        {/* Status Alerts */}
        <div className="min-h-[60px]">
           {status === "valid" && (
             <div className="rounded-xl border border-success/30 bg-success/10 px-6 py-4 text-success font-bold flex items-center gap-3 shadow-sm animate-in fade-in">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
               {message}
             </div>
           )}
           {status === "repaired" && (
             <div className="rounded-xl border border-warning/30 bg-warning/10 px-6 py-4 text-warning-foreground font-bold flex items-center gap-3 shadow-sm animate-in fade-in">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
               {message}
             </div>
           )}
           {status === "invalid" && (
             <div className="rounded-xl border border-danger/30 bg-danger/10 px-6 py-4 text-danger font-bold flex items-center gap-3 shadow-sm animate-in slide-in-from-top-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>
               {message}
             </div>
           )}
        </div>

        {/* Editor Area */}
        <div className="flex flex-col gap-2 relative">
          <div className="flex items-center justify-between px-2">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
               Editor
               {fileName && <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-mono truncate max-w-[200px] uppercase tracking-wider">{fileName}</span>}
            </label>
            <div className="flex gap-2">
              <button onClick={handleDownload} disabled={!input || status === "invalid"} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold bg-surface border border-border text-foreground hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                 <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                 Download
              </button>
              <button onClick={handleCopy} disabled={!input} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${copied ? 'bg-success/20 text-success' : 'bg-primary/10 text-primary hover:bg-primary/20'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                 {copied ? "Copied!" : "Copy JSON"}
              </button>
              <button onClick={clearAll} className="text-xs font-bold text-muted-foreground hover:text-danger ml-2 transition-colors">
                Clear
              </button>
            </div>
          </div>
          <div className="relative">
             <textarea
               value={input}
               onChange={(e) => {
                 setInput(e.target.value);
                 if (status !== "idle") setStatus("idle");
                 if (message) setMessage("");
               }}
               placeholder="{\n  &#34;paste&#34;: &#34;your JSON data here...&#34;\n}"
               className={`min-h-[500px] w-full resize-y rounded-2xl border-2 bg-input p-5 font-mono text-sm leading-relaxed text-foreground shadow-inner focus:outline-none custom-scrollbar whitespace-pre transition-colors ${
                 status === "invalid" ? "border-danger/50 focus:border-danger bg-danger/5" : 
                 status === "valid" || status === "repaired" ? "border-success/50 focus:border-success" : 
                 "border-input-border focus:border-primary focus:ring-4 focus:ring-primary/10"
               }`}
             />
             {/* Line Numbers overlay (simplified concept, since it's hard to sync textarea perfectly without a code mirror, we stick to clean UI) */}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
          <button
            onClick={validateJson}
            className="w-full sm:w-auto min-w-[180px] rounded-xl bg-primary px-8 py-4 text-base font-black uppercase tracking-wider text-primary-foreground hover:bg-primary-hover active:scale-95 transition-all shadow-md hover:shadow-primary/20"
          >
            Format & Validate
          </button>
          <button
            onClick={repairJson}
            className="w-full sm:w-auto min-w-[160px] rounded-xl border-2 border-warning text-warning bg-warning/5 px-8 py-4 text-base font-bold uppercase tracking-wider hover:bg-warning hover:text-warning-foreground active:scale-95 transition-all shadow-sm"
          >
            Auto-Repair
          </button>
          <button
            onClick={minifyJson}
            className="w-full sm:w-auto min-w-[160px] rounded-xl border border-border bg-surface px-8 py-4 text-base font-bold uppercase tracking-wider text-foreground hover:bg-muted active:scale-95 transition-all shadow-sm"
          >
            Minify (1-Line)
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
