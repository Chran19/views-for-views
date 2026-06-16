"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import ToolLayout from "@/components/ToolLayout";

// A small list of common words for passphrase generation (XKCD style)
const wordList = [
  "apple", "banana", "orange", "grape", "melon", "horse", "battery", "staple",
  "correct", "purple", "yellow", "mountain", "river", "ocean", "forest", "desert",
  "cloud", "storm", "winter", "summer", "spring", "autumn", "guitar", "piano",
  "coffee", "tea", "water", "fire", "earth", "wind", "space", "star", "planet",
  "galaxy", "comet", "rocket", "train", "plane", "car", "bicycle", "house",
  "castle", "tower", "bridge", "road", "book", "paper", "pen", "pencil", "clock",
  "watch", "time", "day", "night", "morning", "evening", "sun", "moon", "light",
  "dark", "shadow", "ghost", "spirit", "dragon", "knight", "sword", "shield",
  "magic", "wizard", "witch", "spell", "potion", "crystal", "gem", "stone",
  "rock", "metal", "iron", "gold", "silver", "copper", "wood", "glass", "plastic",
  "computer", "screen", "keyboard", "mouse", "phone", "tablet", "camera", "photo",
  "picture", "video", "music", "song", "dance", "art", "paint", "color", "shape",
  "circle", "square", "triangle", "line", "point", "number", "letter", "word",
  "sentence", "page", "chapter", "story", "poem", "song", "movie", "game", "play",
  "actor", "actress", "director", "writer", "reader", "singer", "dancer", "artist",
  "doctor", "nurse", "teacher", "student", "worker", "boss", "leader", "friend",
  "family", "parent", "child", "brother", "sister", "animal", "dog", "cat", "bird",
  "fish", "bug", "spider", "snake", "lizard", "frog", "toad", "tree", "flower",
  "grass", "leaf", "branch", "root", "seed", "fruit", "vegetable", "meat", "bread",
  "cheese", "milk", "egg", "soup", "salad", "cake", "pie", "cookie", "candy",
  "chocolate", "sugar", "salt", "pepper", "spice", "herb", "garlic", "onion"
];

export default function PasswordGeneratorPage() {
  const [mode, setMode] = useState<"random" | "passphrase">("random");
  
  // Random Mode State
  const [length, setLength] = useState(20);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);

  // Passphrase Mode State
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState("-");
  const [capitalizeWords, setCapitalizeWords] = useState(false);
  const [includeNumberInPassphrase, setIncludeNumberInPassphrase] = useState(true);

  const [password, setPassword] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generatePassword = useCallback(() => {
    let newPassword = "";
    
    if (mode === "random") {
      let chars = "";
      if (uppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if (lowercase) chars += "abcdefghijklmnopqrstuvwxyz";
      if (numbers) chars += "0123456789";
      if (symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

      if (excludeAmbiguous) {
        chars = chars.replace(/[ilI1LoO0]/g, "");
      }

      if (chars === "") {
        chars = "abcdefghijklmnopqrstuvwxyz";
        setLowercase(true);
      }

      const array = new Uint32Array(length);
      crypto.getRandomValues(array);
      newPassword = Array.from(array, (n) => chars[n % chars.length]).join("");
    } else {
      // Passphrase mode
      const array = new Uint32Array(wordCount);
      crypto.getRandomValues(array);
      let words = Array.from(array, (n) => wordList[n % wordList.length]);
      
      if (capitalizeWords) {
        words = words.map(w => w.charAt(0).toUpperCase() + w.slice(1));
      }

      if (includeNumberInPassphrase) {
        const numArray = new Uint32Array(1);
        crypto.getRandomValues(numArray);
        const randomNum = numArray[0] % 100; // 0-99
        words[words.length - 1] = words[words.length - 1] + randomNum.toString();
      }

      newPassword = words.join(separator);
    }

    setPassword(newPassword);
    setHistory(prev => {
      const newHistory = [newPassword, ...prev.filter(p => p !== newPassword)].slice(0, 10);
      return newHistory;
    });
  }, [mode, length, uppercase, lowercase, numbers, symbols, excludeAmbiguous, wordCount, separator, capitalizeWords, includeNumberInPassphrase]);

  // Initial generation
  useEffect(() => {
    if (!password) {
      generatePassword();
    }
  }, [generatePassword, password]);

  const handleCopy = async (textToCopy: string) => {
    if (!textToCopy) return;
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getEntropy = (pwd: string) => {
    if (!pwd) return 0;
    
    if (mode === "passphrase") {
      // rough estimation: ~7.6 bits per word (from our small list of ~170 words, log2(170) ≈ 7.4)
      // plus entropy for capitalization and numbers
      let bits = wordCount * Math.log2(wordList.length);
      if (capitalizeWords) bits += wordCount;
      if (includeNumberInPassphrase) bits += Math.log2(100);
      return Math.round(bits);
    }

    let poolSize = 0;
    if (uppercase) poolSize += 26;
    if (lowercase) poolSize += 26;
    if (numbers) poolSize += 10;
    if (symbols) poolSize += 26;
    if (excludeAmbiguous) poolSize -= 8;
    
    if (poolSize === 0) poolSize = 26;
    return Math.round(pwd.length * Math.log2(poolSize));
  };

  const entropy = getEntropy(password);
  
  const getStrengthData = (bits: number) => {
    if (bits < 40) return { label: "Weak", color: "bg-danger", width: "25%", desc: "Easily cracked" };
    if (bits < 60) return { label: "Fair", color: "bg-warning", width: "50%", desc: "Okay for low-risk accounts" };
    if (bits < 80) return { label: "Strong", color: "bg-primary", width: "75%", desc: "Good for most accounts" };
    return { label: "Very Strong", color: "bg-success", width: "100%", desc: "Uncrackable by modern computers" };
  };

  const strength = getStrengthData(entropy);

  // Helper to colorize characters in random mode
  const renderColoredPassword = () => {
    if (mode === "passphrase") return <span className="text-foreground">{password}</span>;
    
    return password.split('').map((char, i) => {
      if (/[0-9]/.test(char)) return <span key={i} className="text-blue-500 font-bold">{char}</span>;
      if (/[^a-zA-Z0-9]/.test(char)) return <span key={i} className="text-danger font-bold">{char}</span>;
      if (/[A-Z]/.test(char)) return <span key={i} className="text-foreground font-semibold">{char}</span>;
      return <span key={i} className="text-foreground">{char}</span>;
    });
  };

  return (
    <ToolLayout
      title="Advanced Password Generator"
      description="Generate unbreakable passwords and easy-to-remember passphrases locally in your browser. Includes entropy calculation and password history."
      slug="password-generator"
      howToUse={[
        "Choose between 'Random Characters' or 'Passphrase' (Memorable words) mode.",
        "Adjust the length or number of words using the slider.",
        "Toggle specific character types (uppercase, lowercase, numbers, symbols) on or off.",
        "Use the visual strength indicator and Entropy score to ensure your password is secure.",
        "Click the copy button or the password itself to instantly copy it to your clipboard.",
        "Don't worry if you accidentally generate a new one—your last 10 passwords are saved in the History tab.",
      ]}
      features={[
        "Dual Modes: True Random Characters or XKCD-style Passphrases",
        "Cryptographically secure local generation using Web Crypto API",
        "Live Entropy Calculation (bits of security) to prove password strength",
        "Visual password highlighting (colors for numbers and symbols) to prevent typos",
        "Local Password History: never lose a generated password before saving it",
        "Option to exclude ambiguous characters (i, l, 1, L, o, 0, O)",
        "Zero-knowledge architecture: 100% processed locally, never sent to servers",
      ]}
      faqs={[
        {
          question: "What is a Passphrase and why is it better?",
          answer: "A passphrase uses sequences of unrelated dictionary words (e.g., 'horse-battery-staple') instead of random gibberish. Because it is long, it is mathematically just as secure as a random string, but significantly easier for humans to remember and type on mobile devices.",
        },
        {
          question: "What does 'Entropy' mean?",
          answer: "Entropy is a scientific measure of randomness and predictability, calculated in 'bits'. A password with 80+ bits of entropy would take a supercomputer millions of years to guess. It is a much more accurate measurement of security than simple length.",
        },
        {
          question: "Is it safe to generate passwords online?",
          answer: "It is safe ONLY IF the tool generates them locally. Our generator uses your browser's local JavaScript Crypto API. The password is created on your device and never touches our servers or the internet.",
        },
        {
          question: "Are my generated passwords saved anywhere?",
          answer: "The 'Password History' feature saves your recently generated passwords temporarily in your browser's local memory just in case you lose them. They are wiped entirely as soon as you close or refresh the tab.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Generator Column */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Mode Tabs */}
          <div className="flex p-1 bg-muted rounded-xl">
            <button
              onClick={() => setMode("random")}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "random" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              Random Characters
            </button>
            <button
              onClick={() => setMode("passphrase")}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "passphrase" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              Passphrase (Memorable)
            </button>
          </div>

          {/* Password Display */}
          <div className="relative group">
            <div 
              className="w-full min-h-[120px] flex items-center justify-center p-6 rounded-2xl border-2 border-border bg-card hover:border-primary/50 transition-colors cursor-pointer break-all text-center"
              onClick={() => handleCopy(password)}
            >
              <div className={`font-mono leading-tight tracking-wider ${password.length > 30 ? 'text-2xl' : 'text-3xl sm:text-4xl'}`}>
                {renderColoredPassword()}
              </div>
            </div>
            
            {/* Overlay buttons */}
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <button
                onClick={(e) => { e.stopPropagation(); generatePassword(); }}
                className="p-2 rounded-lg bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-muted shadow-sm"
                title="Generate New Password"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleCopy(password); }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary-hover shadow-sm"
              >
                {copied ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Strength Indicator */}
          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="flex justify-between items-end mb-2">
               <div>
                  <h3 className={`text-lg font-bold ${strength.color.replace('bg-', 'text-')}`}>{strength.label}</h3>
                  <p className="text-xs text-muted-foreground">{strength.desc}</p>
               </div>
               <div className="text-right">
                  <span className="text-2xl font-bold text-foreground">{entropy}</span>
                  <span className="text-xs text-muted-foreground ml-1">bits of entropy</span>
               </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-input">
              <div
                className={`h-full rounded-full transition-all duration-500 ${strength.color}`}
                style={{ width: strength.width }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="rounded-xl border border-border bg-surface p-5">
            {mode === "random" ? (
              <div className="space-y-6">
                {/* Length Slider */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label className="text-sm font-bold text-foreground uppercase tracking-wider">
                      Password Length
                    </label>
                    <span className="text-xl font-bold text-primary">{length}</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={128}
                    value={length}
                    onChange={(e) => setLength(parseInt(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>8</span>
                    <span>128</span>
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${uppercase ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                    <span className="text-sm font-medium text-foreground">Uppercase <span className="text-muted-foreground font-normal ml-1">(A-Z)</span></span>
                    <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="accent-primary w-4 h-4" />
                  </label>
                  <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${lowercase ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                    <span className="text-sm font-medium text-foreground">Lowercase <span className="text-muted-foreground font-normal ml-1">(a-z)</span></span>
                    <input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} className="accent-primary w-4 h-4" />
                  </label>
                  <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${numbers ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                    <span className="text-sm font-medium text-foreground">Numbers <span className="text-blue-500 font-bold ml-1">(0-9)</span></span>
                    <input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} className="accent-primary w-4 h-4" />
                  </label>
                  <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${symbols ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                    <span className="text-sm font-medium text-foreground">Symbols <span className="text-danger font-bold ml-1">(!@#$)</span></span>
                    <input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} className="accent-primary w-4 h-4" />
                  </label>
                  <label className={`sm:col-span-2 flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${excludeAmbiguous ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                    <div>
                      <span className="text-sm font-medium text-foreground block">Exclude Ambiguous</span>
                      <span className="text-xs text-muted-foreground">Removes similar characters like l, 1, O, 0</span>
                    </div>
                    <input type="checkbox" checked={excludeAmbiguous} onChange={(e) => setExcludeAmbiguous(e.target.checked)} className="accent-primary w-4 h-4" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Words Slider */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label className="text-sm font-bold text-foreground uppercase tracking-wider">
                      Number of Words
                    </label>
                    <span className="text-xl font-bold text-primary">{wordCount}</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={12}
                    value={wordCount}
                    onChange={(e) => setWordCount(parseInt(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>3</span>
                    <span>12</span>
                  </div>
                </div>

                {/* Passphrase Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                   <div>
                     <label className="block text-sm font-bold text-foreground mb-2">Word Separator</label>
                     <select 
                       value={separator} 
                       onChange={(e) => setSeparator(e.target.value)}
                       className="w-full rounded-lg border border-input-border bg-input p-2.5 text-sm focus:border-primary focus:outline-none"
                     >
                       <option value="-">Hyphen (-)</option>
                       <option value="_">Underscore (_)</option>
                       <option value=".">Period (.)</option>
                       <option value=" ">Space ( )</option>
                       <option value="">None</option>
                     </select>
                   </div>
                   
                   <div className="flex flex-col gap-2 pt-1">
                      <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-colors ${capitalizeWords ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                        <span className="text-sm font-medium text-foreground">Capitalize Words</span>
                        <input type="checkbox" checked={capitalizeWords} onChange={(e) => setCapitalizeWords(e.target.checked)} className="accent-primary w-4 h-4" />
                      </label>
                      <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-colors ${includeNumberInPassphrase ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                        <span className="text-sm font-medium text-foreground">Include Number</span>
                        <input type="checkbox" checked={includeNumberInPassphrase} onChange={(e) => setIncludeNumberInPassphrase(e.target.checked)} className="accent-primary w-4 h-4" />
                      </label>
                   </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Sidebar Column - History */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="rounded-xl border border-border bg-card overflow-hidden flex flex-col h-full max-h-[600px]">
            <div className="p-4 border-b border-border bg-surface flex justify-between items-center">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Password History</h3>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">Last 10</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-card">
              {history.length > 0 ? (
                history.map((histPwd, i) => (
                  <div key={i} className="group flex justify-between items-center p-3 rounded-lg hover:bg-muted transition-colors">
                    <code className="text-sm font-mono text-foreground truncate max-w-[200px]" title={histPwd}>
                      {histPwd}
                    </code>
                    <button
                      onClick={() => handleCopy(histPwd)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md bg-surface border border-border text-muted-foreground hover:text-primary transition-all"
                      title="Copy"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground text-center py-8">
                  Generated passwords will appear here.
                </div>
              )}
            </div>
            {history.length > 0 && (
               <div className="p-3 bg-surface border-t border-border">
                  <p className="text-xs text-center text-muted-foreground">
                    History is stored locally and cleared when you close the tab.
                  </p>
               </div>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
