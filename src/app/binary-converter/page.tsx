"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function BinaryConverterPage() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [mode, setMode] = useState<"text-to-bin" | "bin-to-text" | "auto">("auto");
  const [formatWithSpaces, setFormatWithSpaces] = useState(true);

  // Auto detect input type
  const isBinaryInput = (str: string) => {
    if (!str.trim()) return false;
    // Check if string only contains 0, 1, and spaces/newlines
    return /^[01\s\n]+$/.test(str.trim());
  };

  const textToBinary = (text: string, useSpaces: boolean) => {
    return text.split('').map(char => {
      return char.charCodeAt(0).toString(2).padStart(8, '0');
    }).join(useSpaces ? ' ' : '');
  };

  const binaryToText = (binary: string) => {
    // Remove all whitespace
    let cleanBin = binary.replace(/\s+/g, '');
    
    // If it's not a multiple of 8, it might be malformed or truncated, but we'll try to decode 8-bit blocks
    let text = "";
    for (let i = 0; i < cleanBin.length; i += 8) {
      const block = cleanBin.substring(i, i + 8);
      if (block.length === 8) {
        text += String.fromCharCode(parseInt(block, 2));
      } else {
        // Handle trailing incomplete block gracefully (often happens while typing)
        // Just ignore it until it's 8 bits
      }
    }
    return text;
  };

  // Run conversion whenever input changes
  useEffect(() => {
    if (!inputText) {
      setOutputText("");
      return;
    }

    let currentMode = mode;
    if (mode === "auto") {
      currentMode = isBinaryInput(inputText) ? "bin-to-text" : "text-to-bin";
    }

    if (currentMode === "text-to-bin") {
      setOutputText(textToBinary(inputText, formatWithSpaces));
    } else {
      setOutputText(binaryToText(inputText));
    }
  }, [inputText, mode, formatWithSpaces]);

  const handleCopy = () => {
    navigator.clipboard.writeText(outputText);
    // Optional toast notification could go here
  };

  const currentActiveMode = mode === "auto" ? (isBinaryInput(inputText) ? "bin-to-text" : "text-to-bin") : mode;

  return (
    <ToolLayout
      title="Binary Translator"
      description="Translate plain text into binary code (0s and 1s) or decode binary back into readable text instantly."
      slug="binary-converter"
      howToUse={[
        "Step 1: Type or paste your text or binary code into the left input box.",
        "Step 2: Our smart engine will automatically detect if it is Text or Binary.",
        "Step 3: The live translation will appear instantly in the right box.",
        "Step 4: Toggle 'Add spaces' to format the binary output into clean 8-bit blocks.",
        "Step 5: Click the 'Copy' button to copy your translation to the clipboard."
      ]}
      features={[
        "Auto-Detection: Instantly recognizes whether you are typing English or Binary.",
        "Real-Time Translation: Converts characters on every single keystroke with zero delay.",
        "8-Bit Formatting: Neatly organizes binary code into standard 8-bit blocks for easy reading.",
        "Bidirectional: Translates Text to Binary and Binary to Text in the same window.",
        "100% Client-Side Private: Your data never leaves your browser. Safe for sensitive strings."
      ]}
      faqs={[
        {
          question: "How does text to binary work?",
          answer: "Computers only understand 1s and 0s. Every letter, number, and symbol is assigned a standard number (called an ASCII code). For example, the letter 'A' is 65. The converter changes the number 65 into its mathematical binary equivalent: 01000001."
        },
        {
          question: "Why do you add spaces between the numbers?",
          answer: "Standard binary is usually written in blocks of 8 numbers (called a Byte). Adding spaces between each Byte makes it significantly easier for humans to read and count."
        },
        {
          question: "Can I convert emojis to binary?",
          answer: "Standard ASCII binary is strictly for English text and basic symbols. Emojis require complex UTF-8 multibyte encoding, which standard 8-bit binary converters usually don't support perfectly."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full">
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-center bg-card p-4 rounded-3xl border border-border shadow-sm gap-4">
           
           <div className="flex gap-2 w-full sm:w-auto overflow-x-auto scrollbar-hide">
              <button 
                 onClick={() => setMode("auto")}
                 className={`px-6 py-2 rounded-xl text-sm font-black uppercase tracking-widest transition-all whitespace-nowrap ${mode === "auto" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted"}`}
              >
                 Magic Auto
              </button>
              <button 
                 onClick={() => setMode("text-to-bin")}
                 className={`px-6 py-2 rounded-xl text-sm font-black uppercase tracking-widest transition-all whitespace-nowrap ${mode === "text-to-bin" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted"}`}
              >
                 Text to Binary
              </button>
              <button 
                 onClick={() => setMode("bin-to-text")}
                 className={`px-6 py-2 rounded-xl text-sm font-black uppercase tracking-widest transition-all whitespace-nowrap ${mode === "bin-to-text" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted"}`}
              >
                 Binary to Text
              </button>
           </div>

           <label className="flex items-center gap-3 cursor-pointer text-sm font-bold text-muted-foreground hover:text-foreground transition-colors pr-2">
              <input 
                 type="checkbox" 
                 checked={formatWithSpaces}
                 onChange={(e) => setFormatWithSpaces(e.target.checked)}
                 disabled={currentActiveMode === "bin-to-text"}
                 className="w-5 h-5 accent-primary cursor-pointer disabled:opacity-50"
              />
              Format with spaces (8-bit)
           </label>
        </div>

        {/* Translation Grid */}
        <div className="grid lg:grid-cols-2 gap-6 w-full">
           
           {/* Input Panel */}
           <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center px-2">
                 <h3 className="font-black uppercase tracking-widest text-sm flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                    Input ({currentActiveMode === "text-to-bin" ? "Text" : "Binary"})
                 </h3>
                 <button onClick={() => setInputText("")} className="text-xs font-bold text-muted-foreground hover:text-danger transition-colors">Clear</button>
              </div>
              <textarea 
                 value={inputText}
                 onChange={(e) => setInputText(e.target.value)}
                 placeholder={currentActiveMode === "text-to-bin" ? "Type your plain text here..." : "Type 01010011 01001111 01010011..."}
                 className={`w-full h-80 bg-surface border-2 border-border focus:border-primary rounded-3xl p-6 resize-none focus:outline-none transition-colors shadow-inner
                    ${currentActiveMode === 'bin-to-text' ? 'font-mono tracking-widest' : 'font-sans text-lg'}
                 `}
              />
           </div>

           {/* Output Panel */}
           <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center px-2">
                 <h3 className="font-black uppercase tracking-widest text-sm flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-success"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                    Output ({currentActiveMode === "text-to-bin" ? "Binary" : "Text"})
                 </h3>
              </div>
              <div className="relative w-full h-80 group">
                 <textarea 
                    value={outputText}
                    readOnly
                    placeholder="Translation will appear here..."
                    className={`w-full h-full bg-[#0a192f] text-[#64ffda] border-2 border-[#112240] rounded-3xl p-6 resize-none focus:outline-none shadow-inner
                       ${currentActiveMode === 'text-to-bin' ? 'font-mono tracking-widest text-sm leading-relaxed' : 'font-sans text-lg text-white'}
                    `}
                 />
                 
                 {/* Copy Button Overlay */}
                 {outputText && (
                    <button 
                       onClick={handleCopy}
                       className="absolute bottom-6 right-6 px-6 py-3 bg-[#64ffda] text-[#0a192f] font-black uppercase tracking-widest text-xs rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-2"
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                       Copy Data
                    </button>
                 )}
              </div>
           </div>

        </div>

      </div>
    </ToolLayout>
  );
}
