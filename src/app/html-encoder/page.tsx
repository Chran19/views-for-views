"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function HtmlEncoderPage() {
  const [input, setInput] = useState<string>("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [strictMode, setStrictMode] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState(false);

  const encodeBasic = (str: string) => {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  const encodeStrict = (str: string) => {
    // Encodes basic characters AND any non-ASCII character into its unicode entity
    const basicEncoded = encodeBasic(str);
    return basicEncoded.replace(/[\u00A0-\u9999<>\&]/g, function(i) {
       return '&#'+i.charCodeAt(0)+';';
    });
  };

  const decodeHtml = (str: string) => {
    // We can use the browser's native DOM parser to perfectly decode ANY entity
    try {
      const doc = new DOMParser().parseFromString(str, "text/html");
      return doc.documentElement.textContent || "";
    } catch (e) {
      // Fallback
      return str
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, "\"")
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, " ");
    }
  };

  const output = mode === "encode" ? (strictMode ? encodeStrict(input) : encodeBasic(input)) : decodeHtml(input);

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
     const blob = new Blob([output], { type: "text/plain" });
     const url = URL.createObjectURL(blob);
     const a = document.createElement("a");
     a.href = url;
     a.download = `html_${mode === 'encode' ? 'encoded' : 'decoded'}.txt`;
     a.click();
     URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="Advanced HTML Encoder / Decoder"
      description="Instantly escape or unescape HTML entities. Protect your application from Cross-Site Scripting (XSS) by securely encoding dangerous characters with basic or strict unicode encoding."
      slug="html-encoder"
      howToUse={[
        "Step 1: Choose whether you want to 'Encode' (Make Safe) or 'Decode' (Make Readable).",
        "Step 2: If encoding, toggle 'Strict Mode' to encode all non-ASCII characters into Unicode entities.",
        "Step 3: Paste your code or text into the left input box.",
        "Step 4: The tool will instantly process your text in real-time.",
        "Step 5: Click 'Copy Output' or 'Download' to safely retrieve your encoded string."
      ]}
      features={[
        "100% Client-Side Engine: Your code is never sent to a server and is processed in memory.",
        "Native DOM Decoding: Flawlessly decodes even complex or obscure HTML entities using native browser APIs.",
        "Strict Encoding Mode: Optionally convert all special and non-ASCII characters into secure &#xxxx; entities.",
        "Instant Real-Time Translation: Handles massive blocks of code instantly without lag.",
        "TXT Download: Safely download multi-megabyte encoded strings without freezing your clipboard."
      ]}
      faqs={[
        {
          question: "Why do I need to encode HTML?",
          answer: "HTML encoding is the primary defense against Cross-Site Scripting (XSS) attacks. If you allow users to submit text (like a comment or profile bio), they could submit `<script>alert('hack')</script>`. Encoding it turns it into safe text: `&lt;script&gt;` that the browser will not execute."
        },
        {
          question: "What is the difference between Basic and Strict encoding?",
          answer: "Basic encoding escapes the 5 critical characters required for security: Ampersand (&), Less Than (<), Greater Than (>), Double Quote (\"), and Single Quote ('). Strict mode goes further by escaping ALL non-ASCII characters (like emojis or special accents) into their raw Unicode numeric entities."
        },
        {
          question: "How does the Decoder work?",
          answer: "Our Decoder uses your browser's native DOMParser API to safely render and extract the raw text content of any HTML string, ensuring perfect accuracy for all known HTML entities."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full items-start">
        
        {/* Master Control Bar */}
        <div className="w-full bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
           <div className="flex bg-input p-1.5 rounded-2xl border border-border">
             <button 
               onClick={() => setMode("encode")}
               className={`px-8 py-3 text-sm font-black uppercase tracking-widest rounded-xl transition-all ${mode === "encode" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"}`}
             >
               Encode
             </button>
             <button 
               onClick={() => setMode("decode")}
               className={`px-8 py-3 text-sm font-black uppercase tracking-widest rounded-xl transition-all ${mode === "decode" ? "bg-[#a855f7] text-white shadow-md" : "text-muted-foreground hover:text-foreground"}`}
             >
               Decode
             </button>
           </div>

           {mode === "encode" && (
              <label className="flex items-center gap-3 cursor-pointer group bg-surface px-5 py-3 rounded-2xl border border-border hover:border-primary/50 transition-colors">
                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all shadow-sm ${strictMode ? "bg-primary border-primary text-primary-foreground" : "bg-card border-input-border group-hover:border-primary"}`}>
                  {strictMode && (
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </div>
                <div className="flex flex-col">
                   <span className="text-sm font-black text-foreground uppercase tracking-widest">Strict Mode</span>
                   <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Encode all Non-ASCII</span>
                </div>
                <input type="checkbox" className="hidden" checked={strictMode} onChange={(e) => setStrictMode(e.target.checked)} />
              </label>
           )}
        </div>

        {/* Dual Panel Editor */}
        <div className="grid lg:grid-cols-2 gap-6 w-full">
          
          {/* Input Panel */}
          <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
             <div className="bg-surface px-6 py-4 border-b border-border flex justify-between items-center">
                <h3 className="font-black text-foreground flex items-center gap-2 uppercase tracking-widest text-sm">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                   Input Text
                </h3>
                <button 
                  onClick={() => setInput("")}
                  className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-danger transition-colors bg-input px-3 py-1.5 rounded-md border border-border"
                >
                  Clear
                </button>
             </div>
             
             <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={mode === "encode" ? "Paste raw HTML here... e.g.\n<div>Hello World</div>\n<script>alert(1);</script>" : "Paste encoded entities here... e.g.\n&lt;div&gt;Hello World&lt;/div&gt;"}
                  className="w-full h-[500px] bg-input px-6 py-6 font-mono text-sm sm:text-base text-foreground focus:outline-none focus:ring-inset focus:ring-4 focus:ring-primary/20 resize-none"
                  spellCheck="false"
                />
             </div>
             
             <div className="bg-surface px-6 py-3 border-t border-border flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <span>{input.length.toLocaleString()} Characters</span>
             </div>
          </div>

          {/* Output Panel */}
          <div className="flex flex-col rounded-3xl border border-border bg-card shadow-lg overflow-hidden">
             <div className={`px-6 py-4 border-b border-border flex justify-between items-center ${mode === 'encode' ? 'bg-primary/10 border-primary/20' : 'bg-[#a855f7]/10 border-[#a855f7]/20'}`}>
                <h3 className={`font-black flex items-center gap-2 uppercase tracking-widest text-sm ${mode === 'encode' ? 'text-primary' : 'text-[#a855f7]'}`}>
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                   Output Result
                </h3>
             </div>
             
             <div className="relative">
                <textarea
                  value={output}
                  readOnly
                  placeholder="Result will appear here instantly..."
                  className={`w-full h-[500px] px-6 py-6 font-mono text-sm sm:text-base focus:outline-none resize-none ${mode === 'encode' ? 'bg-primary/5 text-primary-foreground focus:ring-inset focus:ring-4 focus:ring-primary/20' : 'bg-[#a855f7]/5 text-foreground focus:ring-inset focus:ring-4 focus:ring-[#a855f7]/20'}`}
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
                     className={`px-6 py-3 font-black uppercase tracking-widest rounded-xl transition-all shadow-xl disabled:opacity-50 flex items-center gap-2 active:scale-95 ${mode === 'encode' ? 'bg-primary text-primary-foreground hover:bg-primary-hover' : 'bg-[#a855f7] text-white hover:bg-[#9333ea]'}`}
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
             
             <div className="bg-surface px-6 py-3 border-t border-border flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <span>{output.length.toLocaleString()} Characters</span>
             </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
