"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

export default function RegexTesterPage() {
  const [pattern, setPattern] = useState<string>("([A-Z])\\w+");
  const [flags, setFlags] = useState<string>("g");
  const [testString, setTestString] = useState<string>("Welcome to ToolPilot! This is a simple Regex Tester. You can match Words and Numbers like 12345 easily.");

  const { error, matchElements, matchCount, captures } = useMemo(() => {
    if (!pattern) {
      return { error: null, matchElements: [testString], matchCount: 0, captures: [] };
    }

    try {
      // Create RegExp (we handle the global flag logic to avoid infinite loops if pattern is empty)
      const regexFlags = flags.includes('g') ? flags : flags + 'g';
      const regex = new RegExp(pattern, regexFlags);
      
      const elements: React.ReactNode[] = [];
      const extractedCaptures: { match: string; groups: string[] }[] = [];
      
      let lastIndex = 0;
      let count = 0;
      let match;

      // Prevent infinite loops if regex matches empty string
      if (regex.test("")) {
        return { error: "Regex matches empty string. This will cause an infinite loop.", matchElements: [testString], matchCount: 0, captures: [] };
      }

      while ((match = regex.exec(testString)) !== null) {
        count++;
        // Add text before match
        if (match.index > lastIndex) {
          elements.push(<span key={`text-${lastIndex}`}>{testString.substring(lastIndex, match.index)}</span>);
        }
        // Add matched text
        elements.push(
          <mark key={`match-${match.index}`} className="bg-primary/30 text-primary font-bold rounded-sm px-0.5 border border-primary/20">
            {match[0]}
          </mark>
        );

        // Save captures
        if (match.length > 1) {
          extractedCaptures.push({
            match: match[0],
            groups: match.slice(1)
          });
        }

        lastIndex = regex.lastIndex;
        // If not global, break after first match to mimic real JS behavior
        if (!flags.includes('g')) break;
      }

      // Add remaining text
      if (lastIndex < testString.length) {
        elements.push(<span key={`text-${lastIndex}`}>{testString.substring(lastIndex)}</span>);
      }

      return { error: null, matchElements: elements, matchCount: count, captures: extractedCaptures };
    } catch (e: any) {
      return { error: e.message || "Invalid Regular Expression", matchElements: [testString], matchCount: 0, captures: [] };
    }
  }, [pattern, flags, testString]);

  return (
    <ToolLayout
      title="Regex Tester"
      description="Test and debug Regular Expressions in real-time. Automatically highlight pattern matches and capture groups directly in your browser."
      slug="regex-tester"
      howToUse={[
        "Step 1: Enter your Regular Expression pattern in the top input box (without the / slashes).",
        "Step 2: Add or remove Regex flags (like 'g' for global or 'i' for case-insensitive).",
        "Step 3: Type or paste the text you want to test against in the 'Test String' area.",
        "Step 4: Watch as matches are instantly highlighted in real-time.",
        "Step 5: Scroll down to view the total match count and any extracted capture groups."
      ]}
      features={[
        "100% Client-Side Engine: Fast, private, and secure text matching",
        "Real-time syntax highlighting for matches",
        "Automatic extraction and display of Capture Groups ($1, $2, etc)",
        "Instant error detection for invalid or infinite-loop regex patterns",
        "Supports standard JavaScript regular expression syntax"
      ]}
      faqs={[
        {
          question: "Which Regex engine does this use?",
          answer: "This tool uses your browser's native JavaScript RegExp engine (ECMAScript flavor). It perfectly mimics how your JavaScript code will behave when matching strings.",
        },
        {
          question: "What do the different flags mean?",
          answer: "Flags change how the regex searches. 'g' (global) finds all matches instead of stopping after the first. 'i' (ignore case) makes it case-insensitive. 'm' (multiline) makes ^ and $ match the start and end of lines.",
        },
        {
          question: "Are my test strings sent to a server?",
          answer: "No. Everything you type is evaluated instantly within your own computer's memory. This makes it perfectly safe to test regex against sensitive or proprietary data logs.",
        },
        {
          question: "Why do I get an 'Infinite Loop' error?",
          answer: "If you write a regex pattern that matches an empty string (like `.*` or `\\b*`), the engine will get stuck matching the empty space between every single character infinitely. We detect this and prevent your browser from crashing.",
        },
      ]}
    >
      <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
        
        {/* Pattern Input */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 flex flex-col gap-2">
            <label className="text-sm font-bold text-foreground">Regular Expression</label>
            <div className="flex items-center bg-input border border-input-border rounded-xl px-4 py-3 shadow-sm focus-within:border-primary transition-colors">
              <span className="text-muted-foreground font-mono text-lg font-bold select-none mr-2">/</span>
              <input 
                type="text" 
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter pattern..."
                className="w-full bg-transparent font-mono text-lg text-foreground focus:outline-none"
              />
              <span className="text-muted-foreground font-mono text-lg font-bold select-none ml-2">/</span>
            </div>
          </div>
          
          <div className="sm:w-32 flex flex-col gap-2">
            <label className="text-sm font-bold text-foreground">Flags</label>
            <input 
              type="text" 
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              placeholder="g, i, m"
              className="w-full bg-input border border-input-border rounded-xl px-4 py-3 font-mono text-lg text-foreground focus:outline-none focus:border-primary shadow-sm tracking-widest text-center"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm font-bold animate-in fade-in">
            Error: {error}
          </div>
        )}

        {/* Test String */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-foreground flex justify-between items-end">
            Test String
            {!error && (
              <span className="text-xs font-mono bg-primary/10 text-primary px-2 py-1 rounded-md">
                {matchCount} {matchCount === 1 ? 'match' : 'matches'}
              </span>
            )}
          </label>
          <div className="relative">
            {/* Highlight Layer */}
            <div 
              className="absolute inset-0 p-4 font-mono text-sm leading-relaxed text-transparent break-words whitespace-pre-wrap rounded-xl border border-transparent pointer-events-none z-10"
              aria-hidden="true"
            >
              {!error ? matchElements : testString}
            </div>
            {/* Input Layer */}
            <textarea
              value={testString}
              onChange={(e) => setTestString(e.target.value)}
              placeholder="Type your test string here..."
              className="w-full min-h-[200px] p-4 font-mono text-sm leading-relaxed text-foreground bg-input border border-input-border rounded-xl focus:outline-none focus:border-primary resize-y shadow-sm relative z-0"
              spellCheck="false"
            />
          </div>
        </div>

        {/* Capture Groups */}
        {!error && captures.length > 0 && (
          <div className="flex flex-col gap-4 mt-4 animate-in slide-in-from-bottom-4">
            <h3 className="text-lg font-bold text-foreground">Capture Groups</h3>
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-sm text-left">
                <thead className="bg-surface border-b border-border text-muted-foreground uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3 font-bold">Match</th>
                    <th className="px-4 py-3 font-bold">Extracted Groups</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-input">
                  {captures.map((cap, i) => (
                    <tr key={i} className="hover:bg-surface/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-foreground break-all border-r border-border w-1/3">
                        {cap.match}
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground flex flex-col gap-1">
                        {cap.groups.map((g, gi) => (
                          <div key={gi} className="flex gap-2">
                            <span className="text-primary opacity-50 select-none">Group {gi + 1}:</span>
                            <span className="text-foreground">{g || "undefined"}</span>
                          </div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </ToolLayout>
  );
}
