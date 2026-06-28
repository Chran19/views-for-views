"use client";

import { useState, useRef, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

type Mode = "text" | "words" | "lines" | "letters" | "upsideDown" | "spongebob" | "bubble" | "zalgo" | "mirrorRtl";

// Unicode mapping for upside-down text
const flipTable: Record<string, string> = {
  a: '\u0250', b: 'q', c: '\u0254', d: 'p', e: '\u01DD', f: '\u025F', g: '\u0183', h: '\u0265', i: '\u0131', j: '\u027E',
  k: '\u029E', l: 'l', m: '\u026F', n: 'u', o: 'o', p: 'd', q: 'b', r: '\u0279', s: 's', t: '\u0287',
  u: 'n', v: '\u028C', w: '\u028D', x: 'x', y: '\u028E', z: 'z',
  A: '\u2200', B: '\u0412', C: '\u0186', D: '\u15E1', E: '\u018E', F: '\u2132', G: '\u05E4', H: 'H', I: 'I', J: '\u017F',
  K: '\u22CA', L: '\u2142', M: 'W', N: 'N', O: 'O', P: '\u0500', Q: '\u038C', R: '\u1D1A', S: 'S', T: '\u22A5',
  U: '\u2229', V: '\u039B', W: 'M', X: 'X', Y: '\u2144', Z: 'Z',
  '1': '\u21C2', '2': '\u1105', '3': '\u0190', '4': '\u3123', '5': '\u03DB', '6': '9', '7': '\u3125', '8': '8', '9': '6', '0': '0',
  '.': '\u02D9', ',': '\u0027', "'": ',', '"': '\u201E', '`': ',', '<': '>', '>': '<', '^': 'v',
  '&': '\u214B', '_': '\u203E', '?': '\u00BF', '!': '\u00A1', '[': ']', ']': '[', '(': ')', ')': '(', '{': '}', '}': '{'
};

const bubbleMap: Record<string, string> = {
  'A': 'Ⓐ', 'B': 'Ⓑ', 'C': 'Ⓒ', 'D': 'Ⓓ', 'E': 'Ⓔ', 'F': 'Ⓕ', 'G': 'Ⓖ', 'H': 'Ⓗ', 'I': 'Ⓘ', 'J': 'Ⓙ', 'K': 'Ⓚ', 'L': 'Ⓛ', 'M': 'Ⓜ', 'N': 'Ⓝ', 'O': 'Ⓞ', 'P': 'Ⓟ', 'Q': 'Ⓠ', 'R': 'Ⓡ', 'S': 'Ⓢ', 'T': 'Ⓣ', 'U': 'Ⓤ', 'V': 'Ⓥ', 'W': 'Ⓦ', 'X': 'Ⓧ', 'Y': 'Ⓨ', 'Z': 'Ⓩ',
  'a': 'ⓐ', 'b': 'ⓑ', 'c': 'ⓒ', 'd': 'ⓓ', 'e': 'ⓔ', 'f': 'ⓕ', 'g': 'ⓖ', 'h': 'ⓗ', 'i': 'ⓘ', 'j': 'ⓙ', 'k': 'ⓚ', 'l': 'ⓛ', 'm': 'ⓜ', 'n': 'ⓝ', 'o': 'ⓞ', 'p': 'ⓟ', 'q': 'ⓠ', 'r': 'ⓡ', 's': 'ⓢ', 't': 'ⓣ', 'u': 'ⓤ', 'v': 'ⓥ', 'w': 'ⓦ', 'x': 'ⓧ', 'y': 'ⓨ', 'z': 'ⓩ',
  '0': '⓪', '1': '①', '2': '②', '3': '③', '4': '④', '5': '⑤', '6': '⑥', '7': '⑦', '8': '⑧', '9': '⑨'
};

const zalgoUp = ['\u030d', '\u030e', '\u0304', '\u0305', '\u033f', '\u0311', '\u0324', '\u0310', '\u0312', '\u0313', '\u0314', '\u0315', '\u031a', '\u031b', '\u0340', '\u0341', '\u0347', '\u0348', '\u0349', '\u034a', '\u034b', '\u034c', '\u034d', '\u034e', '\u0353', '\u0354', '\u0355', '\u0356', '\u0357', '\u035b', '\u035c', '\u035d', '\u035e', '\u0360', '\u0362', '\u0374', '\u037e', '\u0384', '\u0385'];
const zalgoMid = ['\u0315', '\u031b', '\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d', '\u031e', '\u031f', '\u0320', '\u0321', '\u0322', '\u032a', '\u0330', '\u0334', '\u0335', '\u0336', '\u0337', '\u0338', '\u032f', '\u0332', '\u0333', '\u034b', '\u034c', '\u034d', '\u034e'];
const zalgoDown = ['\u0316', '\u0317', '\u0318', '\u0319', '\u031c', '\u031d', '\u031e', '\u031f', '\u0320', '\u0321', '\u0322', '\u0323', '\u0324', '\u0325', '\u0326', '\u0327', '\u0328', '\u0329', '\u032a', '\u032b', '\u032c', '\u032d', '\u032e', '\u032f', '\u0330', '\u0331', '\u0332', '\u0333', '\u0339', '\u033a', '\u033b', '\u033c', '\u0345', '\u0347', '\u0348', '\u0349', '\u034a', '\u034d', '\u034e', '\u0353', '\u0354', '\u0355', '\u0356', '\u0359', '\u035a', '\u0362'];

export default function ReverseTextPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  
  const [mode, setMode] = useState<Mode>("text");
  const [autoProcess, setAutoProcess] = useState(false);
  const [zalgoIntensity, setZalgoIntensity] = useState(2);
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
      result = Array.from(targetInput).reverse().join("");
    } else if (mode === "words") {
      const lines = targetInput.split(/\r?\n/);
      const reversedLines = lines.map(line => {
        return line.split(" ").reverse().join(" ");
      });
      result = reversedLines.join("\n");
    } else if (mode === "lines") {
      result = targetInput.split(/\r?\n/).reverse().join("\n");
    } else if (mode === "letters") {
      const lines = targetInput.split(/\r?\n/);
      const reversedLines = lines.map(line => {
        return line.split(" ").map(word => Array.from(word).reverse().join("")).join(" ");
      });
      result = reversedLines.join("\n");
    } else if (mode === "upsideDown") {
      result = flipText(targetInput);
    } else if (mode === "spongebob") {
      let upper = true;
      result = Array.from(targetInput).map(char => {
        if (/[a-zA-Z]/.test(char)) {
          const res = upper ? char.toUpperCase() : char.toLowerCase();
          upper = !upper;
          return res;
        }
        return char;
      }).join("");
    } else if (mode === "bubble") {
      result = Array.from(targetInput).map(char => bubbleMap[char] || char).join("");
    } else if (mode === "mirrorRtl") {
      result = "\u202E" + targetInput;
    } else if (mode === "zalgo") {
      let temp = "";
      for (let i = 0; i < targetInput.length; i++) {
        const char = targetInput[i];
        if (char === '\n' || char === '\r') {
          temp += char;
          continue;
        }
        temp += char;
        const count = Math.floor(Math.random() * zalgoIntensity) + 1;
        for (let j = 0; j < count; j++) {
          const randUp = zalgoUp[Math.floor(Math.random() * zalgoUp.length)];
          const randMid = zalgoMid[Math.floor(Math.random() * zalgoMid.length)];
          const randDown = zalgoDown[Math.floor(Math.random() * zalgoDown.length)];
          temp += randUp + randMid + randDown;
        }
      }
      result = temp;
    }

    setOutput(result);
  };

  useEffect(() => {
     if (autoProcess) {
        handleProcess();
     }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, mode, autoProcess, zalgoIntensity]);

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
                    <button onClick={() => setMode("text")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "text" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Reverse Characters <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">edcba</span>
                    </button>
                    <button onClick={() => setMode("words")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "words" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Reverse Words <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">words these</span>
                    </button>
                    <button onClick={() => setMode("letters")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "letters" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Letters in Words <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">esrever ni</span>
                    </button>
                    <button onClick={() => setMode("lines")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "lines" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Reverse Lines <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">Bottom to Top</span>
                    </button>
                    <button onClick={() => setMode("upsideDown")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "upsideDown" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Upside Down <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">uʍop ǝpısdn</span>
                    </button>
                    <button onClick={() => setMode("spongebob")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "spongebob" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       SpongeBob Case <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">SpOnGeBoB</span>
                    </button>
                    <button onClick={() => setMode("bubble")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "bubble" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Bubble Text <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">ⓑⓤⓑⓑⓛⓔ</span>
                    </button>
                    <button onClick={() => setMode("mirrorRtl")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "mirrorRtl" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Mirror (RTL) <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">rtl override</span>
                    </button>
                    <button onClick={() => setMode("zalgo")} className={`px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${mode === "zalgo" ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground hover:bg-muted"}`}>
                       Zalgo (Glitch) <span className="font-mono font-normal opacity-70 block text-[9px] mt-0.5">g̷l̷i̷t̷c̷h̷</span>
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
                
                {mode === "zalgo" && (
                  <div className="pt-2 border-t border-border/50">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Zalgo Intensity: {zalgoIntensity}</span>
                    <input type="range" min="1" max="5" value={zalgoIntensity} onChange={(e) => setZalgoIntensity(parseInt(e.target.value))} className="w-full accent-primary cursor-pointer" />
                  </div>
                )}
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
