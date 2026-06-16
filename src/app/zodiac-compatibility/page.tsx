"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

type Element = "Fire" | "Earth" | "Air" | "Water";

interface ZodiacSign {
  name: string;
  emoji: string;
  element: Element;
  start: { m: number, d: number };
  end: { m: number, d: number };
}

const ZODIAC_DATA: Record<string, ZodiacSign> = {
  "Aries": { name: "Aries", emoji: "♈", element: "Fire", start: {m: 3, d: 21}, end: {m: 4, d: 19} },
  "Taurus": { name: "Taurus", emoji: "♉", element: "Earth", start: {m: 4, d: 20}, end: {m: 5, d: 20} },
  "Gemini": { name: "Gemini", emoji: "♊", element: "Air", start: {m: 5, d: 21}, end: {m: 6, d: 20} },
  "Cancer": { name: "Cancer", emoji: "♋", element: "Water", start: {m: 6, d: 21}, end: {m: 7, d: 22} },
  "Leo": { name: "Leo", emoji: "♌", element: "Fire", start: {m: 7, d: 23}, end: {m: 8, d: 22} },
  "Virgo": { name: "Virgo", emoji: "♍", element: "Earth", start: {m: 8, d: 23}, end: {m: 9, d: 22} },
  "Libra": { name: "Libra", emoji: "♎", element: "Air", start: {m: 9, d: 23}, end: {m: 10, d: 22} },
  "Scorpio": { name: "Scorpio", emoji: "♏", element: "Water", start: {m: 10, d: 23}, end: {m: 11, d: 21} },
  "Sagittarius": { name: "Sagittarius", emoji: "♐", element: "Fire", start: {m: 11, d: 22}, end: {m: 12, d: 21} },
  "Capricorn": { name: "Capricorn", emoji: "♑", element: "Earth", start: {m: 12, d: 22}, end: {m: 1, d: 19} },
  "Aquarius": { name: "Aquarius", emoji: "♒", element: "Air", start: {m: 1, d: 20}, end: {m: 2, d: 18} },
  "Pisces": { name: "Pisces", emoji: "♓", element: "Water", start: {m: 2, d: 19}, end: {m: 3, d: 20} }
};

const ELEMENT_COLORS: Record<Element, string> = {
  "Fire": "text-orange-500 bg-orange-500/10 border-orange-500/20",
  "Water": "text-blue-500 bg-blue-500/10 border-blue-500/20",
  "Air": "text-sky-400 bg-sky-400/10 border-sky-400/20",
  "Earth": "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
};

// Calculate exact sign from date
const getSignFromDate = (dateString: string): ZodiacSign | null => {
  if (!dateString) return null;
  const d = new Date(dateString);
  const month = d.getMonth() + 1;
  const day = d.getDate();

  for (const sign of Object.values(ZODIAC_DATA)) {
    if ((month === sign.start.m && day >= sign.start.d) || (month === sign.end.m && day <= sign.end.d)) {
      return sign;
    }
  }
  // Fallback for Capricorn crossing new year
  return ZODIAC_DATA["Capricorn"];
};

// Calculate compatibility
const calculateMatch = (s1: ZodiacSign, s2: ZodiacSign) => {
   // Same element is very good
   if (s1.element === s2.element) {
      if (s1.name === s2.name) return { score: 85, desc: "A mirror match! You deeply understand each other's core motivations, but watch out for amplifying each other's negative traits." };
      return { score: 92, desc: "A beautifully harmonious connection! Being of the same element means you share a fundamental understanding of life without needing to explain yourselves." };
   }

   // Complementary elements (Fire+Air, Earth+Water)
   if ((s1.element === "Fire" && s2.element === "Air") || (s1.element === "Air" && s2.element === "Fire")) {
      return { score: 88, desc: "Air feeds Fire! This is a highly dynamic, exciting, and intellectually stimulating relationship full of passion and big ideas." };
   }
   if ((s1.element === "Earth" && s2.element === "Water") || (s1.element === "Water" && s2.element === "Earth")) {
      return { score: 89, desc: "Water nourishes Earth! This is a deeply supportive, sensual, and emotionally grounded relationship built to last." };
   }

   // Clashing elements
   if ((s1.element === "Fire" && s2.element === "Water") || (s1.element === "Water" && s2.element === "Fire")) {
      return { score: 45, desc: "Water extinguishes Fire! A highly emotional and passionate bond, but you often struggle to understand each other's core needs." };
   }
   if ((s1.element === "Earth" && s2.element === "Air") || (s1.element === "Air" && s2.element === "Earth")) {
      return { score: 55, desc: "A practical vs intellectual clash. Earth wants stability and routine, while Air wants freedom and constant mental stimulation." };
   }
   if ((s1.element === "Fire" && s2.element === "Earth") || (s1.element === "Earth" && s2.element === "Fire")) {
      return { score: 60, desc: "A slow burn. Fire wants action and risk, while Earth demands patience and security. It takes work, but Earth can help ground Fire's wild ideas." };
   }
   if ((s1.element === "Water" && s2.element === "Air") || (s1.element === "Air" && s2.element === "Water")) {
      return { score: 50, desc: "Logic meets Emotion. Air tries to intellectualize feelings, while Water simply wants to feel them. A fascinating but challenging puzzle." };
   }

   // Fallback
   return { score: 70, desc: "A unique astrological combination with plenty of room for growth and mutual understanding." };
};

export default function ZodiacPage() {
  const [mode, setMode] = useState<"date" | "dropdown">("date");
  
  // Date Mode
  const [dob1, setDob1] = useState("");
  const [dob2, setDob2] = useState("");

  // Dropdown Mode
  const [sign1, setSign1] = useState("Aries");
  const [sign2, setSign2] = useState("Leo");

  const [result, setResult] = useState<{
     sign1: ZodiacSign, 
     sign2: ZodiacSign, 
     score: number, 
     desc: string
  } | null>(null);

  const calculate = () => {
    let s1: ZodiacSign | null = null;
    let s2: ZodiacSign | null = null;

    if (mode === "date") {
       if (!dob1 || !dob2) { alert("Please enter both birth dates!"); return; }
       s1 = getSignFromDate(dob1);
       s2 = getSignFromDate(dob2);
    } else {
       s1 = ZODIAC_DATA[sign1];
       s2 = ZODIAC_DATA[sign2];
    }

    if (s1 && s2) {
       const matchInfo = calculateMatch(s1, s2);
       
       // Add some deterministic slight variation based on the exact signs so it's not always exactly 88%
       const hashModifier = ((s1.name.charCodeAt(0) + s2.name.charCodeAt(0)) % 7) - 3;
       let finalScore = matchInfo.score + hashModifier;
       if (finalScore > 100) finalScore = 100;

       setResult({
          sign1: s1,
          sign2: s2,
          score: finalScore,
          desc: matchInfo.desc
       });
    }
  };

  return (
    <ToolLayout
      title="Advanced Zodiac Compatibility"
      description="Enter your exact birthdays to discover your true Star Signs, Elemental alignments, and astrological love compatibility."
      slug="zodiac-compatibility"
      howToUse={[
        "Step 1: Choose your input mode (Exact Birth Date or Manual Sign Selection).",
        "Step 2: Enter your details in the left box.",
        "Step 3: Enter your partner or crush's details in the right box.",
        "Step 4: Click 'Check Cosmic Match'.",
        "Step 5: Review the detailed astrological dashboard to see how your Elements (Fire, Water, Air, Earth) interact with each other."
      ]}
      features={[
        "Exact Date Calculator: Don't know your sign? Just enter your birthday and we'll calculate your exact Sun Sign automatically.",
        "Elemental Analysis: Discover if you are a Fire, Water, Air, or Earth sign, and how that core element interacts with your partner.",
        "Deep Astrological Logic: Compatibility scores are based on real astrological principles of complementary and clashing elements.",
        "Premium Visual Dashboard: Color-coded UI based on your specific elemental alignment.",
        "100% Private: Your birth dates are processed locally on your device and are never sent to a server."
      ]}
      faqs={[
        {
          question: "How is the compatibility calculated?",
          answer: "The score is based on traditional Western astrological principles concerning the elements (Fire, Earth, Air, Water). For example, Fire signs typically have high compatibility with other Fire signs and Air signs, but clash with Water signs."
        },
        {
          question: "What if we have a low score?",
          answer: "A low astrological score does not mean your relationship is doomed! It just means your core elements have fundamentally different ways of approaching life, which requires communication and compromise."
        },
        {
          question: "Does the order of the birthdays matter?",
          answer: "No, the elemental dynamic between a Leo (Fire) and a Taurus (Earth) is the same dynamic regardless of who is Person 1 and who is Person 2."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-5xl mx-auto w-full items-center">
        
        {/* Input Toggle */}
        <div className="flex rounded-xl border border-border bg-surface p-1.5 shadow-sm">
           <button onClick={() => setMode("date")} className={`px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${mode === "date" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Use Birth Dates</button>
           <button onClick={() => setMode("dropdown")} className={`px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${mode === "dropdown" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Select Signs</button>
        </div>

        {/* Input Form */}
        <div className="flex flex-col md:flex-row gap-6 w-full items-center justify-center bg-card p-6 md:p-8 rounded-3xl border border-border shadow-sm relative overflow-hidden">
          
          <div className="w-full relative z-10 flex flex-col gap-4">
             <div className="text-center pb-4 border-b border-border">
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Person 1</span>
             </div>
             
             {mode === "date" ? (
                <div className="flex flex-col gap-2">
                   <label className="text-xs font-bold text-muted-foreground ml-1">Date of Birth</label>
                   <input type="date" value={dob1} onChange={(e) => setDob1(e.target.value)} className="w-full rounded-2xl border-2 border-input-border bg-input px-5 py-4 text-center text-lg font-bold text-foreground focus:border-primary focus:outline-none transition-all shadow-inner" />
                </div>
             ) : (
                <div className="flex flex-col gap-2">
                   <label className="text-xs font-bold text-muted-foreground ml-1">Zodiac Sign</label>
                   <select value={sign1} onChange={(e) => setSign1(e.target.value)} className="w-full rounded-2xl border-2 border-input-border bg-input px-5 py-4 text-center text-lg font-bold text-foreground focus:border-primary focus:outline-none transition-colors appearance-none cursor-pointer">
                     {Object.keys(ZODIAC_DATA).map(s => <option key={s} value={s}>{ZODIAC_DATA[s].emoji} {s}</option>)}
                   </select>
                </div>
             )}
          </div>
          
          <div className="text-4xl text-primary/30 shrink-0 hidden md:block">
            +
          </div>

          <div className="w-full relative z-10 flex flex-col gap-4">
             <div className="text-center pb-4 border-b border-border">
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Person 2</span>
             </div>
             
             {mode === "date" ? (
                <div className="flex flex-col gap-2">
                   <label className="text-xs font-bold text-muted-foreground ml-1">Date of Birth</label>
                   <input type="date" value={dob2} onChange={(e) => setDob2(e.target.value)} className="w-full rounded-2xl border-2 border-input-border bg-input px-5 py-4 text-center text-lg font-bold text-foreground focus:border-primary focus:outline-none transition-all shadow-inner" />
                </div>
             ) : (
                <div className="flex flex-col gap-2">
                   <label className="text-xs font-bold text-muted-foreground ml-1">Zodiac Sign</label>
                   <select value={sign2} onChange={(e) => setSign2(e.target.value)} className="w-full rounded-2xl border-2 border-input-border bg-input px-5 py-4 text-center text-lg font-bold text-foreground focus:border-primary focus:outline-none transition-colors appearance-none cursor-pointer">
                     {Object.keys(ZODIAC_DATA).map(s => <option key={s} value={s}>{ZODIAC_DATA[s].emoji} {s}</option>)}
                   </select>
                </div>
             )}
          </div>
        </div>

        <button
          onClick={calculate}
          className="w-full max-w-md rounded-full bg-primary px-12 py-5 text-lg font-black uppercase tracking-widest text-primary-foreground hover:bg-primary-hover active:scale-95 transition-all shadow-lg"
        >
          Check Cosmic Match
        </button>

        {/* Results Dashboard */}
        {result && (
          <div className="w-full flex flex-col gap-8 p-8 md:p-12 rounded-[2.5rem] border border-border bg-card shadow-xl animate-in slide-in-from-bottom-8 duration-700">
             
             {/* Top Banner: The Signs */}
             <div className="grid grid-cols-3 items-center text-center">
                <div className={`flex flex-col items-center justify-center p-6 rounded-3xl border ${ELEMENT_COLORS[result.sign1.element]}`}>
                   <span className="text-5xl md:text-7xl mb-2">{result.sign1.emoji}</span>
                   <span className="text-xl font-black">{result.sign1.name}</span>
                   <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">{result.sign1.element} Sign</span>
                </div>
                
                <div className="flex flex-col items-center">
                   <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-2">Meets</span>
                   <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary opacity-50"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                </div>

                <div className={`flex flex-col items-center justify-center p-6 rounded-3xl border ${ELEMENT_COLORS[result.sign2.element]}`}>
                   <span className="text-5xl md:text-7xl mb-2">{result.sign2.emoji}</span>
                   <span className="text-xl font-black">{result.sign2.name}</span>
                   <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">{result.sign2.element} Sign</span>
                </div>
             </div>

             {/* The Match Score */}
             <div className="flex flex-col items-center text-center mt-4">
               <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Astrological Compatibility</div>
               <div className={`text-8xl sm:text-9xl font-black mb-6 tracking-tighter ${result.score > 80 ? "text-success" : result.score > 55 ? "text-primary" : "text-warning"}`}>
                 {result.score}%
               </div>
               
               <div className="px-6 py-4 rounded-2xl bg-surface border border-border max-w-2xl text-lg font-medium leading-relaxed">
                 <span className="text-primary font-bold">{result.sign1.element}</span> + <span className="text-primary font-bold">{result.sign2.element}</span>: {result.desc}
               </div>
             </div>

          </div>
        )}
      </div>
    </ToolLayout>
  );
}
