"use client";

import { useState, useMemo, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";

// Dictionaries for different themes
const DICTIONARIES: Record<string, string[]> = {
  standard: [
    "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
    "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
    "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud", "exercitation",
    "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo", "consequat", "duis",
    "aute", "irure", "in", "reprehenderit", "voluptate", "velit", "esse", "cillum",
    "fugiat", "nulla", "pariatur", "excepteur", "sint", "occaecat", "cupidatat", "non",
    "proident", "sunt", "culpa", "qui", "officia", "deserunt", "mollit", "anim", "id", "est", "laborum"
  ],
  startup: [
    "synergy", "disrupt", "innovate", "agile", "pivot", "scale", "leverage", "blockchain",
    "cloud", "SaaS", "growth", "hacking", "metrics", "analytics", "ROI", "B2B", "B2C",
    "ecosystem", "framework", "paradigm", "shift", "unicorn", "burn", "rate", "runway",
    "freemium", "monetize", "opt-in", "bandwidth", "alignment", "deep", "dive", "empower",
    "frictionless", "hyperlocal", "ideation", "influencer", "microservices", "onboarding"
  ],
  medical: [
    "clinical", "pathology", "diagnostic", "therapeutic", "cardiovascular", "neurological",
    "pediatric", "oncology", "surgical", "prognosis", "symptoms", "syndrome", "acute",
    "chronic", "benign", "malignant", "cellular", "genetic", "metabolic", "vascular",
    "pulmonary", "hepatic", "renal", "gastrointestinal", "endocrine", "immune", "response",
    "antibody", "vaccine", "treatment", "protocol", "efficacy", "placebo", "trial"
  ],
  corporate: [
    "synergy", "paradigm", "deliverable", "actionable", "bandwidth", "stakeholder",
    "leverage", "alignment", "initiative", "objective", "roadmap", "milestone", "KPI",
    "Q1", "Q2", "Q3", "Q4", "fiscal", "quarter", "revenue", "margin", "profit", "loss",
    "asset", "liability", "equity", "dividend", "yield", "portfolio", "strategy",
    "execution", "compliance", "regulatory", "audit", "governance", "committee"
  ],
  hipster: [
    "artisan", "organic", "fair-trade", "single-origin", "pour-over", "kombucha", "matcha",
    "avocado", "toast", "succulent", "vinyl", "cassette", "typewriter", "polaroid",
    "fixie", "beard", "flannel", "suspenders", "fedora", "messenger", "bag", "mason",
    "jar", "reclaimed", "wood", "bespoke", "small-batch", "handcrafted", "authentic",
    "indie", "vintage", "retro", "thrift", "upcycled", "sustainable", "ethical"
  ]
};

type HtmlTag = "none" | "p" | "li" | "h1" | "h2" | "h3" | "blockquote";
type GenerationType = "paragraphs" | "sentences" | "words" | "bytes";

export default function LoremIpsumPage() {
  const [count, setCount] = useState(3);
  const [type, setType] = useState<GenerationType>("paragraphs");
  const [theme, setTheme] = useState("standard");
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [htmlTag, setHtmlTag] = useState<HtmlTag>("none");
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  // Generate a random sentence from a word pool
  const generateSentence = (wordsArray: string[], minWords: number, maxWords: number, isFirst: boolean) => {
    const wordCount = Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;
    let sentence = "";

    if (isFirst && startWithLorem && theme === "standard") {
      sentence = "Lorem ipsum dolor sit amet, consectetur adipiscing elit";
      const remaining = wordCount - 8;
      if (remaining > 0) {
        for (let i = 0; i < remaining; i++) {
          const randWord = wordsArray[Math.floor(Math.random() * wordsArray.length)];
          sentence += " " + randWord;
        }
      }
    } else {
      for (let i = 0; i < wordCount; i++) {
        const randWord = wordsArray[Math.floor(Math.random() * wordsArray.length)];
        sentence += (i === 0 ? randWord.charAt(0).toUpperCase() + randWord.slice(1) : " " + randWord.toLowerCase());
      }
    }
    return sentence + ".";
  };

  const wrapText = (content: string, tag: HtmlTag) => {
    if (tag === "none") return content;
    if (tag === "li") return `<ul>\n  <li>${content}</li>\n</ul>`;
    return `<${tag}>${content}</${tag}>`;
  };

  const generateContent = () => {
    const dictionary = DICTIONARIES[theme] || DICTIONARIES["standard"];
    let result = "";

    if (type === "paragraphs") {
      const paras = [];
      for (let i = 0; i < count; i++) {
        const numSentences = Math.floor(Math.random() * 4) + 4; // 4-7 sentences
        let p = "";
        for (let s = 0; s < numSentences; s++) {
          p += generateSentence(dictionary, 8, 15, i === 0 && s === 0) + " ";
        }
        paras.push(wrapText(p.trim(), htmlTag));
      }
      result = htmlTag === "li" ? `<ul>\n${paras.map(p => `  <li>${p.replace(/<\/?ul>|\s*<li>|<\/li>\s*/g, '')}</li>`).join("\n")}\n</ul>` : paras.join("\n\n");
    } 
    else if (type === "sentences") {
      const sents = [];
      for (let i = 0; i < count; i++) {
        sents.push(generateSentence(dictionary, 8, 15, i === 0));
      }
      if (htmlTag !== "none") {
         result = htmlTag === "li" ? `<ul>\n${sents.map(s => `  <li>${s}</li>`).join("\n")}\n</ul>` : sents.map(s => wrapText(s, htmlTag)).join("\n");
      } else {
         result = sents.join(" ");
      }
    } 
    else if (type === "words") {
      let words = [];
      if (startWithLorem && theme === "standard" && count >= 5) {
        words = ["Lorem", "ipsum", "dolor", "sit", "amet"];
        for (let i = 5; i < count; i++) {
          words.push(dictionary[Math.floor(Math.random() * dictionary.length)].toLowerCase());
        }
      } else {
        for (let i = 0; i < count; i++) {
          const w = dictionary[Math.floor(Math.random() * dictionary.length)];
          words.push(i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w.toLowerCase());
        }
      }
      const rawText = words.join(" ") + ".";
      result = wrapText(rawText, htmlTag);
    }
    else if (type === "bytes") {
      // Generate characters until we hit exact byte count (assuming 1 char = 1 byte for standard latin text)
      let bytesStr = "";
      if (startWithLorem && theme === "standard" && count >= 26) {
        bytesStr = "Lorem ipsum dolor sit amet";
      }
      while (bytesStr.length < count) {
         const word = dictionary[Math.floor(Math.random() * dictionary.length)].toLowerCase();
         if (bytesStr.length === 0) {
            bytesStr += word.charAt(0).toUpperCase() + word.slice(1);
         } else {
            bytesStr += " " + word;
         }
      }
      // Truncate precisely to byte limit
      bytesStr = bytesStr.slice(0, count);
      // Clean up trailing spaces or partial punctuation
      if (bytesStr.endsWith(" ")) bytesStr = bytesStr.slice(0, -1) + ".";
      else if (!bytesStr.endsWith(".")) bytesStr += ".";
      
      // If adding a period pushes it over, just slice it again.
      bytesStr = bytesStr.slice(0, count);

      result = wrapText(bytesStr, htmlTag);
    }

    setText(result);
  };

  // Generate on load or parameter change
  useEffect(() => {
    generateContent();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, type, theme, startWithLorem, htmlTag]);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStats = () => {
    const charCount = text.length;
    const wordCount = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
    const byteCount = new Blob([text]).size;
    return { charCount, wordCount, byteCount };
  };

  const stats = getStats();

  return (
    <ToolLayout
      title="Advanced Context-Aware Lorem Ipsum"
      description="Generate standard Latin dummy text or use industry-specific themes. Features HTML wrapping, Smart Lists, and precise byte constraints for developer workflows."
      slug="lorem-ipsum"
      howToUse={[
        "Select your Generation Theme: stick to Classic Latin, or use Tech/Startup, Medical, Corporate, or Hipster jargon.",
        "Choose your constraint type: Paragraphs, Sentences, Words, or Exact Bytes (Characters).",
        "Enter the exact amount you need generated.",
        "Under HTML Formatting, select if you want the text automatically wrapped in <p>, <li>, or Header tags.",
        "The text generates instantly. View the live stats below the output box to confirm word/byte limits.",
        "Click the floating Copy button to grab your text.",
      ]}
      features={[
        "Context-Aware Themes: Startup, Medical, Corporate, and Hipster vocabularies",
        "Byte-Precise Generation: Cut off text at exact character/byte limits for strict database or UI testing",
        "Smart HTML Wrapping: Automatically wraps output in Paragraphs, Headers, Quotes, or Unordered Lists",
        "Classic Mode ensures correct distributions to mimic natural English typography",
        "Live Statistics Tracking showing precise Word, Character, and Byte counts",
        "Lightning-fast, offline client-side generation without page reloads",
      ]}
      faqs={[
        {
          question: "Why use themed Lorem Ipsum instead of Latin?",
          answer: "While classic Latin is great for avoiding distractions, using a themed generator (like 'Medical' or 'Corporate') makes UI mockups feel much more authentic to stakeholders when building niche applications.",
        },
        {
          question: "What is Byte-Precise Generation?",
          answer: "Developers often need to test database fields or UI containers that have hard limits (e.g., exactly 255 bytes). The 'Exact Bytes' mode ensures the generated string perfectly hits your limit without overflowing.",
        },
        {
          question: "How does the HTML wrapping work?",
          answer: "Instead of manually typing <p> tags around 10 paragraphs, the tool does it for you. It also supports Smart Lists, which automatically generates proper <ul> and <li> structures for testing unordered lists in your designs.",
        },
        {
          question: "Is Lorem Ipsum bad for SEO?",
          answer: "Yes, leaving placeholder text on a live production website can harm SEO, as search engines will index the Latin (or themed gibberish) leading to thin-content penalties. Always swap it out before deployment.",
        },
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Controls */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6">
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border p-4 bg-surface">Configuration</h3>
            
            <div className="p-4 space-y-5">
               {/* Theme Selection */}
               <div>
                 <label className="mb-2 block text-sm font-medium text-foreground">Content Theme</label>
                 <select
                   value={theme}
                   onChange={(e) => setTheme(e.target.value)}
                   className="w-full rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                 >
                   <option value="standard">Classic Latin (Standard)</option>
                   <option value="startup">Tech / Startup</option>
                   <option value="corporate">Corporate Business</option>
                   <option value="medical">Medical / Clinical</option>
                   <option value="hipster">Artisan Hipster</option>
                 </select>
               </div>

               {/* Type & Count */}
               <div>
                 <label className="mb-2 block text-sm font-medium text-foreground flex justify-between">
                    <span>Amount</span>
                    <span className="text-xs text-muted-foreground font-normal">What to generate</span>
                 </label>
                 <div className="flex items-center gap-2">
                   <input
                     type="number"
                     min={1}
                     max={type === "bytes" ? 10000 : 100}
                     value={count}
                     onChange={(e) => setCount(Math.max(1, parseInt(e.target.value) || 1))}
                     className="w-20 rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm font-bold text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                   />
                   <select
                     value={type}
                     onChange={(e) => {
                       setType(e.target.value as GenerationType);
                       if (e.target.value === "bytes" && count < 20) setCount(255);
                     }}
                     className="flex-1 rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                   >
                     <option value="paragraphs">Paragraphs</option>
                     <option value="sentences">Sentences</option>
                     <option value="words">Words</option>
                     <option value="bytes">Exact Bytes</option>
                   </select>
                 </div>
               </div>

               {/* HTML Wrapping */}
               <div>
                 <label className="mb-2 block text-sm font-medium text-foreground">HTML Formatting</label>
                 <select
                   value={htmlTag}
                   onChange={(e) => setHtmlTag(e.target.value as HtmlTag)}
                   className="w-full rounded-lg border border-input-border bg-input px-3 py-2.5 text-sm font-mono text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                 >
                   <option value="none" className="font-sans">Plain Text (None)</option>
                   <option value="p">&lt;p&gt; Paragraph</option>
                   <option value="li">&lt;li&gt; Smart List</option>
                   <option value="h1">&lt;h1&gt; Heading 1</option>
                   <option value="h2">&lt;h2&gt; Heading 2</option>
                   <option value="h3">&lt;h3&gt; Heading 3</option>
                   <option value="blockquote">&lt;blockquote&gt; Quote</option>
                 </select>
               </div>

               {/* Toggles */}
               <div className="pt-2">
                 <label className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${startWithLorem && theme === "standard" ? "border-primary bg-primary/5" : "border-border bg-surface"}`}>
                   <span className="text-sm font-medium text-foreground">Start with "Lorem ipsum..."</span>
                   <input
                     type="checkbox"
                     checked={startWithLorem}
                     onChange={(e) => setStartWithLorem(e.target.checked)}
                     disabled={theme !== "standard"}
                     className="accent-primary w-4 h-4 disabled:opacity-50"
                   />
                 </label>
                 {theme !== "standard" && (
                    <p className="text-[10px] text-muted-foreground mt-1 ml-1">Only available in Classic Latin mode.</p>
                 )}
               </div>

               <button
                  onClick={generateContent}
                  className="w-full rounded-xl bg-muted px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted-hover transition-colors"
                >
                  Regenerate
                </button>
            </div>
          </div>
        </div>

        {/* Output */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
          <div className="relative rounded-xl border border-border bg-card shadow-sm overflow-hidden flex flex-col h-full min-h-[400px]">
            {/* Toolbar */}
            <div className="flex justify-between items-center p-3 border-b border-border bg-surface">
               <div className="flex gap-4 text-xs font-medium text-muted-foreground">
                  <span className="bg-muted px-2 py-1 rounded-md">{stats.wordCount.toLocaleString()} Words</span>
                  <span className="bg-muted px-2 py-1 rounded-md hidden sm:inline-block">{stats.charCount.toLocaleString()} Chars</span>
                  <span className="bg-primary/10 text-primary px-2 py-1 rounded-md">{stats.byteCount.toLocaleString()} Bytes</span>
               </div>
               <button
                onClick={handleCopy}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary-hover shadow-sm transition-all"
              >
                {copied ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                    Copy Text
                  </>
                )}
              </button>
            </div>
            
            {/* Text Area */}
            <textarea
              readOnly
              value={text}
              className={`flex-1 w-full resize-none bg-input p-6 text-foreground focus:outline-none ${htmlTag !== "none" ? 'font-mono text-sm' : 'font-sans text-base leading-relaxed'}`}
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
