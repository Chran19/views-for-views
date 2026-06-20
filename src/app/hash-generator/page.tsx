"use client";

import { useState, useMemo, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";
import CryptoJS from "crypto-js";

type OutputEncoding = "Hex" | "Base64";
type InputMode = "text" | "file";

const ALGORITHMS = ["MD5", "SHA1", "SHA256", "SHA512", "SHA3", "RIPEMD160"] as const;
type Algorithm = typeof ALGORITHMS[number];

export default function HashGeneratorPage() {
  const [inputMode, setInputMode] = useState<InputMode>("text");
  const [inputText, setInputText] = useState("");
  const [fileData, setFileData] = useState<CryptoJS.lib.WordArray | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const [hmacKey, setHmacKey] = useState("");
  const [useHmac, setUseHmac] = useState(false);
  const [encoding, setEncoding] = useState<OutputEncoding>("Hex");
  
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hashes = useMemo(() => {
    let source: string | CryptoJS.lib.WordArray;
    
    if (inputMode === "text") {
      if (!inputText) return null;
      source = inputText;
    } else {
      if (!fileData) return null;
      source = fileData;
    }

    const result: Record<string, string> = {};

    try {
       ALGORITHMS.forEach(algo => {
         let hashObj;
         
         // Select the correct algorithm
         if (useHmac && hmacKey) {
            switch(algo) {
               case "MD5": hashObj = CryptoJS.HmacMD5(source, hmacKey); break;
               case "SHA1": hashObj = CryptoJS.HmacSHA1(source, hmacKey); break;
               case "SHA256": hashObj = CryptoJS.HmacSHA256(source, hmacKey); break;
               case "SHA512": hashObj = CryptoJS.HmacSHA512(source, hmacKey); break;
               case "SHA3": hashObj = CryptoJS.HmacSHA3(source, hmacKey); break;
               case "RIPEMD160": hashObj = CryptoJS.HmacRIPEMD160(source, hmacKey); break;
            }
         } else {
            switch(algo) {
               case "MD5": hashObj = CryptoJS.MD5(source); break;
               case "SHA1": hashObj = CryptoJS.SHA1(source); break;
               case "SHA256": hashObj = CryptoJS.SHA256(source); break;
               case "SHA512": hashObj = CryptoJS.SHA512(source); break;
               case "SHA3": hashObj = CryptoJS.SHA3(source); break;
               case "RIPEMD160": hashObj = CryptoJS.RIPEMD160(source); break;
            }
         }

         // Encode the result
         if (hashObj) {
            if (encoding === "Hex") {
               result[algo] = hashObj.toString(CryptoJS.enc.Hex);
            } else if (encoding === "Base64") {
               result[algo] = hashObj.toString(CryptoJS.enc.Base64);
            }
         }
       });
    } catch (e) {
       console.error("Hashing error", e);
    }

    return result;
  }, [inputMode, inputText, fileData, useHmac, hmacKey, encoding]);

  const handleCopy = async (hashValue: string, algoName: string) => {
    if (!hashValue) return;
    await navigator.clipboard.writeText(hashValue);
    setCopiedHash(algoName);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const arrayBuffer = event.target?.result as ArrayBuffer;
      // Convert ArrayBuffer to CryptoJS WordArray
      const words: number[] = [];
      const uint8 = new Uint8Array(arrayBuffer);
      for (let i = 0; i < uint8.length; i++) {
        words[i >>> 2] |= uint8[i] << (24 - (i % 4) * 8);
      }
      const wordArray = CryptoJS.lib.WordArray.create(words, uint8.length);
      setFileData(wordArray);
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const clearAll = () => {
    setInputText("");
    setFileData(null);
    setFileName(null);
    setHmacKey("");
  };

  return (
    <ToolLayout
      title="Advanced Hash Generator"
      description="Instantly generate cryptographic hashes from text or files. Supports HMAC keys, Base64/Hex encoding, and 6 secure algorithms (SHA-256, SHA-3, MD5, etc)."
      slug="hash-generator"
      howToUse={[
        "Step 1: Choose whether to hash 'Text' or an entire 'File'.",
        "Step 2: Type your text or select a file from your device.",
        "Step 3: (Optional) Enable HMAC and provide a Secret Key to generate authenticated hashes.",
        "Step 4: The engine instantly calculates 6 cryptographic hashes in real-time.",
        "Step 5: Select your preferred output format (Hexadecimal or Base64).",
        "Step 6: Click the 'Copy' button next to the specific algorithm you need."
      ]}
      features={[
        "HMAC Authentication: Securely sign your hashes with a custom Secret Key.",
        "File Hashing: Verify software integrity by hashing files directly in your browser.",
        "Multiple Encodings: Output your hash as standard Hex or URL-ready Base64.",
        "6 Cryptographic Algorithms: MD5, SHA-1, SHA-256, SHA-512, SHA-3, and RIPEMD-160.",
        "Instant Processing: Automatically calculates all 6 hashes simultaneously as you type.",
        "100% Client-Side Privacy: Your passwords, files, and secret keys never leave your device."
      ]}
      faqs={[
        {
          question: "What is an HMAC Hash?",
          answer: "HMAC (Hash-based Message Authentication Code) is a specific type of hashing that involves a cryptographic hash function and a secret key. It is widely used in web APIs and webhooks (like Stripe or GitHub) to verify that the data has not been tampered with and comes from a trusted source."
        },
        {
          question: "Can I use this to verify downloaded software?",
          answer: "Yes! Switch to 'File' mode and upload the `.exe`, `.iso`, or `.zip` file. Compare the generated SHA-256 hash with the checksum provided by the software developer. If they match exactly, the file is safe and unmodified."
        },
        {
          question: "Is it safe to type my real password or API secret key here?",
          answer: "Absolutely. Developer privacy is our priority. This tool uses the local JavaScript `crypto-js` library to compute the hashes inside your browser's memory. No data, files, or keys are ever sent over the internet or saved to our servers."
        },
        {
          question: "Why should I use Base64 over Hex?",
          answer: "Hexadecimal (Hex) is the standard format containing numbers 0-9 and letters A-F. Base64 is a more compact encoding that includes uppercase, lowercase, numbers, and symbols. Base64 is often used in HTTP headers (like Basic Auth) or when you need the shortest possible string length."
        }
      ]}
    >
      <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
        
        {/* Settings Panel */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-4 md:p-6">
           <div className="grid md:grid-cols-3 gap-6 items-center">
             
             {/* Input Mode */}
             <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Input Source</label>
                <div className="flex rounded-lg border border-border bg-input p-1">
                  <button onClick={() => setInputMode("text")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${inputMode === "text" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Plain Text</button>
                  <button onClick={() => setInputMode("file")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${inputMode === "file" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>File Checksum</button>
                </div>
             </div>

             {/* Encoding */}
             <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Output Encoding</label>
                <div className="flex rounded-lg border border-border bg-input p-1">
                  <button onClick={() => setEncoding("Hex")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${encoding === "Hex" ? "bg-surface border border-border text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Hexadecimal</button>
                  <button onClick={() => setEncoding("Base64")} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${encoding === "Base64" ? "bg-surface border border-border text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Base64</button>
                </div>
             </div>

             {/* HMAC Toggle */}
             <div className="flex items-center md:justify-end">
               <label className="flex cursor-pointer items-center gap-3 group bg-surface px-4 py-2 rounded-xl border border-border">
                 <input type="checkbox" checked={useHmac} onChange={(e) => setUseHmac(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Enable HMAC Key</span>
               </label>
             </div>

           </div>

           {/* HMAC Input Dropdown */}
           {useHmac && (
             <div className="mt-4 pt-4 border-t border-border animate-in slide-in-from-top-2">
                <label className="text-xs font-bold text-primary uppercase tracking-wider mb-2 block flex items-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
                   HMAC Secret Key
                </label>
                <input
                  type="text"
                  value={hmacKey}
                  onChange={(e) => setHmacKey(e.target.value)}
                  placeholder="Enter your secret signing key..."
                  className="w-full rounded-xl border border-primary/30 bg-primary/5 p-3 font-mono text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
             </div>
           )}
        </div>

        {/* Input Area */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-foreground">
               {inputMode === "text" ? "Input String" : "File to Hash"}
            </label>
            <button onClick={clearAll} className="text-xs font-bold text-muted-foreground hover:text-danger transition-colors">
              Clear All
            </button>
          </div>
          
          {inputMode === "text" ? (
             <textarea
               value={inputText}
               onChange={(e) => setInputText(e.target.value)}
               placeholder="Type or paste your data here..."
               className="min-h-[160px] w-full resize-y rounded-2xl border border-input-border bg-input p-5 font-mono text-sm leading-relaxed text-foreground shadow-inner focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
             />
          ) : (
             <div className="min-h-[160px] w-full rounded-2xl border-2 border-dashed border-border bg-surface p-6 flex flex-col items-center justify-center gap-4 transition-colors hover:bg-muted/50">
               <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
               <div className="bg-primary/10 p-4 rounded-full text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" x2="12" y1="18" y2="12"/><line x1="9" x2="15" y1="15" y2="15"/></svg>
               </div>
               <div className="text-center">
                  <button onClick={() => fileInputRef.current?.click()} className="text-sm font-bold text-primary hover:underline">Click to Browse</button>
                  <p className="text-xs text-muted-foreground mt-1">Select any file to generate its checksum locally.</p>
               </div>
               {fileName && (
                  <div className="mt-2 px-4 py-2 bg-card border border-border rounded-lg flex items-center gap-2 max-w-xs w-full overflow-hidden">
                     <span className="text-success text-lg">✓</span>
                     <span className="text-sm font-mono truncate text-foreground">{fileName}</span>
                  </div>
               )}
             </div>
          )}
        </div>

        {/* Output Hashes */}
        <div className="flex flex-col gap-4 mt-2">
          <label className="text-sm font-bold text-foreground">Generated Hashes</label>
          
          <div className="grid gap-3">
            {ALGORITHMS.map((algo) => {
              const hashValue = hashes ? hashes[algo] : "";
              // Highlight commonly used secure algorithms
              const isSecure = algo === "SHA256" || algo === "SHA512" || algo === "SHA3";
              
              return (
                <div key={algo} className={`flex flex-col sm:flex-row items-center gap-3 rounded-xl border ${isSecure && hashValue ? 'border-primary/30 bg-primary/5' : 'border-border bg-surface'} p-3 transition-colors`}>
                  <div className="flex w-full sm:w-28 shrink-0 items-center pl-2">
                    <span className="font-bold text-foreground">{algo}</span>
                  </div>
                  <div className="flex-1 w-full relative">
                    <input
                      readOnly
                      value={hashValue}
                      placeholder={`...`}
                      className="w-full rounded-lg border border-input-border bg-input px-4 py-2.5 font-mono text-sm text-foreground focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={() => handleCopy(hashValue, algo)}
                    disabled={!hashValue}
                    className="w-full sm:w-auto shrink-0 rounded-lg bg-card border border-border px-5 py-2.5 text-sm font-bold text-foreground hover:bg-muted active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all"
                  >
                    {copiedHash === algo ? "Copied!" : "Copy"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
