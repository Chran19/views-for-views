"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CssMinifierPage() {
  const [input, setInput] = useState<string>("");
  const [mode, setMode] = useState<"minify" | "format">("minify");
  const [removeComments, setRemoveComments] = useState(true);
  const [removeLastSemicolon, setRemoveLastSemicolon] = useState(true);
  const [isCopied, setIsCopied] = useState(false);

  const output = useMemo(() => {
    if (!input.trim()) return "";
    
    let processed = input;

    if (mode === "minify") {
       // Minification logic
       if (removeComments) {
          processed = processed.replace(/\/\*[\s\S]*?\*\//g, ""); // Remove block comments
       }
       processed = processed
          .replace(/\s+/g, " ") // Collapse whitespace
          .replace(/\s*([\{\}\:\;\,])\s*/g, "$1"); // Remove spaces around delimiters
       
       if (removeLastSemicolon) {
          processed = processed.replace(/\;}/g, "}"); // Remove trailing semicolons before closing brace
       }
       
       processed = processed.trim();
    } else {
       // Formatting (Beautify) logic
       // A very basic but effective CSS formatter
       if (removeComments) {
          processed = processed.replace(/\/\*[\s\S]*?\*\//g, ""); // Remove comments if requested
       }
       
       processed = processed
          .replace(/\s*([\{\}\:\;\,])\s*/g, "$1") // Strip spaces first
          .replace(/\{/g, " {\n  ") // Add space before {, newline and indent after
          .replace(/\}/g, "\n}\n\n") // Newline before }, double newline after
          .replace(/\;/g, ";\n  ") // Newline and indent after ;
          .replace(/\,/g, ", ") // Space after commas
          .replace(/\:/g, ": ") // Space after colons
          .replace(/  \}/g, "}") // Fix indentation for closing braces
          .replace(/\n\s*\n/g, "\n\n") // Collapse triple newlines
          .trim();
    }

    return processed;
  }, [input, mode, removeComments, removeLastSemicolon]);

  const originalSize = new Blob([input]).size;
  const newSize = new Blob([output]).size;
  const savingsPercent = originalSize > 0 && mode === "minify"
    ? (((originalSize - newSize) / originalSize) * 100).toFixed(1) 
    : "0.0";

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
     const blob = new Blob([output], { type: "text/css" });
     const url = URL.createObjectURL(blob);
     const a = document.createElement("a");
     a.href = url;
     a.download = `style_${mode === 'minify' ? 'minified' : 'formatted'}.css`;
     a.click();
     URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="Advanced CSS Minifier & Formatter"
      description="Compress and minify your CSS code instantly, or format messy CSS back into readable code. Features real-time file size analytics and custom optimization toggles."
      slug="css-minifier"
      howToUse={[
        "Step 1: Paste your raw CSS code into the left input box.",
        "Step 2: Choose whether you want to 'Minify' (compress) or 'Format' (beautify) the code.",
        "Step 3: Toggle advanced settings like removing comments or stripping trailing semicolons.",
        "Step 4: Check the Live Analytics bar to see exactly how many kilobytes you are saving.",
        "Step 5: Click 'Copy Output' or 'Download .css' to get your optimized file."
      ]}
      features={[
        "Dual Engine: Flawlessly minify production code or beautify unreadable spaghetti code.",
        "Live File Size Analytics: Instantly calculates the exact byte-size and percentage saved.",
        "Custom Optimization: Choose exactly what gets stripped with granular toggle controls.",
        "100% Client-Side Private: Your proprietary CSS is processed entirely within your browser memory.",
        "Download Export: Instantly save your output directly as a .css file."
      ]}
      faqs={[
        {
          question: "Why should I minify my CSS?",
          answer: "Minifying CSS drastically reduces the file size of your stylesheets. Smaller stylesheets download faster, which improves your website's load time, Core Web Vitals, and overall SEO rankings."
        },
        {
          question: "Does minifying change how my CSS works?",
          answer: "No. Browsers do not need spaces, line breaks, or comments to understand CSS. Minification simply removes this 'human-readable' formatting, leaving only the raw mathematical rules the browser needs."
        },
        {
          question: "Can I reverse minified CSS back to normal?",
          answer: "Yes! Switch the mode at the top from 'Minify' to 'Format' and paste your minified CSS in. It will automatically add all the correct indentations, line breaks, and spaces back in."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        {/* Master Control Bar */}
        <div className="w-full bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
           
           <div className="flex bg-input p-1.5 rounded-2xl border border-border">
             <button 
               onClick={() => setMode("minify")}
               className={`px-8 py-3 text-sm font-black uppercase tracking-widest rounded-xl transition-all ${mode === "minify" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"}`}
             >
               Minify CSS
             </button>
             <button 
               onClick={() => setMode("format")}
               className={`px-8 py-3 text-sm font-black uppercase tracking-widest rounded-xl transition-all ${mode === "format" ? "bg-[#a855f7] text-white shadow-md" : "text-muted-foreground hover:text-foreground"}`}
             >
               Format CSS
             </button>
           </div>

           <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <label className="flex items-center gap-3 cursor-pointer group bg-surface px-4 py-3 rounded-2xl border border-border hover:border-primary/50 transition-colors">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${removeComments ? "bg-primary border-primary text-primary-foreground" : "bg-card border-input-border group-hover:border-primary"}`}>
                  {removeComments && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                </div>
                <span className="text-xs font-bold text-foreground uppercase tracking-wider">Remove Comments</span>
                <input type="checkbox" className="hidden" checked={removeComments} onChange={(e) => setRemoveComments(e.target.checked)} />
              </label>

              {mode === "minify" && (
                 <label className="flex items-center gap-3 cursor-pointer group bg-surface px-4 py-3 rounded-2xl border border-border hover:border-primary/50 transition-colors">
                   <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${removeLastSemicolon ? "bg-primary border-primary text-primary-foreground" : "bg-card border-input-border group-hover:border-primary"}`}>
                     {removeLastSemicolon && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                   </div>
                   <span className="text-xs font-bold text-foreground uppercase tracking-wider">Strip Last Semicolon</span>
                   <input type="checkbox" className="hidden" checked={removeLastSemicolon} onChange={(e) => setRemoveLastSemicolon(e.target.checked)} />
                 </label>
              )}
           </div>
        </div>

        {/* Live Analytics */}
        {input && mode === "minify" && (
          <div className="w-full grid grid-cols-3 bg-surface rounded-3xl border border-border shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-2">
             <div className="flex flex-col p-6 items-center justify-center border-r border-border bg-card">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Original Size</span>
                <span className="text-3xl font-black text-foreground">{formatSize(originalSize)}</span>
             </div>
             <div className="flex flex-col p-6 items-center justify-center border-r border-border bg-card">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Minified Size</span>
                <span className="text-3xl font-black text-primary">{formatSize(newSize)}</span>
             </div>
             <div className="flex flex-col p-6 items-center justify-center bg-success/10 text-success">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">Total Space Saved</span>
                <span className="text-4xl font-black">-{savingsPercent}%</span>
             </div>
          </div>
        )}

        {/* Dual Panel Editor */}
        <div className="grid lg:grid-cols-2 gap-6 w-full">
          
          {/* Input Panel */}
          <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
             <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                <h3 className="font-black text-foreground flex items-center gap-2 uppercase tracking-widest text-sm">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                   Raw CSS Input
                </h3>
                <button 
                  onClick={() => setInput("")}
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-danger transition-colors bg-input px-3 py-1.5 rounded-md border border-border"
                >
                  Clear
                </button>
             </div>
             
             <textarea
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="/* Paste your CSS here */&#10;body {&#10;  background-color: #fff;&#10;  color: #333;&#10;}"
               className="w-full h-[500px] bg-input px-6 py-6 font-mono text-sm sm:text-base text-foreground focus:outline-none focus:ring-inset focus:ring-4 focus:ring-primary/20 resize-none whitespace-pre"
               spellCheck="false"
             />
          </div>

          {/* Output Panel */}
          <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
             <div className={`px-6 py-4 border-b border-border flex justify-between items-center ${mode === 'minify' ? 'bg-primary/10 border-primary/20' : 'bg-[#a855f7]/10 border-[#a855f7]/20'}`}>
                <h3 className={`font-black flex items-center gap-2 uppercase tracking-widest text-sm ${mode === 'minify' ? 'text-primary' : 'text-[#a855f7]'}`}>
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                   Output Result
                </h3>
             </div>
             
             <div className="relative">
                <textarea
                  value={output}
                  readOnly
                  placeholder="Result will appear here instantly..."
                  className={`w-full h-[500px] px-6 py-6 font-mono text-sm sm:text-base focus:outline-none resize-none break-all ${mode === 'minify' ? 'bg-primary/5 text-primary-foreground focus:ring-inset focus:ring-4 focus:ring-primary/20' : 'bg-[#a855f7]/5 text-foreground whitespace-pre focus:ring-inset focus:ring-4 focus:ring-[#a855f7]/20'}`}
                  spellCheck="false"
                />
                
                {/* Floating Actions */}
                <div className="absolute bottom-6 right-6 flex gap-3">
                   <button 
                     onClick={handleDownload}
                     disabled={!output}
                     className="px-4 py-3 bg-card text-foreground font-bold uppercase tracking-wider text-xs rounded-xl hover:bg-surface transition-all shadow-md border border-border flex items-center gap-2 disabled:opacity-50"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                     <span className="hidden sm:inline">Download</span>
                   </button>
                   <button 
                     onClick={handleCopy}
                     disabled={!output}
                     className={`px-6 py-3 font-black uppercase tracking-widest rounded-xl transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 ${mode === 'minify' ? 'bg-primary text-primary-foreground hover:bg-primary-hover' : 'bg-[#a855f7] text-white hover:bg-[#9333ea]'}`}
                   >
                     {isCopied ? (
                       <>
                         <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                         Copied!
                       </>
                     ) : (
                       <>
                         <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                         Copy Result
                       </>
                     )}
                   </button>
                </div>
             </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
