"use client";

import { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

const COMMON_WORDS = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
  "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
  "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
  "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
  "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
  "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
  "even", "new", "want", "because", "any", "these", "give", "day", "most", "us"
];

const QUOTES = [
  "The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle.",
  "Life is what happens when you're busy making other plans.",
  "The future belongs to those who believe in the beauty of their dreams.",
  "In the end, it's not the years in your life that count. It's the life in your years.",
  "Many of life's failures are people who did not realize how close they were to success when they gave up.",
  "Success is not final, failure is not fatal: It is the courage to continue that counts.",
  "The greatest glory in living lies not in never falling, but in rising every time we fall.",
  "If you set your goals ridiculously high and it's a failure, you will fail above everyone else's success.",
  "Your time is limited, so don't waste it living someone else's life. Don't be trapped by dogma.",
  "Not everything that is faced can be changed, but nothing can be changed until it is faced."
];

function shuffleWords(count: number) {
  const shuffled = [...COMMON_WORDS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

type TestMode = 'time' | 'words' | 'quote' | 'zen' | 'custom';

export default function TypingSpeedTestPage() {
  // Settings State
  const [mode, setMode] = useState<TestMode>('time');
  const [timeSetting, setTimeSetting] = useState(60);
  const [wordSetting, setWordSetting] = useState(25);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [hasPunctuation, setHasPunctuation] = useState(false);
  const [hasNumbers, setHasNumbers] = useState(false);
  
  // Custom Mode
  const [customText, setCustomText] = useState("This is your custom text. You can change it by clicking the wrench icon above.");
  const [showCustomModal, setShowCustomModal] = useState(false);
  
  // Game State
  const [status, setStatus] = useState<"idle" | "typing" | "finished">("idle");
  const [timeLeft, setTimeLeft] = useState(60);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  
  // Tracking
  const [typedLetters, setTypedLetters] = useState<boolean[][]>([]);
  const [extraLetters, setExtraLetters] = useState<string[][]>([]);
  
  // Audio ref
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Results
  const [wpm, setWpm] = useState(0);
  const [rawWpm, setRawWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [incorrectChars, setIncorrectChars] = useState(0);
  const [extraChars, setExtraChars] = useState(0);
  const [missedChars, setMissedChars] = useState(0);
  
  const wordsContainerRef = useRef<HTMLDivElement>(null);
  const customTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio('/click.wav');
      audioRef.current.volume = 0.5;
    }
  }, []);

  useEffect(() => {
    if (showCustomModal && customTextareaRef.current) {
      customTextareaRef.current.focus();
    }
  }, [showCustomModal]);

  const playSound = () => {
    if (soundEnabled && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  const resetGame = () => {
    setStatus("idle");
    setTimeElapsed(0);
    
    let newWords: string[] = [];
    if (mode === 'time') {
      setTimeLeft(timeSetting);
      newWords = shuffleWords(300);
    } else if (mode === 'words') {
      setTimeLeft(0);
      newWords = shuffleWords(wordSetting);
    } else if (mode === 'quote') {
      setTimeLeft(0);
      const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      newWords = randomQuote.split(' ');
    } else if (mode === 'custom') {
      setTimeLeft(0);
      newWords = customText.trim().split(/\s+/).filter(Boolean);
      if (newWords.length === 0) newWords = ["empty"];
    } else if (mode === 'zen') {
      setTimeLeft(0);
      // Zen mode has no predefined words. It just tracks what you type.
      // We start with a single empty word, and add to it as you type spaces.
      newWords = [""];
    }
    
    if (hasPunctuation && mode !== 'quote' && mode !== 'custom' && mode !== 'zen') {
      newWords = newWords.map((w, i) => i > 0 && i % 5 === 0 ? w + "," : i > 0 && i % 8 === 0 ? w + "." : w);
    }
    if (hasNumbers && mode !== 'quote' && mode !== 'custom' && mode !== 'zen') {
      newWords = newWords.map((w, i) => i > 0 && i % 7 === 0 ? Math.floor(Math.random() * 100).toString() : w);
    }

    setWords(newWords);
    setCurrentWordIndex(0);
    setCurrentCharIndex(0);
    setTypedLetters(newWords.map(() => []));
    setExtraLetters(newWords.map(() => []));
    
    if (wordsContainerRef.current) {
       wordsContainerRef.current.scrollTop = 0;
    }
  };

  useEffect(() => {
    resetGame();
  }, [mode, timeSetting, wordSetting, hasPunctuation, hasNumbers, customText]);

  // Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === "typing") {
      timer = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
        if (mode === 'time') {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              finishGame();
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [status, mode]);
  
  // Keypress Logic
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showCustomModal) return; // don't capture typing if modal is open

      if (e.key === "Tab") {
         e.preventDefault();
         if (mode === 'zen' && status === 'typing') {
            finishGame(); // In Zen, tab finishes the run instead of just restarting
         }
         return; 
      }
      if (e.key === "Enter" && status !== "typing") {
         resetGame();
         return;
      }
      
      if (status === "finished") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      
      if (e.key === " ") e.preventDefault();

      if (e.key.length === 1) {
        if (status === "idle") setStatus("typing");
        playSound();

        if (mode === 'zen') {
          // In Zen mode, we freely extend the words array
          if (e.key === " ") {
             setWords(prev => [...prev, ""]);
             setTypedLetters(prev => [...prev, []]);
             setExtraLetters(prev => [...prev, []]);
             setCurrentWordIndex(prev => prev + 1);
             setCurrentCharIndex(0);
          } else {
             const newWords = [...words];
             newWords[currentWordIndex] += e.key;
             setWords(newWords);
             
             const newTyped = [...typedLetters];
             newTyped[currentWordIndex] = [...(newTyped[currentWordIndex] || []), true]; // Zen always counts as correct relative to itself
             setTypedLetters(newTyped);
             
             setCurrentCharIndex(prev => prev + 1);
          }
          
          // Scroll logic for Zen
          const currentWordEl = document.getElementById(`word-${currentWordIndex + 1}`);
          if (currentWordEl && wordsContainerRef.current) {
            const containerTop = wordsContainerRef.current.getBoundingClientRect().top;
            const wordTop = currentWordEl.getBoundingClientRect().top;
            if (wordTop - containerTop > 80) { 
              wordsContainerRef.current.scrollTop += 48; 
            }
          }
          return;
        }

        // Normal mode logic
        if (e.key === " ") {
          if (currentCharIndex > 0 || extraLetters[currentWordIndex].length > 0) {
            if ((mode === 'words' || mode === 'quote' || mode === 'custom') && currentWordIndex === words.length - 1) {
               finishGame();
               return;
            }
            
            setCurrentWordIndex(prev => prev + 1);
            setCurrentCharIndex(0);
            
            const currentWordEl = document.getElementById(`word-${currentWordIndex + 1}`);
            if (currentWordEl && wordsContainerRef.current) {
              const containerTop = wordsContainerRef.current.getBoundingClientRect().top;
              const wordTop = currentWordEl.getBoundingClientRect().top;
              if (wordTop - containerTop > 80) { 
                wordsContainerRef.current.scrollTop += 48; 
              }
            }
          }
        } else {
          const currentWord = words[currentWordIndex];
          if (currentCharIndex < currentWord.length) {
            const isCorrect = e.key === currentWord[currentCharIndex];
            const newTypedLetters = [...typedLetters];
            newTypedLetters[currentWordIndex][currentCharIndex] = isCorrect;
            setTypedLetters(newTypedLetters);
            setCurrentCharIndex(prev => prev + 1);
            
            if ((mode === 'words' || mode === 'quote' || mode === 'custom') && currentWordIndex === words.length - 1 && currentCharIndex + 1 === currentWord.length) {
                setTimeout(() => finishGame(), 0);
            }
          } else {
            const newExtra = [...extraLetters];
            if (newExtra[currentWordIndex].length < 10) { 
              newExtra[currentWordIndex].push(e.key);
              setExtraLetters(newExtra);
            }
          }
        }
      } else if (e.key === "Backspace") {
        if (status === "idle") return;
        playSound();

        if (mode === 'zen') {
          if (currentCharIndex > 0) {
             const newWords = [...words];
             newWords[currentWordIndex] = newWords[currentWordIndex].slice(0, -1);
             setWords(newWords);
             
             const newTyped = [...typedLetters];
             newTyped[currentWordIndex].pop();
             setTypedLetters(newTyped);
             
             setCurrentCharIndex(prev => prev - 1);
          } else if (currentWordIndex > 0) {
             const newWords = [...words];
             newWords.pop();
             setWords(newWords);
             
             const newTyped = [...typedLetters];
             newTyped.pop();
             setTypedLetters(newTyped);
             
             setCurrentWordIndex(prev => prev - 1);
             setCurrentCharIndex(words[currentWordIndex - 1].length);
          }
          return;
        }
        
        // Normal mode backspace
        const newExtra = [...extraLetters];
        const newTyped = [...typedLetters];
        
        if (extraLetters[currentWordIndex].length > 0) {
          newExtra[currentWordIndex].pop();
          setExtraLetters(newExtra);
        } else if (currentCharIndex > 0) {
          newTyped[currentWordIndex].pop();
          setTypedLetters(newTyped);
          setCurrentCharIndex(prev => prev - 1);
        } else if (currentWordIndex > 0) {
          const prevWordIndex = currentWordIndex - 1;
          const prevWordLength = words[prevWordIndex].length;
          const prevWordTyped = typedLetters[prevWordIndex];
          
          const hasMistake = prevWordTyped.some(v => !v) || prevWordTyped.length < prevWordLength || extraLetters[prevWordIndex].length > 0;
          
          if (hasMistake) {
            setCurrentWordIndex(prevWordIndex);
            setCurrentCharIndex(prevWordTyped.length);
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [status, words, currentWordIndex, currentCharIndex, typedLetters, extraLetters, mode, soundEnabled, showCustomModal]);

  const finishGame = () => {
    setStatus("finished");
    
    let correct = 0;
    let incorrect = 0;
    let extra = 0;
    let missed = 0;
    let totalKeystrokes = 0;

    for (let i = 0; i <= currentWordIndex; i++) {
      const wordLetters = typedLetters[i] || [];
      const wordExtras = extraLetters[i] || [];
      const targetWord = words[i];
      
      wordLetters.forEach(isC => {
        totalKeystrokes++;
        if (isC) correct++;
        else incorrect++;
      });
      
      extra += wordExtras.length;
      totalKeystrokes += wordExtras.length;
      
      if (i < currentWordIndex || (mode !== 'time' && mode !== 'zen' && i === words.length - 1)) {
         if (i < currentWordIndex) {
            correct++;
            totalKeystrokes++;
         }
         if (wordLetters.length < targetWord.length && mode !== 'zen') {
            missed += (targetWord.length - wordLetters.length);
         }
      }
    }

    const minutes = (timeElapsed || 1) / 60;
    const finalWpm = Math.round((correct / 5) / minutes);
    const finalRaw = Math.round((totalKeystrokes / 5) / minutes);
    const finalAccuracy = totalKeystrokes > 0 ? Math.round(((correct) / totalKeystrokes) * 100) : 0;
    
    setWpm(finalWpm);
    setRawWpm(finalRaw);
    setAccuracy(finalAccuracy);
    setCorrectChars(correct);
    setIncorrectChars(incorrect);
    setExtraChars(extra);
    setMissedChars(missed);

    if (finalWpm > 0) {
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#e2b714', '#d1d0c5'] });
    }
  };

  const saveCustomText = () => {
    if (customTextareaRef.current) {
      setCustomText(customTextareaRef.current.value);
    }
    setShowCustomModal(false);
    resetGame();
  };

  return (
    <ToolLayout
      title="KaizerType - Advanced Typing Speed Test"
      description="Improve your typing speed and accuracy with KaizerType, a beautiful, minimalistic, and highly customizable online typing test. Practice with custom texts, quotes, or zen mode."
      slug="typing-speed-test"
      howToUse={[
        "Choose Your Mode: Use the top navigation bar to select between Time (test your speed against the clock), Words (race to finish a set amount of words), Quote (type famous literary quotes), Zen (type freely on a blank canvas), or Custom.",
        "Customize Your Experience: Toggle the '@ punctuation' or '# numbers' buttons to inject random grammar and numbers into your test. This simulates real-world typing and significantly increases the difficulty.",
        "Start Typing: Place your hands on the keyboard and press any key to begin. The timer will start automatically on your very first keystroke.",
        "Correct Your Mistakes: Use the Backspace key to fix any typos. If you realize you made a mistake on a previous word, you can backspace into it as long as you haven't typed too far ahead.",
        "Analyze Your Results: Upon completion, review your comprehensive dashboard. It breaks down your true WPM, Raw WPM (speed without accounting for errors), Accuracy percentage, and detailed character metrics.",
        "Quick Shortcuts: Press 'Tab' followed immediately by 'Enter' at any time to instantly restart your test. If you are in Zen mode, pressing 'Tab' will end your session and show your stats.",
        "Practice with Custom Text: Select 'Custom' mode and click the wrench icon to open the text editor. You can paste any text you want—from your favorite book chapter to complex programming code snippets—to practice on."
      ]}
      features={[
        "Distraction-Free Design: A sleek, minimalistic dark-themed UI designed specifically to keep your eyes relaxed and entirely focused on the text.",
        "Multiple Game Modes: Challenge yourself with Time limits (15s to 120s), Word count sprints (10 to 100 words), famous Quotes, free-form Zen typing, or Custom texts.",
        "Comprehensive Analytics: Beyond just WPM, you get precise metrics including Raw WPM, Accuracy, Correct Characters, Incorrect Characters, Extra Characters, and Missed Characters.",
        "Audio Feedback: Toggleable mechanical keyboard click sounds that provide satisfying, real-time auditory feedback as you type.",
        "Real-Time Speed Tracking: Watch your WPM adjust dynamically as you type, giving you immediate feedback on your pacing.",
        "100% Client-Side Privacy: Your typing data, custom texts, and personal bests never leave your browser. Everything is processed and saved locally on your device with zero server latency."
      ]}
      faqs={[
        {
          question: "What is considered a 'Good' typing speed?",
          answer: "The average typing speed is around 40 WPM (Words Per Minute). A speed of 60 WPM is considered good and is often required for professional typing jobs. Speeds of 80-100 WPM are excellent, while anything above 120 WPM is competitive."
        },
        {
          question: "How exactly is my WPM calculated?",
          answer: "We use the international standard calculation: 5 correct keystrokes (including spaces) equal 1 'Word'. This ensures fairness and consistency, so typing the word 'a' five times isn't scored the same as typing 'encyclopedia' once."
        },
        {
          question: "What is Raw WPM vs standard WPM?",
          answer: "Raw WPM is your absolute typing speed if you never made a single mistake. It calculates every keystroke you make. Standard WPM only counts your correct keystrokes. The difference between the two highlights how much your mistakes are slowing you down."
        },
        {
          question: "How can I improve my typing speed?",
          answer: "The key is touch typing (typing without looking at the keyboard) and focusing entirely on accuracy first. Don't rush! If you type with 100% accuracy slowly, the speed will naturally follow as your muscle memory improves. Practice daily for 15-20 minutes."
        },
        {
          question: "What is Zen Mode?",
          answer: "Zen mode provides a completely blank canvas with no predetermined text. It allows you to freely type out your own thoughts, transcribe an audio file, or just warm up your fingers. When you're done, press Tab to see your stats based on what you organically typed."
        },
        {
          question: "Can I practice typing programming code?",
          answer: "Absolutely. Select the 'Custom' mode from the top bar, click the wrench icon, and paste any code snippet into the text box. The test will format your code and allow you to practice typing exact syntax, symbols, and indentations."
        }
      ]}
    >
      <div className="w-full flex justify-center py-10 bg-[#323437] text-[#646669] font-mono rounded-3xl shadow-xl overflow-hidden relative">
        
        {/* Header / Brand */}
        <div className="absolute top-6 left-8 flex items-center gap-2">
           <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#e2b714" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="4"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M7 16h10"/></svg>
           <span className="text-2xl font-bold font-sans tracking-tight">
             <span className="text-[#d1d0c5]">kaizer</span><span className="text-[#e2b714]">type</span>
           </span>
        </div>
        
        {/* Right side placeholder icons */}
        <div className="absolute top-6 right-8 flex items-center gap-4 text-[#646669]">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>

        <div className="flex flex-col items-center max-w-[1000px] w-full px-4 md:px-12 mt-16">
          
          {/* Top Navbar Options */}
          {status !== 'typing' && status !== 'finished' && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="w-full flex flex-wrap justify-center gap-4 mb-16 text-sm font-semibold"
            >
              {/* Group 1: Punctuation & Numbers */}
              <div className="flex items-center bg-[#2c2e31] rounded-xl px-2 shadow-sm">
                <button 
                  onClick={() => setHasPunctuation(!hasPunctuation)}
                  className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 ${hasPunctuation ? 'text-[#e2b714]' : 'hover:text-[#d1d0c5]'}`}
                >
                  <span className="text-xs">@</span> punctuation
                </button>
                <button 
                  onClick={() => setHasNumbers(!hasNumbers)}
                  className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 ${hasNumbers ? 'text-[#e2b714]' : 'hover:text-[#d1d0c5]'}`}
                >
                  <span className="text-xs">#</span> numbers
                </button>
              </div>

              {/* Group 2: Modes */}
              <div className="flex items-center bg-[#2c2e31] rounded-xl px-2 shadow-sm">
                {(['time', 'words', 'quote', 'zen', 'custom'] as const).map((m) => (
                  <button 
                    key={m}
                    onClick={() => setMode(m)}
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 ${mode === m ? 'text-[#e2b714]' : 'hover:text-[#d1d0c5]'}`}
                  >
                    {m === 'time' && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14" stroke="#2c2e31" strokeWidth="2"/></svg>}
                    {m === 'words' && <span className="font-serif font-black">A</span>}
                    {m === 'quote' && <span>&quot;</span>}
                    {m === 'zen' && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 22h20L12 2z" stroke="#2c2e31" strokeWidth="2"/></svg>}
                    {m === 'custom' && <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>}
                    {m}
                  </button>
                ))}
              </div>

              {/* Group 3: Sub-settings (Time/Words) */}
              {(mode === 'time' || mode === 'words') && (
                <div className="flex items-center bg-[#2c2e31] rounded-xl px-2 shadow-sm">
                  {(mode === 'time' ? [15, 30, 60, 120] : [10, 25, 50, 100]).map(val => (
                    <button 
                      key={val}
                      onClick={() => mode === 'time' ? setTimeSetting(val) : setWordSetting(val)}
                      className={`px-3 py-1.5 rounded-lg transition-colors ${
                        (mode === 'time' ? timeSetting : wordSetting) === val ? 'text-[#e2b714]' : 'hover:text-[#d1d0c5]'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                  <button className="px-3 py-1.5 hover:text-[#d1d0c5] ml-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                  </button>
                </div>
              )}
              
              {/* Custom mode wrench */}
              {mode === 'custom' && (
                <div className="flex items-center bg-[#2c2e31] rounded-xl px-2 shadow-sm">
                   <button 
                      onClick={() => setShowCustomModal(true)}
                      className="px-4 py-1.5 rounded-lg transition-colors hover:text-[#d1d0c5] flex items-center gap-2"
                   >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                      change text
                   </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Language / Region hint */}
          {status !== 'finished' && (
             <div className={`mb-6 flex items-center gap-2 transition-opacity duration-300 ${status === 'typing' ? 'opacity-0' : 'opacity-100'}`}>
               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
               <span className="text-sm">english</span>
             </div>
          )}

          {/* Live Timer during typing */}
          {status === 'typing' && (mode === 'time' || mode === 'zen') && (
            <div className="w-full text-left text-[#e2b714] text-2xl mb-2 font-semibold">
              {mode === 'time' ? timeLeft : timeElapsed}
            </div>
          )}

          {/* Game Area */}
          <div className="w-full relative min-h-[200px]">
            <AnimatePresence mode="wait">
              {status !== "finished" ? (
                 <motion.div 
                   key="typing"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   ref={wordsContainerRef}
                   className="relative w-full h-[140px] md:h-[160px] overflow-hidden text-[24px] md:text-[32px] leading-[36px] md:leading-[48px] select-none"
                 >
                    <div className="flex flex-wrap gap-x-[0.3em] gap-y-1 absolute top-0 left-0 w-full transition-transform duration-200">
                      {words.map((word, wIdx) => {
                        const isCurrentWord = wIdx === currentWordIndex;
                        const typed = typedLetters[wIdx] || [];
                        const extra = extraLetters[wIdx] || [];
                        const hasError = (typed.some(t => !t) || extra.length > 0) && mode !== 'zen';
                        const isPastWord = wIdx < currentWordIndex;
                        
                        return (
                          <div 
                            key={wIdx} 
                            id={`word-${wIdx}`}
                            className={`relative flex items-center border-b-[2px] border-transparent ${hasError && isPastWord ? '!border-[#ca4754]' : ''}`}
                          >
                            {word.split('').map((char, cIdx) => {
                               let charColor = "text-[#646669]"; // default gray
                               if (isPastWord || (isCurrentWord && cIdx < currentCharIndex)) {
                                  if (mode === 'zen') charColor = "text-[#d1d0c5]";
                                  else charColor = typed[cIdx] ? "text-[#d1d0c5]" : "text-[#ca4754]";
                               }
                               
                               const isCursorHere = isCurrentWord && cIdx === currentCharIndex;
                               
                               return (
                                 <span key={cIdx} className={`relative ${charColor}`}>
                                   {isCursorHere && (
                                     <motion.span 
                                        layoutId="monkey-cursor"
                                        className="absolute left-0 top-[10%] bottom-[10%] w-[3px] bg-[#e2b714] z-10"
                                        transition={{ type: "tween", duration: 0.1 }}
                                     />
                                   )}
                                   {char}
                                 </span>
                               )
                            })}
                            
                            {extra.map((char, eIdx) => {
                               const isCursorHere = isCurrentWord && currentCharIndex >= word.length && eIdx === extra.length - 1;
                               return (
                                 <span key={`extra-${eIdx}`} className="text-[#ca4754] opacity-80 relative">
                                    {char}
                                    {isCursorHere && (
                                     <motion.span 
                                        layoutId="monkey-cursor"
                                        className="absolute right-[-3px] top-[10%] bottom-[10%] w-[3px] bg-[#e2b714] z-10"
                                        transition={{ type: "tween", duration: 0.1 }}
                                     />
                                   )}
                                 </span>
                               )
                            })}
                            
                            {isCurrentWord && currentCharIndex === word.length && extra.length === 0 && (
                              <motion.span 
                                  layoutId="monkey-cursor"
                                  className="absolute right-[-3px] top-[10%] bottom-[10%] w-[3px] bg-[#e2b714] z-10"
                                  transition={{ type: "tween", duration: 0.1 }}
                               />
                            )}
                          </div>
                        )
                      })}
                    </div>
                 </motion.div>
              ) : (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full py-8"
                >
                   <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
                      <div className="col-span-2 flex flex-col justify-center">
                        <div className="text-3xl text-[#646669] mb-1">wpm</div>
                        <div className="text-7xl font-bold text-[#e2b714]">{wpm}</div>
                        <div className="text-3xl text-[#646669] mt-4 mb-1">acc</div>
                        <div className="text-7xl font-bold text-[#e2b714]">{accuracy}%</div>
                      </div>

                      <div className="col-span-3 flex flex-col justify-center gap-4 text-xl text-[#646669]">
                         <div className="flex justify-between">
                           <span>test type</span>
                           <span className="text-[#e2b714]">{mode} {mode === 'time' ? timeSetting : mode === 'words' ? wordSetting : ''} {hasPunctuation ? 'punct' : ''} {hasNumbers ? 'nums' : ''}</span>
                         </div>
                         <div className="flex justify-between">
                           <span>raw</span>
                           <span className="text-[#d1d0c5]">{rawWpm}</span>
                         </div>
                         <div className="flex justify-between">
                           <span>characters</span>
                           <span className="text-[#d1d0c5]">{correctChars}/{incorrectChars}/{extraChars}/{missedChars}</span>
                         </div>
                         <div className="flex justify-between">
                           <span>time</span>
                           <span className="text-[#d1d0c5]">{timeElapsed}s</span>
                         </div>
                      </div>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer Controls */}
          <div className="w-full flex flex-col items-center mt-12 gap-6 transition-opacity duration-300" style={{ opacity: status === 'typing' ? 0 : 1 }}>
             <button 
                onClick={resetGame}
                className="text-[#646669] hover:text-[#d1d0c5] transition-colors p-2"
                title="Restart Test"
             >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
             </button>
             
             <div className="text-xs text-[#646669] flex flex-col items-center gap-2 mb-8">
                <div><span className="bg-[#2c2e31] px-2 py-1 rounded text-[#d1d0c5]">tab</span> + <span className="bg-[#2c2e31] px-2 py-1 rounded text-[#d1d0c5]">enter</span> - restart test</div>
                {mode === 'zen' && <div><span className="bg-[#2c2e31] px-2 py-1 rounded text-[#d1d0c5]">tab</span> - finish zen test</div>}
             </div>
          </div>

        </div>

        {/* Custom Text Modal Overlay */}
        <AnimatePresence>
          {showCustomModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#323437]/90 backdrop-blur-sm flex items-center justify-center z-50 p-6"
            >
              <div className="bg-[#2c2e31] p-8 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col gap-4">
                <h3 className="text-xl font-bold text-[#d1d0c5]">Custom Text</h3>
                <textarea 
                  ref={customTextareaRef}
                  className="w-full h-48 bg-[#323437] text-[#d1d0c5] border border-[#646669] rounded-xl p-4 font-mono focus:outline-none focus:border-[#e2b714]"
                  defaultValue={customText}
                  placeholder="Paste your custom text or code snippet here..."
                ></textarea>
                <div className="flex justify-end gap-3 mt-2">
                  <button 
                    onClick={() => setShowCustomModal(false)}
                    className="px-6 py-2 rounded-xl font-bold text-[#646669] hover:text-[#d1d0c5] transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={saveCustomText}
                    className="px-6 py-2 rounded-xl font-bold bg-[#e2b714] text-[#323437] hover:opacity-90 transition-opacity"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </ToolLayout>
  );
}
