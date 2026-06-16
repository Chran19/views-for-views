"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

type EncodeStandard = "encodeURIComponent" | "encodeURI" | "form";

interface ParsedUrl {
  protocol: string;
  host: string;
  pathname: string;
  searchParams: [string, string][];
  hash: string;
  isValid: boolean;
}

export default function UrlConverterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [standard, setStandard] = useState<EncodeStandard>("encodeURIComponent");
  const [batchMode, setBatchMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const processText = (text: string, currentMode: "encode" | "decode", currentStandard: EncodeStandard, isBatch: boolean) => {
    if (!text) return "";
    
    const encodeStr = (str: string) => {
      if (currentStandard === "encodeURIComponent") {
        return encodeURIComponent(str);
      } else if (currentStandard === "encodeURI") {
        return encodeURI(str);
      } else if (currentStandard === "form") {
        return encodeURIComponent(str).replace(/%20/g, "+");
      }
      return str;
    };

    const decodeStr = (str: string) => {
      let decodeTarget = str;
      if (currentStandard === "form") {
        decodeTarget = str.replace(/\+/g, "%20");
      }
      return decodeURIComponent(decodeTarget);
    };

    try {
      if (isBatch) {
        const lines = text.split("\n");
        return lines.map(line => currentMode === "encode" ? encodeStr(line) : decodeStr(line)).join("\n");
      } else {
        return currentMode === "encode" ? encodeStr(text) : decodeStr(text);
      }
    } catch (e) {
      throw new Error(currentMode === "encode" ? "Failed to encode URL." : "Malformed URI sequence.");
    }
  };

  const handleInputChange = (text: string) => {
    setInput(text);
    setError("");
    
    if (!text) {
      setOutput("");
      return;
    }

    try {
      setOutput(processText(text, mode, standard, batchMode));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  const handleSettingsChange = (newMode: "encode" | "decode", newStandard: EncodeStandard, newBatch: boolean) => {
    setMode(newMode);
    setStandard(newStandard);
    setBatchMode(newBatch);
    setError("");
    
    if (!input) return;

    try {
      setOutput(processText(input, newMode, newStandard, newBatch));
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  const swap = () => {
    const temp = output;
    if (!temp) return;
    const newMode = mode === "encode" ? "decode" : "encode";
    setMode(newMode);
    setInput(temp);
    try {
      setOutput(processText(temp, newMode, standard, batchMode));
      setError("");
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // URL Parsing Logic
  const parsedUrl = useMemo<ParsedUrl | null>(() => {
     if (!input.trim()) return null;
     
     // Only try to parse if it looks like a full URL (has http or https)
     let urlToParse = input.trim();
     if (mode === "decode" && output) {
        urlToParse = output.trim();
     }

     if (!urlToParse.startsWith("http://") && !urlToParse.startsWith("https://")) return null;

     try {
        const u = new URL(urlToParse);
        const params: [string, string][] = [];
        u.searchParams.forEach((value, key) => {
           params.push([key, value]);
        });
        return {
           protocol: u.protocol,
           host: u.host,
           pathname: u.pathname,
           searchParams: params,
           hash: u.hash,
           isValid: true
        };
     } catch (e) {
        return { isValid: false, protocol: "", host: "", pathname: "", searchParams: [], hash: "" };
     }
  }, [input, output, mode]);

  return (
    <ToolLayout
      title="Advanced URL Encoder / Decoder"
      description="Percent-encode URLs safely or decode query parameters. Features multiple encoding standards, multi-line batch processing, and a built-in URL parser."
      slug="url-converter"
      howToUse={[
        "Select your Mode: Encode (to convert spaces to %20) or Decode (to convert %20 back to spaces).",
        "Choose your standard: 'Full Component' is best for query parameters. 'Keep Structure' protects slashes (/) for full URLs.",
        "Check 'Batch Mode (Multi-line)' if you are pasting a list of 100+ different URLs separated by new lines.",
        "Type or paste your data into the Input box. The converted text appears instantly below.",
        "If you paste a full URL (starting with http://), a 'URL Inspector' panel will appear, breaking down the domain, paths, and query parameters.",
      ]}
      features={[
        "Real-time processing: Instantly encodes or decodes as you type",
        "Multi-Standard Support: encodeURIComponent, encodeURI, and Form (x-www-form-urlencoded)",
        "Batch Processing: Convert thousands of URLs line-by-line automatically",
        "URL Inspector: Visually breaks down full URLs into query parameter tables for easy debugging",
        "Strict RFC 3986 compliance for secure API integrations",
        "100% Client-Side Execution ensures private data is never logged",
      ]}
      faqs={[
        {
          question: "What is the difference between Full Component and Keep Structure?",
          answer: "Full Component (encodeURIComponent) encodes EVERYTHING including slashes (/) and question marks (?). It should ONLY be used on individual query parameters. Keep Structure (encodeURI) ignores slashes, so you can encode an entire URL at once without breaking the link.",
        },
        {
          question: "What is Form Encoding?",
          answer: "Form encoding (application/x-www-form-urlencoded) is an older standard where spaces are replaced with a plus sign (+) instead of '%20'. This is commonly used in legacy APIs and classic HTML form submissions.",
        },
        {
          question: "Why did I get a 'Malformed URI' error?",
          answer: "This happens when you try to decode a string that contains invalid percent-encoding (e.g., a '%' sign not followed by two valid hexadecimal characters). You may need to manually fix the typo in the string.",
        },
        {
          question: "Does this tool work offline?",
          answer: "Yes. All processing is powered by native browser JavaScript APIs, meaning it works entirely offline and your URLs are never sent to our servers.",
        },
      ]}
    >
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm mb-6 flex flex-col md:flex-row gap-5 items-center justify-between">
         <div className="flex bg-muted p-1 rounded-xl w-full md:w-auto">
           <button
             onClick={() => handleSettingsChange("encode", standard, batchMode)}
             className={`flex-1 md:flex-none rounded-lg px-6 py-2.5 text-sm font-bold tracking-wide transition-all ${
               mode === "encode" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted-hover"
             }`}
           >
             ENCODE
           </button>
           <button
             onClick={() => handleSettingsChange("decode", standard, batchMode)}
             className={`flex-1 md:flex-none rounded-lg px-6 py-2.5 text-sm font-bold tracking-wide transition-all ${
               mode === "decode" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted-hover"
             }`}
           >
             DECODE
           </button>
         </div>

         <div className="flex flex-wrap items-center justify-center gap-4 w-full md:w-auto">
            <div className="flex flex-col">
               <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Encoding Standard</label>
               <select
                 value={standard}
                 onChange={(e) => handleSettingsChange(mode, e.target.value as EncodeStandard, batchMode)}
                 className="rounded-lg border border-input-border bg-input px-3 py-1.5 text-sm font-medium text-foreground focus:border-primary focus:outline-none"
               >
                 <option value="encodeURIComponent">Full Component (RFC 3986)</option>
                 <option value="encodeURI">Keep Structure (encodeURI)</option>
                 <option value="form">Form (+ instead of %20)</option>
               </select>
            </div>
            
            <div className="h-8 w-px bg-border hidden md:block"></div>

            <label className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 transition-colors ${batchMode ? "border-primary bg-primary/5" : "border-border bg-surface"}`}>
               <span className="text-xs font-semibold text-foreground uppercase mr-2" title="Process each line independently">Batch Mode</span>
               <input type="checkbox" checked={batchMode} onChange={(e) => handleSettingsChange(mode, standard, e.target.checked)} className="accent-primary w-4 h-4" />
            </label>
         </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Panel */}
        <div className="flex flex-col h-full rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="p-3 border-b border-border bg-surface flex items-center justify-between">
            <div className="text-sm font-bold text-foreground uppercase tracking-wider">
              {mode === "encode" ? "Raw Input" : "Encoded Input"}
            </div>
            {input && (
               <button onClick={() => { setInput(""); setOutput(""); setError(""); }} className="text-xs text-muted-foreground hover:text-danger font-semibold transition-colors">
                  CLEAR
               </button>
            )}
          </div>
          <div className="relative flex-1 min-h-[300px]">
             <textarea
               value={input}
               onChange={(e) => handleInputChange(e.target.value)}
               placeholder={mode === "encode" ? "Enter text or URL parameters to encode..." : "Enter encoded string to decode..."}
               className="absolute inset-0 w-full resize-none bg-input p-5 font-mono text-sm leading-relaxed break-all text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
               spellCheck={false}
             />
          </div>
          {error && (
            <div className="border-t border-danger/20 bg-danger/10 p-3 text-sm text-danger flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
               {error}
            </div>
          )}
        </div>

        {/* Output Panel */}
        <div className="flex flex-col h-full rounded-xl border border-border bg-card shadow-sm overflow-hidden relative">
          <div className="p-3 border-b border-border bg-surface flex items-center justify-between">
            <div className="text-sm font-bold text-foreground uppercase tracking-wider">
              {mode === "encode" ? "Encoded Output" : "Raw Output"}
            </div>
            <div className="flex gap-2">
               <button
                 onClick={swap}
                 disabled={!output}
                 className="flex items-center gap-1.5 rounded-lg bg-surface border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                 title="Swap Input and Output"
               >
                 Swap ↕️
               </button>
               <button
                 onClick={handleCopy}
                 disabled={!output}
                 className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover transition-colors disabled:opacity-50"
               >
                 {copied ? "Copied!" : "Copy"}
               </button>
            </div>
          </div>
          
          <div className="relative flex-1 min-h-[300px]">
             <textarea
               readOnly
               value={output}
               placeholder={mode === "encode" ? "Encoded string will appear here..." : "Decoded text will appear here..."}
               className="absolute inset-0 w-full resize-none bg-muted/30 p-5 font-mono break-all text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
               spellCheck={false}
             />
          </div>
        </div>
      </div>

      {/* URL Inspector Panel */}
      {parsedUrl && parsedUrl.isValid && !batchMode && (
         <div className="mt-8 rounded-xl border border-primary/20 bg-primary/5 p-6 shadow-sm animate-in fade-in slide-in-from-bottom-4">
            <h3 className="text-lg font-bold text-primary mb-4 flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
               URL Inspector
            </h3>
            
            <div className="grid md:grid-cols-3 gap-4 mb-6">
               <div className="bg-card border border-border p-3 rounded-lg">
                  <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Protocol</div>
                  <div className="font-mono text-sm text-foreground">{parsedUrl.protocol}</div>
               </div>
               <div className="bg-card border border-border p-3 rounded-lg">
                  <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Hostname</div>
                  <div className="font-mono text-sm text-foreground break-all">{parsedUrl.host}</div>
               </div>
               <div className="bg-card border border-border p-3 rounded-lg">
                  <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Path</div>
                  <div className="font-mono text-sm text-foreground break-all">{parsedUrl.pathname || "/"}</div>
               </div>
            </div>

            {parsedUrl.searchParams.length > 0 && (
               <div>
                  <div className="text-[10px] uppercase font-bold text-muted-foreground mb-2 ml-1">Query Parameters ({parsedUrl.searchParams.length})</div>
                  <div className="bg-card border border-border rounded-lg overflow-hidden">
                     <table className="w-full text-sm text-left">
                        <thead className="bg-surface text-muted-foreground font-semibold text-xs uppercase border-b border-border">
                           <tr>
                              <th className="px-4 py-2 w-1/3">Key</th>
                              <th className="px-4 py-2 border-l border-border">Value</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                           {parsedUrl.searchParams.map(([key, value], i) => (
                              <tr key={i} className="hover:bg-surface-hover transition-colors">
                                 <td className="px-4 py-2 font-mono text-primary break-all">{key}</td>
                                 <td className="px-4 py-2 border-l border-border font-mono text-foreground break-all">{value}</td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
            )}
            
            {parsedUrl.hash && (
               <div className="mt-4 bg-card border border-border p-3 rounded-lg flex items-center gap-2">
                  <div className="text-[10px] uppercase font-bold text-muted-foreground">Hash / Fragment:</div>
                  <div className="font-mono text-sm text-foreground">{parsedUrl.hash}</div>
               </div>
            )}
         </div>
      )}
    </ToolLayout>
  );
}
