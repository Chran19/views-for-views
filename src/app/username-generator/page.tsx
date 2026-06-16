"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

const DICTIONARY = {
  Gamer: {
    adjectives: ["Toxic", "Sweaty", "Fierce", "Lethal", "Savage", "Silent", "Rogue", "Ghost", "Sniper", "Elite", "Pro", "Fatal", "Reaper", "Venom", "Iron"],
    nouns: ["Gamer", "Player", "Glitch", "Snipe", "Strike", "Shot", "Kill", "Blade", "Shadow", "Ninja", "Viper", "Hawk", "Force", "Titan", "Beast"]
  },
  Aesthetic: {
    adjectives: ["Cloudy", "Pastel", "Sleepy", "Starry", "Soft", "Velvet", "Lunar", "Solar", "Dreamy", "Fuzzy", "Cosmic", "Muted", "Ethereal", "Calm", "Gentle"],
    nouns: ["Moon", "Star", "Cloud", "Sky", "Ocean", "Rose", "Dust", "Aura", "Soul", "Heart", "Vibe", "Wave", "Night", "Dawn", "Rain"]
  },
  Tech: {
    adjectives: ["Cyber", "Neon", "Quantum", "Sonic", "Mega", "Hyper", "Ultra", "Pixel", "Binary", "Digital", "Crypto", "Hacker", "Static", "Logic", "Data"],
    nouns: ["Byte", "Code", "Script", "Node", "Link", "Sync", "Grid", "Matrix", "Pulse", "Core", "Flux", "Bot", "Wire", "Tech", "Glitch"]
  },
  Fantasy: {
    adjectives: ["Mystic", "Ancient", "Dark", "Holy", "Magic", "Epic", "Brave", "Noble", "Crimson", "Azure", "Emerald", "Hidden", "Lost", "Fallen", "Divine"],
    nouns: ["Knight", "Wizard", "Dragon", "Sword", "Shield", "Rider", "King", "Queen", "Elf", "Orc", "Realm", "Quest", "Myth", "Legend", "Soul"]
  }
};

type Category = keyof typeof DICTIONARY;

export default function UsernameGeneratorPage() {
  const [usernames, setUsernames] = useState<string[]>([]);
  const [category, setCategory] = useState<Category>("Gamer");
  const [count, setCount] = useState<number>(12);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useLeet, setUseLeet] = useState(false);
  const [separator, setSeparator] = useState<"" | "_" | "." | "-">("");
  const [prefix, setPrefix] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const generateUsernames = () => {
    const newNames = [];
    const adjs = DICTIONARY[category].adjectives;
    const nouns = DICTIONARY[category].nouns;

    for (let i = 0; i < count; i++) {
      const adj = adjs[Math.floor(Math.random() * adjs.length)];
      const noun = nouns[Math.floor(Math.random() * nouns.length)];
      
      let base = "";
      if (prefix.trim()) {
        base = `${prefix.trim()}${separator}${adj}${separator}${noun}`;
      } else {
        base = `${adj}${separator}${noun}`;
      }

      if (useNumbers) {
        const num = Math.floor(Math.random() * 999) + 1;
        base = `${base}${separator}${num}`;
      }

      if (separator) {
        base = base.toLowerCase();
      }

      if (useLeet) {
        base = base.replace(/[aA]/g, '4')
                   .replace(/[eE]/g, '3')
                   .replace(/[iI]/g, '1')
                   .replace(/[oO]/g, '0')
                   .replace(/[tT]/g, '7')
                   .replace(/[sS]/g, '5');
      }

      newNames.push(base);
    }
    setUsernames(newNames);
  };

  useEffect(() => {
    generateUsernames();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, separator, useNumbers, useLeet, count]);

  const copyToClipboard = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyAll = async () => {
     await navigator.clipboard.writeText(usernames.join("\n"));
     setCopiedAll(true);
     setTimeout(() => setCopiedAll(false), 2000);
  };

  return (
    <ToolLayout
      title="Advanced Username Generator"
      description="Instantly generate cool, aesthetic, or sweaty gamer usernames. Customize with specific themes, leet-speak, and separators."
      slug="username-generator"
      howToUse={[
        "Step 1: Choose a theme category (Gamer, Aesthetic, Tech, Fantasy).",
        "Step 2: Type an optional 'Prefix' if you want all names to start with your real name or clan tag.",
        "Step 3: Select your separator format (None, Underscore, Dot, Hyphen).",
        "Step 4: Toggle Leet Speak (1337) to substitute letters with numbers (e.g. E -> 3).",
        "Step 5: Click any generated username to copy it instantly, or use 'Copy All'."
      ]}
      features={[
        "4 Thematic Dictionaries: Gamer (Sweaty/Toxic), Aesthetic (Soft/Chill), Tech, and Fantasy.",
        "Leet Speak Engine: Instantly converts letters into classic gaming numbers (a=4, e=3, i=1).",
        "Bulk Generation: Generate 12, 24, or 48 unique names instantly.",
        "Custom Prefixes & Separators: Perfectly adapt names to strict social media rules (Instagram, TikTok).",
        "100% Client-Side: Your custom prefixes and real names are never tracked or saved to a server.",
        "One-Click Copy: Tap to copy a single name, or mass copy the entire batch for later."
      ]}
      faqs={[
        {
          question: "What makes a good username?",
          answer: "A good username is memorable, relatively short, and easy to spell. Avoid using a massive string of random numbers. Try to pick a combination of words that reflects your personality or gaming style."
        },
        {
          question: "Can I use these on Instagram or TikTok?",
          answer: "Yes! If your favorite one is already taken on social media, try adding a separator like an underscore (_) or a dot (.), or enable the 'Include Numbers' toggle."
        },
        {
          question: "What is Leet Speak?",
          answer: "Leet Speak (or '1337') is an internet gaming language that replaces certain letters with numbers that look similar. For example, 'Elite' becomes '3l173'. It's highly popular in competitive FPS games."
        }
      ]}
    >
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full">
        
        {/* Top Controls Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
           
           {/* Primary Controls */}
           <div className="lg:col-span-2 flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                 <h2 className="text-xl font-black text-foreground flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>
                    Generator Settings
                 </h2>
                 <button onClick={generateUsernames} className="text-xs font-bold uppercase tracking-wider text-primary hover:bg-primary/10 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21v-5h5"/></svg>
                    Reroll
                 </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                 {/* Theme */}
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Word Theme</label>
                    <div className="flex flex-wrap rounded-lg border border-border bg-input p-1">
                      {(Object.keys(DICTIONARY) as Category[]).map(cat => (
                         <button key={cat} onClick={() => setCategory(cat)} className={`flex-1 py-2 px-2 text-xs font-bold rounded-md transition-all ${category === cat ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{cat}</button>
                      ))}
                    </div>
                 </div>

                 {/* Separator */}
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Separator</label>
                    <div className="flex rounded-lg border border-border bg-input p-1">
                      <button onClick={() => setSeparator("")} className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${separator === "" ? "bg-surface border border-border text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>None</button>
                      <button onClick={() => setSeparator("_")} className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${separator === "_" ? "bg-surface border border-border text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>_ (Underscore)</button>
                      <button onClick={() => setSeparator(".")} className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${separator === "." ? "bg-surface border border-border text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>. (Dot)</button>
                    </div>
                 </div>
              </div>

              {/* Prefix */}
              <div className="flex flex-col gap-2 pt-2 border-t border-border">
                 <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Custom Prefix / Clan Tag</label>
                 <input type="text" value={prefix} onChange={(e) => { setPrefix(e.target.value); generateUsernames(); }} placeholder="e.g. Faze, Real, or your name" className="w-full rounded-xl border border-input-border bg-input px-4 py-3 text-sm font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-inner" />
              </div>
           </div>

           {/* Modifiers */}
           <div className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">Modifiers</h3>
              
              <label className="flex cursor-pointer items-center justify-between group bg-card border border-border px-4 py-3 rounded-xl shadow-sm hover:border-primary/50 transition-colors">
                 <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Append Numbers</span>
                 <input type="checkbox" checked={useNumbers} onChange={(e) => setUseNumbers(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
              </label>

              <label className="flex cursor-pointer items-center justify-between group bg-card border border-border px-4 py-3 rounded-xl shadow-sm hover:border-primary/50 transition-colors">
                 <div className="flex flex-col">
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">Leet Speak Engine</span>
                    <span className="text-[10px] text-muted-foreground font-mono mt-0.5">e=3, a=4, t=7</span>
                 </div>
                 <input type="checkbox" checked={useLeet} onChange={(e) => setUseLeet(e.target.checked)} className="h-5 w-5 accent-primary cursor-pointer transition-transform group-active:scale-90" />
              </label>

              <div className="flex flex-col gap-2 mt-auto">
                 <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Generate Count</label>
                 <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-full rounded-xl border border-border bg-card px-4 py-2 text-sm font-bold text-foreground focus:outline-none focus:border-primary cursor-pointer">
                    <option value={12}>12 Names</option>
                    <option value={24}>24 Names</option>
                    <option value={48}>48 Names</option>
                 </select>
              </div>
           </div>

        </div>

        {/* Results Grid */}
        <div className="flex flex-col gap-4 bg-card p-6 md:p-8 rounded-3xl border border-border shadow-lg">
          <div className="flex items-center justify-between mb-2">
             <h3 className="text-lg font-black text-foreground">Generated Ideas</h3>
             <button onClick={copyAll} className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-surface border border-border px-4 py-2 rounded-lg hover:bg-muted transition-colors active:scale-95">
                {copiedAll ? <span className="text-success">Copied All!</span> : <>Copy All <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></>}
             </button>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {usernames.map((username, i) => (
              <button
                key={i}
                onClick={() => copyToClipboard(username, i)}
                className={`group relative flex h-16 items-center justify-center rounded-xl border-2 transition-all active:scale-95 overflow-hidden ${
                   copiedIndex === i 
                     ? "border-success bg-success/10" 
                     : "border-border bg-surface hover:border-primary hover:bg-primary/5 hover:shadow-md"
                }`}
              >
                <div className={`absolute left-0 top-0 h-full w-1 bg-primary transition-transform duration-300 ${copiedIndex === i ? 'scale-y-100 bg-success' : 'scale-y-0 group-hover:scale-y-100'}`}></div>
                <span className={`font-mono text-base font-bold truncate px-4 transition-colors ${copiedIndex === i ? "text-success" : "text-foreground group-hover:text-primary"}`}>
                  {copiedIndex === i ? "Copied!" : username}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
