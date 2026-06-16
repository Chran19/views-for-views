"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

type Mode = "text" | "words" | "lines" | "letters" | "upsideDown";

// Unicode mapping for upside-down text
const flipTable: Record<string, string> = {
  a: '\u0250', b: 'q', c: '\u0254', d: 'p', e: '\u01DD', f: '\u025F', g: '\u0183', h: '\u0265', i: '\u0131', j: '\u027E',
  k: '\u029E', l: 'l', m: '\u026F', n: 'u', o: 'o', p: 'd', q: 'b', r: '\u0279', s: 's', t: '\u0287',
  u: 'n', v: '\u028C', w: '\u028D', x: 'x', y: '\u028E', z: 'z',
  A: '\u2200', B: '\u0412', C: '\u0186', D: '\u15E1', E: '\u018E', F: '\u2132', G: '\u05E4', H: 'H', I: 'I', J: '\u017F',
  K: '\u22CA', L: '\u2142', M: 'W', N: 'N', O: 'O', P: '\u0500', Q: '\u038C', R: '\u1D1A', S: 'S', T: '\u22A5',
  U: '\u2229', V: '\u039B', W: 'M', X: 'X', Y: '\u2144', Z: 'Z',
  '1': '\u21C2', '2': '\u1105', '3': '\u0190', '4': '\u3123', '5': '\u03DB', '6': '9', '7': '\u3125', '8': '8', '9': '6', '0': '0',
  '.': '\u02D9', ',': '\u0027', "'": ',', '"': '\u201E', '`': ',', '<': '>', '>': '<', '^': 'v', 'v': '^',
  '&': '\u214B', '_': '\u203E', '?': '\u00BF', '!': '\u00A1', '[': ']', ']': '[', '(': ')', ')': '(', '{': '}', '}': '{'
};

export default function ReverseTextPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  
  const [mode, setMode] = useState<Mode>("text");
  const [autoProcess, setAutoProcess] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const flipText = (text: string) => {
    let result = '';
    for (let i = text.length - 1; i >= 0; i--) {
      const char = text.charAt(i);
      result += flipTable[char] || char; // Use mapped char or keep original if not mapped
    }
    return result;
  };

  const handleProcess = (overrideInput?: string) => {
    const targetInput = overrideInput !== undefined ? overrideInput : input;
    
    if (!targetInput) {
      setOutput("");
      return;
    }

    let result = "";

    if (mode === "text") {
      // Reverse entire string safely with Emojis
      result = Array.from(targetInput).reverse().join("");
    } else if (mode === "words") {
      // Reverse words in their sentences, keeping whitespace intact
      const lines = targetInput.split(/\r?\n/);
      const reversedLines = lines.map(line => {
        return line.split(" ").reverse().join(" ");
      });
      result = reversedLines.join("\n");
    } else if (mode === "lines") {
      // Flip the order of lines bottom to top
      result = targetInput.split(/\r?\n/).reverse().join("\n");
    } else if (mode === "letters") {
      // Reverse letters inside each word, but keep word order
      const lines = targetInput.split(/\r?\n/);
      const reversedLines = lines.map(line => {
        return line.split(" ").map(word => Array.from(word).reverse().join("")).join(" ");
      });
      result = reversedLines.join("\n");
    } else if (mode === "upsideDown") {
      // Unicode flip table
      result = flipText(targetInput);
    }

    setOutput(result);
  };

  useEffect(() => {
     if (autoProcess) {
        handleProcess();
     }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, mode, autoProcess]);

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
    a.download = fileName ? `reversed-${fileName}` : "reversed-text.txt";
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
      title="Advanced Reverse Text Generator"
      description="Reverse letters backwards, flip word order, invert lists, or turn text completely upside down. Supports complex Unicode emojis and large files."
      slug="reverse-text"
      howToUse={[
        "Step 1: Paste your text into the Original box, or upload a .txt file.",
        "Step 2: Choose your mode (e.g., 'Reverse Characters', 'Flip Upside Down').",
        "Step 3: Click 'Reverse Text' (or enable 'Auto-Process Live' to see changes as you type).",
        "Step 4: Your perfectly flipped text will appear in the output box.",
        "Step 5: Click 'Copy' to use your new text on Instagram, Discord, or in your code.",
      ]}
      features={[
        "Reverse Characters: Flips 'Hello' to 'olleH' safely (Emoji-safe array mapping).",
        "Reverse Words: Swaps 'Hello World' to 'World Hello' without altering the letters.",
        "Reverse Lines: Turns a list upside down so the bottom item becomes the first.",
        "Reverse Letters in Words: Swaps letters inside each word independently.",
        "Upside Down Text: Uses complex Unicode mapping to physically flip your letters (🙃).",
        "Live Preview: Toggle Auto-Process to watch your text flip in real-time.",
        "File Support: Upload huge .txt files and download the reversed result securely."
      ]}
      faqs={[
        {
          question: "Will reversing text break my emojis?",
          answer: "In poorly coded tools, yes. Emojis are complex 'surrogate pairs' made of multiple hidden characters. Our tool uses advanced array mapping to safely reverse text while keeping emojis (🔥) perfectly intact."
        },
        {
          question: "How does Upside Down text work?",
          answer: "It uses special Unicode characters that happen to look exactly like upside-down English letters. For example, the upside-down 'a' is actually a phonetic symbol (ɐ). This means you can copy and paste it anywhere, like Instagram bios or Discord."
        },
        {
          question: "What is 'Reverse Letters in Words'?",
          answer: "If you input 'Hello World', it will output 'olleH dlroW'. The words stay in the same position, but the letters inside them are flipped backwards."
        },
        {
          question: "Is this tool secure?",
          answer: "Yes, 100%. All processing—even for massive uploaded files—happens locally in your browser's memory. We do not store or transmit your data to any servers."
        }
      ]}
    >
      <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto">
        
        {/* Settings Panel */}
        <div className="rounded-2xl border border-border bg-card shadow-sm p-5 md:p-6">
           <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border">
              <span className="text-xl">🔄</span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Reverse Configuration</h3>
           </div>
           
           <div className="grid md:grid-cols-3 gap-6 items-center">
             
             {/* Mode Select */}
             <div className="md:col-span-2 space-y-3">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Select Mode</label>
                <div className="flex flex-wrap gap-2">
                   <button onClick={() => setMode("text")} className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "text" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                      Reverse Characters <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">edcba</span>
                   </button>
                   <button onClick={() => setMode("words")} className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "words" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                      Reverse Words <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">words these</span>
                   </button>
                   <button onClick={() => setMode("letters")} className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "letters" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                      Letters in Words <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">esrever ni</span>
                   </button>
                   <button onClick={() => setMode("lines")} className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "lines" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                      Reverse Lines <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">Bottom to Top</span>
                   </button>
                   <button onClick={() => setMode("upsideDown")} className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "upsideDown" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                      Upside Down <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">uʍop ǝpısdn</span>
                   </button>
                </div>
             </div>

             {/* Toggles */}
             <div className="border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6 space-y-4">
               <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Settings</label>
               <label className="flex cursor-pointer items-center gap-3 group">
                 <input type="checkbox" checked={autoProcess} onChange={(e) => setAutoProcess(e.target.checked)} className="h-5 w-5 accent-success cursor-pointer transition-transform group-active:scale-90" />
                 <span className="text-sm font-bold text-success group-hover:text-success/80 transition-colors">Auto-Process Live</span>
               </label>
             </div>
           </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-3">
            {!autoProcess && (
              <button onClick={() => handleProcess()} className="rounded-xl bg-primary px-6 py-3 text-sm font-bold tracking-wider uppercase text-primary-foreground shadow-sm hover:bg-primary-hover active:scale-95 transition-all">
                Reverse Content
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
              placeholder="Paste or type your text here..."
              className="min-h-[400px] w-full resize-y rounded-2xl border border-input-border bg-input p-5 font-mono text-sm leading-relaxed text-foreground shadow-inner focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 whitespace-pre custom-scrollbar"
            />
          </div>

          {/* Output Panel */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
               <label className="text-sm font-bold text-foreground">Reversed Data</label>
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
              placeholder="Your flipped content will appear here..."
              className="min-h-[400px] w-full resize-y rounded-2xl border border-border bg-surface p-5 font-mono text-sm leading-relaxed text-foreground shadow-sm focus:outline-none whitespace-pre custom-scrollbar"
              dir={mode === "upsideDown" ? "rtl" : "ltr"}
            />
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
