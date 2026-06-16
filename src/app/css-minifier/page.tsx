"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function CssMinifierPage() {
  const [input, setInput] = useState<string>("");
  const [isCopied, setIsCopied] = useState(false);

  const minified = useMemo(() => {
    if (!input.trim()) return "";
    return input
      .replace(/\/\*[\s\S]*?\*\//g, "") // Remove all block comments
      .replace(/\s+/g, " ") // Collapse all whitespace into a single space
      .replace(/\s*([\{\}\:\;\,])\s*/g, "$1") // Remove spaces around delimiters
      .replace(/\;}/g, "}") // Remove trailing semicolons before a closing brace
      .trim(); // Trim any leading/trailing spaces
  }, [input]);

  const originalSize = new Blob([input]).size;
  const minifiedSize = new Blob([minified]).size;
  const savingsPercent = originalSize > 0 
    ? (((originalSize - minifiedSize) / originalSize) * 100).toFixed(1) 
    : "0.0";

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(minified);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <ToolLayout
      title="CSS Minifier"
      description="Compress and minify your CSS code instantly. Remove comments, whitespace, and formatting to reduce file size and significantly improve your website's load speed."
      slug="css-minifier"
      howToUse={[
        "Step 1: Paste your raw, formatted CSS code into the input box.",
        "Step 2: The tool instantly strips out comments and collapses all whitespace.",
        "Step 3: Check the stats bar to see exactly how many kilobytes you saved.",
        "Step 4: Click the 'Copy Minified CSS' button.",
        "Step 5: Paste the minified code into your production stylesheet."
      ]}
      features={[
        "100% Client-Side: Your code is processed entirely in your browser",
        "Safely removes all /* comments */ and multi-line breaks",
        "Optimizes syntax by removing unnecessary spaces and trailing semicolons",
        "Real-time file size savings calculation",
        "Lightning fast, processing thousands of lines of CSS instantly"
      ]}
      faqs={[
        {
          question: "Why should I minify my CSS?",
          answer: "Minifying CSS drastically reduces the file size of your stylesheets. Smaller stylesheets download faster, which improves your website's load time, Core Web Vitals, and overall SEO rankings.",
        },
        {
          question: "Does minifying change how my CSS works?",
          answer: "No. Browsers do not need spaces, line breaks, or comments to understand CSS. Minification simply removes this 'human-readable' formatting, leaving only the raw mathematical rules the browser needs.",
        },
        {
          question: "Can I reverse minified CSS back to normal?",
          answer: "Yes! While this tool specifically minifies CSS, you can use a 'CSS Formatter' or 'CSS Beautifier' tool to automatically add the line breaks and spaces back in.",
        },
        {
          question: "Is my proprietary CSS safe?",
          answer: "Yes, 100%. We do not use a backend server to process your code. The minification algorithm runs entirely within your own computer's memory.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
        
        {/* Stats Bar */}
        {input && (
          <div className="flex items-center justify-between bg-surface p-4 rounded-2xl border border-border shadow-sm animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-6">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Original</span>
                <span className="font-mono text-foreground font-bold">{formatSize(originalSize)}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Minified</span>
                <span className="font-mono text-primary font-bold">{formatSize(minifiedSize)}</span>
              </div>
            </div>
            
            {Number(savingsPercent) > 0 && (
              <div className="bg-success/10 border border-success/20 text-success px-4 py-2 rounded-xl flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <span className="font-black text-lg">-{savingsPercent}%</span>
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">Saved</span>
              </div>
            )}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          
          {/* Input */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground">
                Raw CSS
              </label>
              <button 
                onClick={() => setInput("")}
                className="text-xs font-semibold text-danger hover:underline"
              >
                Clear
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="/* Paste your CSS here */&#10;body {&#10;  background-color: #fff;&#10;  color: #333;&#10;}"
              className="w-full h-[500px] rounded-2xl border border-input-border bg-input px-4 py-4 font-mono text-sm text-foreground focus:border-primary focus:outline-none resize-none shadow-sm whitespace-pre"
              spellCheck="false"
            />
          </div>

          {/* Output */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-primary">
                Minified Output
              </label>
            </div>
            <div className="relative h-full">
              <textarea
                value={minified}
                readOnly
                placeholder="Minified CSS will appear here..."
                className="w-full h-[500px] rounded-2xl border border-primary/30 bg-primary/5 px-4 py-4 font-mono text-sm text-foreground focus:outline-none resize-none shadow-sm break-all"
                spellCheck="false"
              />
              <div className="absolute bottom-4 right-4">
                <button 
                  onClick={handleCopy}
                  disabled={!minified}
                  className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary-hover active:scale-95 transition-all shadow-md disabled:opacity-50 disabled:active:scale-100 flex items-center gap-2"
                >
                  {isCopied ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                      Copy Minified CSS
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
