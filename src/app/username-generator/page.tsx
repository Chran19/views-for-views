"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

const ADJECTIVES = [
  "Cool", "Happy", "Dark", "Silent", "Fast", "Brave", "Crazy", "Epic", "Magic", "Sneaky",
  "Wild", "Neon", "Cyber", "Frost", "Iron", "Shadow", "Ghost", "Ninja", "Cosmic", "Toxic",
  "Super", "Ultra", "Mega", "Hyper", "Alpha", "Beta", "Nova", "Plasma", "Quantum", "Sonic",
  "Savage", "Fierce", "Mighty", "Noble", "Clever", "Swift", "Bold", "Fuzzy", "Sleepy", "Lucky",
  "Golden", "Silver", "Crimson", "Azure", "Emerald", "Mystic", "Secret", "Hidden", "Lost", "Found"
];

const NOUNS = [
  "Tiger", "Dragon", "Wolf", "Bear", "Lion", "Eagle", "Hawk", "Shark", "Snake", "Viper",
  "Knight", "Wizard", "Rogue", "Hunter", "Runner", "Rider", "Pilot", "Gamer", "Player", "Hero",
  "Star", "Moon", "Sun", "Comet", "Galaxy", "Nebula", "Meteor", "Planet", "Cloud", "Storm",
  "Blade", "Sword", "Shield", "Arrow", "Spear", "Hammer", "Axe", "Bow", "Dagger", "Staff",
  "Pixel", "Byte", "Code", "Data", "Glitch", "Spark", "Flame", "Ice", "Wind", "Thunder"
];

export default function UsernameGeneratorPage() {
  const [usernames, setUsernames] = useState<string[]>([]);
  const [count, setCount] = useState(12);
  const [useNumbers, setUseNumbers] = useState(true);
  const [separator, setSeparator] = useState<"" | "_" | "." | "-">("");
  const [prefix, setPrefix] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generateUsernames = () => {
    const newNames = [];
    for (let i = 0; i < count; i++) {
      const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
      const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
      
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

      // To make it look more like a username, lowercase it if there's a separator
      if (separator) {
        base = base.toLowerCase();
      }

      newNames.push(base);
    }
    setUsernames(newNames);
  };

  // Generate initial batch
  useEffect(() => {
    generateUsernames();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyToClipboard = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <ToolLayout
      title="Random Username Generator"
      description="Create cool, funny, and unique usernames for gaming, social media, Xbox, PlayStation, and forums in seconds."
      slug="username-generator"
      howToUse={[
        "Step 1: Type an optional 'Prefix' or your real name if you want the usernames to start with it.",
        "Step 2: Choose your desired separator (None, Underscore, Dot, or Hyphen).",
        "Step 3: Toggle whether you want random numbers added to the end to ensure uniqueness.",
        "Step 4: Click 'Generate Usernames' to instantly create a list of fresh ideas.",
        "Step 5: Click on any username you like to instantly copy it to your clipboard."
      ]}
      features={[
        "Generates thousands of unique combinations of adjectives and nouns",
        "Customizable separators (underscores, dots, hyphens) for specific app rules",
        "Optional Prefix input lets you base the username off your real name or nickname",
        "Automatically generates 12 fresh usernames per click",
        "One-click copy to clipboard functionality",
        "100% secure and private—everything runs locally in your web browser",
      ]}
      faqs={[
        {
          question: "What makes a good username?",
          answer:
            "A good username is memorable, relatively short, and easy to spell. Avoid using too many random numbers, and try to pick a combination of words that reflects your personality or gaming style.",
        },
        {
          question: "Can I use these usernames on Instagram or TikTok?",
          answer:
            "Yes! The usernames generated here are perfect for social media. If your favorite one is already taken, try adding a separator like an underscore (_) or a dot (.), or enable the numbers feature.",
        },
        {
          question: "Why should I use a random username?",
          answer:
            "Using your real full name online can be a privacy risk. Random usernames protect your identity while allowing you to express yourself creatively in gaming lobbies, Discord servers, and public forums.",
        },
        {
          question: "Is there a limit to how many I can generate?",
          answer:
            "No limit at all. You can click 'Generate' as many times as you want. Since it uses your computer's local JavaScript to combine words, it's completely free and unlimited.",
        },
      ]}
    >
      <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
        {/* Settings */}
        <div className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6 shadow-sm">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">Add a Prefix (Optional)</label>
              <input
                type="text"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                placeholder="e.g. Real, The, or your name"
                className="w-full rounded-lg border border-input-border bg-input px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">Separator</label>
              <div className="flex rounded-lg border border-border bg-input p-1 h-[46px]">
                <button onClick={() => setSeparator("")} className={`flex-1 text-sm font-medium rounded-md transition-colors ${separator === "" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>None</button>
                <button onClick={() => setSeparator("_")} className={`flex-1 text-sm font-medium rounded-md transition-colors ${separator === "_" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>_</button>
                <button onClick={() => setSeparator(".")} className={`flex-1 text-sm font-medium rounded-md transition-colors ${separator === "." ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>.</button>
                <button onClick={() => setSeparator("-")} className={`flex-1 text-sm font-medium rounded-md transition-colors ${separator === "-" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>-</button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-3 select-none">
              <input
                type="checkbox"
                checked={useNumbers}
                onChange={(e) => setUseNumbers(e.target.checked)}
                className="h-5 w-5 rounded border-border text-primary focus:ring-primary accent-primary"
              />
              <span className="text-sm font-medium text-foreground">Include Numbers (e.g. 99)</span>
            </label>

            <button
              onClick={generateUsernames}
              className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover active:scale-95 transition-transform shadow-sm"
            >
              Generate New
            </button>
          </div>
        </div>

        {/* Results Grid */}
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {usernames.map((username, i) => (
            <button
              key={i}
              onClick={() => copyToClipboard(username, i)}
              className="group relative flex h-16 items-center justify-center rounded-xl border border-border bg-card p-4 transition-all hover:border-primary hover:bg-primary/5 hover:shadow-sm active:scale-95"
            >
              <span className={`font-mono text-lg font-bold truncate transition-colors ${copiedIndex === i ? "text-success" : "text-foreground group-hover:text-primary"}`}>
                {copiedIndex === i ? "Copied!" : username}
              </span>
            </button>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
