"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

// Standard International Morse Code Dictionary
const MORSE_DICT: Record<string, string> = {
  "A": ".-", "B": "-...", "C": "-.-.", "D": "-..", "E": ".", "F": "..-.",
  "G": "--.", "H": "....", "I": "..", "J": ".---", "K": "-.-", "L": ".-..",
  "M": "--", "N": "-.", "O": "---", "P": ".--.", "Q": "--.-", "R": ".-.",
  "S": "...", "T": "-", "U": "..-", "V": "...-", "W": ".--", "X": "-..-",
  "Y": "-.--", "Z": "--..",
  "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....",
  "6": "-....", "7": "--...", "8": "---..", "9": "----.", "0": "-----",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
  "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
  ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", "_": "..--.-",
  "\"": ".-..-.", "$": "...-..-", "@": ".--.-."
};

const REVERSE_DICT: Record<string, string> = Object.keys(MORSE_DICT).reduce((acc, key) => {
  acc[MORSE_DICT[key]] = key;
  return acc;
}, {} as Record<string, string>);

export default function MorseCodeConverterPage() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [mode, setMode] = useState<"text-to-morse" | "morse-to-text" | "auto">("auto");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false); // Visual indicator

  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopPlaybackRef = useRef(false);

  const isMorseInput = (str: string) => {
    if (!str.trim()) return false;
    return /^[.\-/\s]+$/.test(str.trim());
  };

  const textToMorse = (text: string) => {
    return text.toUpperCase().split('').map(char => {
      if (char === ' ') return '/'; // Words separated by slash
      return MORSE_DICT[char] || char; // Unknown chars left as is
    }).join(' '); // Letters separated by space
  };

  const morseToText = (morse: string) => {
    return morse.trim().split(' ').map(symbol => {
      if (symbol === '/') return ' ';
      if (symbol === '') return '';
      return REVERSE_DICT[symbol] || symbol;
    }).join('');
  };

  useEffect(() => {
    if (!inputText) {
      setOutputText("");
      return;
    }

    let currentMode = mode;
    if (mode === "auto") {
      currentMode = isMorseInput(inputText) ? "morse-to-text" : "text-to-morse";
    }

    if (currentMode === "text-to-morse") {
      setOutputText(textToMorse(inputText));
    } else {
      setOutputText(morseToText(inputText));
    }
  }, [inputText, mode]);

  const currentActiveMode = mode === "auto" ? (isMorseInput(inputText) ? "morse-to-text" : "text-to-morse") : mode;

  // Web Audio API Playback
  const playMorseAudio = async () => {
    if (isPlaying) {
      stopPlaybackRef.current = true;
      return;
    }

    const morseString = currentActiveMode === "text-to-morse" ? outputText : inputText;
    if (!morseString) return;

    setIsPlaying(true);
    stopPlaybackRef.current = false;

    // Initialize audio context
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioContext();
    }
    const ctx = audioCtxRef.current;
    
    // Resume if suspended (browser policy)
    if (ctx.state === "suspended") await ctx.resume();

    const dotDuration = 80; // ms

    const playBeep = (durationMs: number): Promise<void> => {
      return new Promise(resolve => {
        if (stopPlaybackRef.current) {
          resolve();
          return;
        }

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, ctx.currentTime); // 600Hz tone
        
        // Smooth fade in/out to avoid clicks
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.01);
        gain.gain.setValueAtTime(1, ctx.currentTime + (durationMs/1000) - 0.01);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + (durationMs/1000));

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime);
        setIsFlashing(true); // Visual Flash ON

        osc.stop(ctx.currentTime + (durationMs/1000));

        osc.onended = () => {
          setIsFlashing(false); // Visual Flash OFF
          resolve();
        };
      });
    };

    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

    for (let i = 0; i < morseString.length; i++) {
      if (stopPlaybackRef.current) break;
      
      const char = morseString[i];
      if (char === '.') {
        await playBeep(dotDuration);
        await sleep(dotDuration); // Space between parts of same letter
      } else if (char === '-') {
        await playBeep(dotDuration * 3);
        await sleep(dotDuration); 
      } else if (char === ' ') {
        await sleep(dotDuration * 3); // Space between letters
      } else if (char === '/') {
        await sleep(dotDuration * 7); // Space between words
      }
    }

    setIsPlaying(false);
    setIsFlashing(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(outputText);
  };

  return (
    <ToolLayout
      title="Morse Code Converter"
      description="Instantly translate English to Morse Code or decode Morse back to text. Features a built-in audio player to listen to your coded messages."
      slug="morse-code-converter"
      howToUse={[
        "Step 1: Type your plain text or paste Morse Code (using dots '.' and dashes '-') into the left box.",
        "Step 2: The smart engine automatically detects the format and translates it on the right.",
        "Step 3: Click 'Play Audio' to hear the exact telegraph beeps of your message.",
        "Step 4: Watch the screen flash visually in sync with the morse code.",
        "Step 5: Click the 'Copy' button to copy your translation to the clipboard."
      ]}
      features={[
        "Live Audio Playback: Uses the Web Audio API to generate perfect 600Hz sine waves for dots and dashes.",
        "Visual Flashing Indicator: The screen flashes yellow in perfect sync with the audio beeps.",
        "Bidirectional Smart Detection: Translates Text-to-Morse and Morse-to-Text automatically without pressing buttons.",
        "International Standard: Fully supports the official ITU standard alphabet, numbers, and punctuation.",
        "Lightning Fast: 100% client-side rendering with zero server latency."
      ]}
      faqs={[
        {
          question: "How do I format Morse Code for decoding?",
          answer: "Use a single space to separate letters (e.g., '. . .   - - -   . . .'). Use a forward slash '/' to separate entire words."
        },
        {
          question: "How long is a dot and a dash?",
          answer: "In standard Morse code, a dash is exactly three times as long as a dot. The silence between letters is also three dots long, and the silence between words is seven dots long."
        },
        {
          question: "What is SOS?",
          answer: "SOS is the standard universal distress signal. In Morse code, it is represented as '... --- ...' (three dots, three dashes, three dots). You can test it by typing SOS in our translator and clicking Play Audio!"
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
                 onClick={() => setMode("text-to-morse")}
                 className={`px-6 py-2 rounded-xl text-sm font-black uppercase tracking-widest transition-all whitespace-nowrap ${mode === "text-to-morse" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted"}`}
              >
                 Text to Morse
              </button>
              <button 
                 onClick={() => setMode("morse-to-text")}
                 className={`px-6 py-2 rounded-xl text-sm font-black uppercase tracking-widest transition-all whitespace-nowrap ${mode === "morse-to-text" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted"}`}
              >
                 Morse to Text
              </button>
           </div>

           {/* Audio Player Button */}
           <div className="pr-2">
              <button 
                 onClick={playMorseAudio}
                 disabled={(!inputText && currentActiveMode === "text-to-morse") || (!outputText && currentActiveMode === "morse-to-text")}
                 className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-md disabled:opacity-50 disabled:pointer-events-none
                    ${isPlaying ? 'bg-danger text-white animate-pulse' : 'bg-foreground text-background hover:scale-105 active:scale-95'}
                 `}
              >
                 {isPlaying ? (
                    <><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect width="6" height="16" x="4" y="4"/><rect width="6" height="16" x="14" y="4"/></svg> Stop Audio</>
                 ) : (
                    <><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg> Play Audio</>
                 )}
              </button>
           </div>

        </div>

        {/* Translation Grid */}
        <div className="grid lg:grid-cols-2 gap-6 w-full">
           
           {/* Input Panel */}
           <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center px-2">
                 <h3 className="font-black uppercase tracking-widest text-sm flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                    Input ({currentActiveMode === "text-to-morse" ? "English" : "Morse Code"})
                 </h3>
                 <button onClick={() => setInputText("")} className="text-xs font-bold text-muted-foreground hover:text-danger transition-colors">Clear</button>
              </div>
              <textarea 
                 value={inputText}
                 onChange={(e) => setInputText(e.target.value)}
                 placeholder={currentActiveMode === "text-to-morse" ? "Type your plain text here (e.g. SOS)..." : "Type ... --- ..."}
                 className={`w-full h-80 bg-surface border-2 border-border focus:border-primary rounded-3xl p-6 resize-none focus:outline-none transition-colors shadow-inner
                    ${currentActiveMode === 'morse-to-text' ? 'font-mono text-2xl tracking-[0.2em] font-bold' : 'font-sans text-xl'}
                 `}
              />
           </div>

           {/* Output Panel (The Telegraph Machine) */}
           <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center px-2">
                 <h3 className="font-black uppercase tracking-widest text-sm flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-success"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                    Output ({currentActiveMode === "text-to-morse" ? "Morse Code" : "English"})
                 </h3>
              </div>
              
              <div className="relative w-full h-80 group">
                 <textarea 
                    value={outputText}
                    readOnly
                    placeholder="Translation will appear here..."
                    className={`w-full h-full text-white border-4 rounded-3xl p-6 resize-none focus:outline-none shadow-[inset_0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-75
                       ${currentActiveMode === 'text-to-morse' ? 'font-mono text-3xl font-black tracking-[0.3em] leading-relaxed' : 'font-sans text-2xl font-bold'}
                       ${isFlashing ? 'bg-[#eab308] border-[#fef08a] text-[#713f12] shadow-[0_0_50px_rgba(234,179,8,0.5)]' : 'bg-[#1c1917] border-[#292524] text-[#d6d3d1]'}
                    `}
                 />
                 
                 {/* Decorative Telegraph Badge */}
                 <div className="absolute top-4 right-4 flex items-center gap-2 opacity-50 pointer-events-none">
                    <div className={`w-3 h-3 rounded-full ${isFlashing ? 'bg-white animate-pulse' : 'bg-red-500/50'}`}></div>
                    <span className="text-[8px] font-black uppercase tracking-widest text-white/50 font-mono">Telegraph Active</span>
                 </div>

                 {/* Copy Button Overlay */}
                 {outputText && (
                    <button 
                       onClick={handleCopy}
                       className="absolute bottom-6 right-6 px-6 py-3 bg-white text-black font-black uppercase tracking-widest text-xs rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg flex items-center gap-2 z-10"
                    >
                       <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                       Copy
                    </button>
                 )}
              </div>
           </div>

        </div>

      </div>
    </ToolLayout>
  );
}
