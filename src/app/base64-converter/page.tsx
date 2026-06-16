"use client";

import { useState, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function Base64ConverterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  
  // Advanced Options
  const [urlSafe, setUrlSafe] = useState(false);
  const [includeDataUri, setIncludeDataUri] = useState(true);
  const [dataUriMime, setDataUriMime] = useState("text/plain");

  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const encodeBase64 = (text: string, safe: boolean) => {
    try {
      // Handle utf-8 encoding safely
      let b64 = btoa(unescape(encodeURIComponent(text)));
      if (safe) {
        b64 = b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      }
      return b64;
    } catch (e) {
      throw new Error("Failed to encode text. Ensure input is valid UTF-8.");
    }
  };

  const decodeBase64 = (text: string) => {
    try {
      // First, normalize Base64URL back to standard Base64 if needed
      let normalized = text.replace(/-/g, "+").replace(/_/g, "/");
      
      // Remove any data URI prefix if it exists during decode attempt (for text decoding)
      if (normalized.startsWith("data:") && normalized.includes("base64,")) {
        normalized = normalized.split("base64,")[1];
      }

      // Re-pad if necessary
      while (normalized.length % 4 !== 0) {
        normalized += "=";
      }
      
      return decodeURIComponent(escape(atob(normalized)));
    } catch (e) {
      throw new Error("Invalid Base64 string. Check for missing padding or invalid characters.");
    }
  };

  const processInput = (text: string, currentMode: "encode" | "decode", safeUrl: boolean) => {
    setInput(text);
    setError("");
    
    if (!text.trim()) {
      setOutput("");
      return;
    }

    try {
      if (currentMode === "encode") {
        const b64 = encodeBase64(text, safeUrl);
        setOutput(b64);
      } else {
        const decoded = decodeBase64(text);
        setOutput(decoded);
      }
    } catch (e: any) {
      setError(e.message || "An error occurred during processing.");
      setOutput("");
    }
  };

  const handleModeChange = (newMode: "encode" | "decode") => {
    setMode(newMode);
    
    // Swap input and output
    const tempInput = output;
    setInput(tempInput);
    
    if (!tempInput.trim()) {
       setOutput("");
       setError("");
       return;
    }

    try {
      if (newMode === "encode") {
        setOutput(encodeBase64(tempInput, urlSafe));
      } else {
        setOutput(decodeBase64(tempInput));
      }
      setError("");
    } catch (e: any) {
      setError(e.message);
      setOutput("");
    }
  };

  const handleUrlSafeToggle = (checked: boolean) => {
     setUrlSafe(checked);
     if (mode === "encode" && input) {
        processInput(input, "encode", checked);
     }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setDataUriMime(file.type || "application/octet-stream");
    const reader = new FileReader();
    
    if (mode === "encode") {
      reader.onload = (ev) => {
        if (ev.target?.result) {
          const result = ev.target.result.toString();
          
          if (includeDataUri && !urlSafe) {
             setOutput(result);
          } else {
             let base64 = result.includes(",") ? result.split(",")[1] : result;
             if (urlSafe) {
                base64 = base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
             }
             setOutput(base64);
          }
          setInput(`[Binary File Uploaded: ${file.name} (${(file.size / 1024).toFixed(2)} KB)]\n\nFile contents are converted directly to Base64 in the output window.`);
          setError("");
        }
      };
      reader.readAsDataURL(file);
    } else {
      // If decoding, read file as text assuming they uploaded a .txt containing base64
      reader.onload = (ev) => {
        if (ev.target?.result) {
          const text = ev.target.result.toString();
          processInput(text, "decode", urlSafe);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadDecoded = () => {
     if (!input) return;
     try {
        let b64 = input;
        let mime = "application/octet-stream";
        let extension = "bin";

        // Extract mime if data URI
        if (b64.startsWith("data:") && b64.includes("base64,")) {
           const parts = b64.split("base64,");
           const meta = parts[0].replace("data:", "").replace(";", "");
           if (meta) mime = meta;
           b64 = parts[1];
           
           if (mime.includes("image/png")) extension = "png";
           else if (mime.includes("image/jpeg")) extension = "jpg";
           else if (mime.includes("application/pdf")) extension = "pdf";
           else if (mime.includes("text/plain")) extension = "txt";
        }

        // Normalize URL Safe
        b64 = b64.replace(/-/g, "+").replace(/_/g, "/");
        while (b64.length % 4 !== 0) b64 += "=";

        // Convert base64 to Blob
        const byteCharacters = atob(b64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
           byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mime });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = `decoded_file.${extension}`;
        link.href = url;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 100);
     } catch (e) {
        setError("Cannot download: Invalid Base64 data.");
     }
  };

  const clearAll = () => {
     setInput("");
     setOutput("");
     setError("");
     if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <ToolLayout
      title="Advanced Base64 Encoder / Decoder"
      description="Encode text and files to Base64 or decode Base64 back to raw data. Supports UTF-8, URL-Safe Base64, Data URIs, and binary file extraction."
      slug="base64-converter"
      howToUse={[
        "Use the large toggle buttons at the top to switch between Encoding and Decoding modes.",
        "Type or paste your data into the Input box. The output generates instantly.",
        "Use the 'Upload File' button to convert images, PDFs, or other files directly into a Base64 string.",
        "Toggle 'URL-Safe Base64' if you are passing the encoded string through a URL parameter (replaces + and /).",
        "When decoding a Base64 string that represents an image or file, click 'Download File' to save the binary output to your computer.",
      ]}
      features={[
        "Live instant processing: Encodes and decodes automatically as you type",
        "URL-Safe Support: Converts to RFC 4648 standard for safe transmission in web URLs",
        "File to Base64: Upload any file (images, documents) and convert it to a Data URI",
        "Base64 to File: Paste a Base64 string and download the original binary file (.png, .pdf, .zip, etc.)",
        "Full UTF-8 support ensures emojis and international characters encode flawlessly",
        "100% Client-Side Privacy: Your data, tokens, and files are never sent to a server",
      ]}
      faqs={[
        {
          question: "What is URL-Safe Base64?",
          answer: "Standard Base64 uses the '+' and '/' characters, which have special meanings in web URLs and can cause routing errors. URL-Safe Base64 (RFC 4648) replaces '+' with '-' and '/' with '_', and removes the trailing '=' padding so the string can be safely used in API queries and URLs.",
        },
        {
          question: "How do I convert an image to Base64?",
          answer: "Set the mode to 'Encode', ensure 'Include Data URI Prefix' is checked, and click 'Upload File'. Select your image, and the tool will instantly generate the HTML-ready `data:image/png;base64,...` string which you can paste directly into your CSS or `<img>` src attribute.",
        },
        {
          question: "Is Base64 a type of encryption?",
          answer: "No, Base64 is strictly an encoding format. It provides absolutely zero security or encryption. Anyone with access to the Base64 string can easily decode it back to the original data. Never use it to hide passwords.",
        },
        {
          question: "Can I decode a Base64 string back into a file?",
          answer: "Yes! Switch to 'Decode' mode and paste your Base64 string into the input. Instead of trying to read the binary gibberish in the output box, click the 'Download Binary File' button to save it to your computer.",
        },
        {
          question: "Is it safe to encode API keys or tokens here?",
          answer: "Yes. Unlike many online tools that send your data to a backend server, this tool uses your browser's native JavaScript APIs (btoa/atob). Your data is processed entirely on your own device and never touches the internet.",
        },
      ]}
    >
      
      {/* Top Toggle & Controls */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
         <div className="flex bg-muted p-1 rounded-xl w-full md:w-auto">
           <button
             onClick={() => handleModeChange("encode")}
             className={`flex-1 md:flex-none rounded-lg px-6 py-2.5 text-sm font-bold tracking-wide transition-all ${
               mode === "encode"
                 ? "bg-primary text-primary-foreground shadow-sm"
                 : "text-muted-foreground hover:text-foreground hover:bg-muted-hover"
             }`}
           >
             ENCODE
           </button>
           <button
             onClick={() => handleModeChange("decode")}
             className={`flex-1 md:flex-none rounded-lg px-6 py-2.5 text-sm font-bold tracking-wide transition-all ${
               mode === "decode"
                 ? "bg-primary text-primary-foreground shadow-sm"
                 : "text-muted-foreground hover:text-foreground hover:bg-muted-hover"
             }`}
           >
             DECODE
           </button>
         </div>

         <div className="flex flex-wrap items-center justify-center gap-4 w-full md:w-auto">
            <label className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 transition-colors ${urlSafe ? "border-primary bg-primary/5" : "border-border bg-surface"}`}>
               <span className="text-xs font-semibold text-foreground uppercase mr-2">URL-Safe</span>
               <input type="checkbox" checked={urlSafe} onChange={(e) => handleUrlSafeToggle(e.target.checked)} className="accent-primary w-4 h-4" />
            </label>
            
            {mode === "encode" && (
               <label className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 transition-colors ${includeDataUri && !urlSafe ? "border-primary bg-primary/5" : "border-border bg-surface"}`}>
                  <span className="text-xs font-semibold text-foreground uppercase mr-2" title="Prefixes output with data:mime/type;base64,">Data URI</span>
                  <input type="checkbox" checked={includeDataUri} disabled={urlSafe} onChange={(e) => {
                     setIncludeDataUri(e.target.checked);
                     if (input && input.startsWith("[Binary")) {
                        // force re-upload instruction or re-process
                        setOutput("Please re-upload the file to apply Data URI changes.");
                     }
                  }} className="accent-primary w-4 h-4 disabled:opacity-50" />
               </label>
            )}

            <button onClick={clearAll} className="text-xs font-semibold text-muted-foreground hover:text-danger transition-colors">
               CLEAR ALL
            </button>
         </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* Input Pane */}
        <div className="flex flex-col h-full rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="p-3 border-b border-border bg-surface flex items-center justify-between">
            <div className="text-sm font-bold text-foreground uppercase tracking-wider">
              {mode === "encode" ? "Raw Input" : "Base64 Input"}
            </div>
            <label className="cursor-pointer rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/20 transition-colors">
              Upload File
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
          <div className="relative flex-1 min-h-[300px]">
             <textarea
               value={input}
               onChange={(e) => processInput(e.target.value, mode, urlSafe)}
               placeholder={mode === "encode" ? "Type raw text here, or upload a file..." : "Paste Base64 string here..."}
               className="absolute inset-0 w-full resize-none bg-input p-5 font-mono text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
               spellCheck={false}
             />
          </div>
          {error && (
            <div className="border-t border-danger/20 bg-danger/10 p-3 text-sm text-danger flex items-start gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
               {error}
            </div>
          )}
        </div>

        {/* Output Pane */}
        <div className="flex flex-col h-full rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="p-3 border-b border-border bg-surface flex items-center justify-between">
            <div className="text-sm font-bold text-foreground uppercase tracking-wider">
              {mode === "encode" ? "Base64 Output" : "Raw Output"}
            </div>
            <div className="flex gap-2">
               {mode === "decode" && output && (
                  <button
                     onClick={handleDownloadDecoded}
                     className="flex items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted-hover transition-colors"
                     title="Download as binary file"
                   >
                     Download File
                   </button>
               )}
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
             {mode === "decode" && input && !error && !output.match(/^[\x00-\x7F]*$/) ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-input p-6 text-center">
                   <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
                   </div>
                   <h4 className="text-foreground font-bold mb-2">Binary Data Detected</h4>
                   <p className="text-sm text-muted-foreground mb-6 max-w-sm">The decoded output contains non-text binary characters. Reading it as text may display gibberish.</p>
                   <button onClick={handleDownloadDecoded} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-bold rounded-lg hover:bg-primary-hover transition-all shadow-sm">
                      Download Binary File
                   </button>
                </div>
             ) : (
                <textarea
                  readOnly
                  value={output}
                  placeholder={mode === "encode" ? "Base64 string will appear here..." : "Decoded text will appear here..."}
                  className="absolute inset-0 w-full resize-none bg-input p-5 font-mono text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
                  spellCheck={false}
                />
             )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
