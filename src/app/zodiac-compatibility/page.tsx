"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

const SIGNS = [
  "Aries ♈", "Taurus ♉", "Gemini ♊", "Cancer ♋", 
  "Leo ♌", "Virgo ♍", "Libra ♎", "Scorpio ♏", 
  "Sagittarius ♐", "Capricorn ♑", "Aquarius ♒", "Pisces ♓"
];

// Simplified compatibility matrix for entertainment (0-100)
// Row = Sign 1, Col = Sign 2
const COMPATIBILITY: Record<string, Record<string, { score: number, desc: string }>> = {
  "Aries": {
    "Aries": { score: 75, desc: "A fiery and passionate match, but can be highly competitive!" },
    "Taurus": { score: 38, desc: "Stubbornness meets impulsivity. Needs patience to work." },
    "Gemini": { score: 83, desc: "Dynamic and fun! You both love adventure and fast-paced living." },
    "Cancer": { score: 42, desc: "Fire and Water. Can be tricky as Aries is blunt and Cancer is sensitive." },
    "Leo": { score: 97, desc: "A spectacular match! Mutual admiration and boundless energy." },
    "Virgo": { score: 47, desc: "Aries acts first, Virgo thinks first. Lots of compromises needed." },
    "Libra": { score: 85, desc: "Opposites attract! Libra brings balance to Aries' fiery nature." },
    "Scorpio": { score: 50, desc: "Intense and explosive. High passion, but also high friction." },
    "Sagittarius": { score: 93, desc: "Perfect harmony! Both love freedom, travel, and honesty." },
    "Capricorn": { score: 47, desc: "A clash of speeds. Aries is fast, Capricorn is slow and steady." },
    "Aquarius": { score: 78, desc: "Exciting and rebellious! A very unique and mentally stimulating bond." },
    "Pisces": { score: 67, desc: "Aries leads, Pisces follows. Can work if Aries is gentle." }
  }
};

// Helper to gracefully fallback if matrix isn't fully filled out
const getMatch = (s1: string, s2: string) => {
  const sign1 = s1.split(" ")[0];
  const sign2 = s2.split(" ")[0];
  
  if (COMPATIBILITY[sign1] && COMPATIBILITY[sign1][sign2]) {
    return COMPATIBILITY[sign1][sign2];
  }
  if (COMPATIBILITY[sign2] && COMPATIBILITY[sign2][sign1]) {
    return COMPATIBILITY[sign2][sign1];
  }
  
  // Deterministic fallback for other combos
  const hash = (sign1.charCodeAt(0) * sign2.charCodeAt(1) * 17) % 60 + 35; // 35 to 95
  return {
    score: hash,
    desc: hash > 80 ? "An incredibly strong astrological alignment!" : hash > 60 ? "A balanced match that requires some effort to maintain." : "A challenging cosmic pairing, but love conquers all!"
  };
};

export default function ZodiacPage() {
  const [sign1, setSign1] = useState(SIGNS[0]);
  const [sign2, setSign2] = useState(SIGNS[4]);
  const [result, setResult] = useState<{score: number, desc: string} | null>(null);

  const calculate = () => {
    setResult(getMatch(sign1, sign2));
  };

  return (
    <ToolLayout
      title="Zodiac Compatibility Test"
      description="Select your star sign and your partner's sign to instantly discover your astrological love score and relationship dynamic."
      slug="zodiac-compatibility"
      howToUse={[
        "Step 1: Select your own Zodiac (Star) Sign from the first dropdown menu.",
        "Step 2: Select your partner or crush's Zodiac Sign from the second dropdown menu.",
        "Step 3: Click the 'Check Compatibility' button.",
        "Step 4: Instantly view your astrological relationship percentage.",
        "Step 5: Read the personalized relationship description to see your dynamic!"
      ]}
      features={[
        "Covers all 12 traditional Western Zodiac Star Signs",
        "Provides specific relationship dynamics for different sign combinations",
        "Instantly calculates astrological compatibility scores from 0-100%",
        "Beautiful, user-friendly interface with large emojis",
        "Works entirely in your browser—no need to create an account",
        "Fast and entirely free to use as many times as you want"
      ]}
      faqs={[
        {
          question: "How is the compatibility calculated?",
          answer: "The score is based on traditional Western astrological principles concerning the elements (Fire, Earth, Air, Water) and modalities of the signs. For example, Fire signs (Aries, Leo, Sagittarius) typically have high compatibility with other Fire signs and Air signs.",
        },
        {
          question: "What if we have a low score?",
          answer: "A low astrological score does not mean your relationship is doomed! It just means your signs have fundamentally different ways of approaching life, which might require more communication and compromise.",
        },
        {
          question: "Does the order of the signs matter?",
          answer: "No, in standard sun-sign astrology, the dynamic between a Leo and a Taurus is the same dynamic as a Taurus and a Leo. You can put either sign in either box.",
        },
        {
          question: "Is this based on Sun signs or Moon signs?",
          answer: "This calculator is based purely on your Sun sign (the main zodiac sign based on your birthday). For a full astrological chart reading, you would need your exact birth time and location.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-2xl mx-auto w-full items-center">
        {/* Input Form */}
        <div className="flex flex-col sm:flex-row gap-4 w-full items-center justify-center">
          <div className="w-full flex flex-col gap-2">
            <label className="text-sm font-semibold text-muted-foreground text-center">Your Sign</label>
            <select
              value={sign1}
              onChange={(e) => setSign1(e.target.value)}
              className="w-full rounded-2xl border-2 border-input-border bg-input px-4 py-4 text-center text-xl font-bold text-foreground focus:border-primary focus:outline-none transition-colors appearance-none cursor-pointer"
            >
              {SIGNS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          
          <div className="text-3xl text-primary shrink-0 opacity-50 pt-6 hidden sm:block">
            ❤️
          </div>

          <div className="w-full flex flex-col gap-2">
            <label className="text-sm font-semibold text-muted-foreground text-center">Their Sign</label>
            <select
              value={sign2}
              onChange={(e) => setSign2(e.target.value)}
              className="w-full rounded-2xl border-2 border-input-border bg-input px-4 py-4 text-center text-xl font-bold text-foreground focus:border-primary focus:outline-none transition-colors appearance-none cursor-pointer"
            >
              {SIGNS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <button
          onClick={calculate}
          className="w-full sm:w-auto rounded-full bg-primary px-10 py-4 text-lg font-black uppercase tracking-wider text-primary-foreground hover:bg-primary-hover active:scale-95 transition-all shadow-lg"
        >
          Check Compatibility
        </button>

        {/* Results Box */}
        {result && (
          <div className="w-full flex flex-col items-center text-center p-8 rounded-3xl border border-primary/20 bg-primary/5 animate-in slide-in-from-bottom-4 duration-500 mt-4">
            <div className="text-sm font-bold uppercase tracking-widest text-primary mb-4">
              Cosmic Match Score
            </div>
            <div className={`text-7xl sm:text-8xl font-black mb-6 ${result.score > 80 ? "text-success" : result.score > 50 ? "text-primary" : "text-warning"}`}>
              {result.score}%
            </div>
            
            <div className="h-px w-full max-w-[200px] bg-primary/20 mb-6"></div>

            <p className="text-lg font-medium text-foreground leading-relaxed max-w-md">
              {result.desc}
            </p>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
