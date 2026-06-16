"use client";

import { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

// Syllable counting approximation
function countSyllables(word: string): number {
  word = word.toLowerCase().trim();
  if (!word) return 0;
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  word = word.replace(/^y/, "");
  const syllables = word.match(/[aeiouy]{1,2}/g);
  return syllables ? syllables.length : 1;
}

export default function WordCounterPage() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  // Core metrics calculated with useMemo for performance
  const metrics = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        words: 0,
        characters: 0,
        charactersNoSpaces: 0,
        sentences: 0,
        paragraphs: 0,
        readingTime: 0,
        speakingTime: 0,
        uniqueWords: 0,
        syllables: 0,
        readingEase: 0,
        gradeLevel: "N/A",
        longSentences: 0,
      };
    }

    const wordsArray = trimmed.split(/\s+/);
    const words = wordsArray.length;
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, "").length;
    
    // Sentence calculation
    const sentenceArray = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const sentences = sentenceArray.length || 1; // avoid divide by zero

    // Paragraph calculation
    const paragraphs = text.split(/\n\n+/).filter((p) => p.trim().length > 0).length;
    
    // Reading/Speaking Time
    const readingTime = Math.ceil(words / 225);
    const speakingTime = Math.ceil(words / 150);

    // Unique words
    const cleanWordsArray = trimmed.toLowerCase().match(/\b[a-z']+\b/g) || [];
    const uniqueWords = new Set(cleanWordsArray).size;

    // Syllables and long sentences
    let totalSyllables = 0;
    cleanWordsArray.forEach(w => {
      totalSyllables += countSyllables(w);
    });

    let longSentences = 0;
    sentenceArray.forEach(s => {
      const sWords = s.trim().split(/\s+/).length;
      if (sWords >= 20) longSentences++;
    });

    // Flesch Reading Ease
    // 206.835 - 1.015 (Total Words / Total Sentences) - 84.6 (Total Syllables / Total Words)
    let readingEase = 0;
    let gradeLevel = "N/A";
    if (words > 0 && sentences > 0) {
      readingEase = 206.835 - (1.015 * (words / sentences)) - (84.6 * (totalSyllables / words));
      readingEase = Math.max(0, Math.min(100, readingEase));

      if (readingEase > 90) gradeLevel = "5th Grade (Very Easy)";
      else if (readingEase > 80) gradeLevel = "6th Grade (Easy)";
      else if (readingEase > 70) gradeLevel = "7th Grade (Fairly Easy)";
      else if (readingEase > 60) gradeLevel = "8th-9th Grade (Standard)";
      else if (readingEase > 50) gradeLevel = "10th-12th Grade (Fairly Difficult)";
      else if (readingEase > 30) gradeLevel = "College (Difficult)";
      else gradeLevel = "College Graduate (Very Difficult)";
    }

    return {
      words,
      characters,
      charactersNoSpaces,
      sentences,
      paragraphs,
      readingTime,
      speakingTime,
      uniqueWords,
      syllables: totalSyllables,
      readingEase: Math.round(readingEase),
      gradeLevel,
      longSentences
    };
  }, [text]);

  // Keyword Density
  const keywordDensity = useMemo(() => {
    if (text.trim() === "") return [];
    const stopWords = new Set(["the", "and", "a", "an", "in", "to", "of", "is", "it", "that", "on", "for", "with", "as", "was", "at", "by", "this", "but", "from", "are", "or", "be", "not", "have", "has", "had", "which", "they"]);
    const wordsList = text.toLowerCase().match(/\b[a-z']+\b/g) || [];
    const counts: Record<string, number> = {};
    let validWordsCount = 0;
    
    for (const w of wordsList) {
      if (!stopWords.has(w) && w.length > 2) {
        counts[w] = (counts[w] || 0) + 1;
        validWordsCount++;
      }
    }
    
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10) // Top 10
      .map(([word, count]) => ({
        word,
        count,
        percentage: validWordsCount > 0 ? ((count / validWordsCount) * 100).toFixed(1) : "0"
      }));
  }, [text]);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `word-count-${new Date().toISOString().slice(0,10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="Advanced Word Counter"
      description="Count words, characters, sentences, and paragraphs instantly. Analyze readability, keyword density, and social media limits for your text."
      slug="word-counter"
      howToUse={[
        "Type or paste your text directly into the main text area below.",
        "View real-time word, character, sentence, and paragraph counts updated instantly as you type.",
        "Check advanced metrics like Unique Words, Syllables, and Flesch Reading Ease.",
        "Monitor your text against strict social media character limits (X/Twitter, LinkedIn).",
        "Use the Keyword Density analyzer to optimize your SEO content and avoid keyword stuffing.",
        "Export your text using the Copy or Download buttons.",
      ]}
      features={[
        "Real-time word, character, sentence, and paragraph counting",
        "Advanced Readability Score (Flesch Reading Ease & Grade Level)",
        "Speaking and Reading time estimations",
        "Top 10 Keyword Density analyzer with progress bars",
        "Social Media character limit tracking (Twitter, LinkedIn)",
        "Long sentence detection to improve clarity",
        "One-click copy and download as .txt file",
        "100% Privacy - runs completely in your browser, no server uploads",
      ]}
      faqs={[
        {
          question: "How is the Readability Score calculated?",
          answer: "We use the standard Flesch Reading Ease formula, which considers the average sentence length and the average number of syllables per word. A score of 60-70 is considered acceptable/standard for most audiences.",
        },
        {
          question: "Does word count matter for SEO?",
          answer: "While Google states that word count is not a direct ranking factor, comprehensive, high-quality content tends to rank better. Use the Keyword Density tool to ensure you're targeting the right terms without 'keyword stuffing'.",
        },
        {
          question: "Is my text stored or sent anywhere?",
          answer: "Absolutely not. All text processing and readability calculations happen entirely within your local browser. Your data never leaves your device.",
        }
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Editor Column */}
        <div className="lg:col-span-2 flex flex-col">
          {/* Quick Stats Bar */}
          <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6 border border-border rounded-xl bg-card p-3 shadow-sm">
             <div className="text-center">
              <div className="text-xl font-bold text-primary">{metrics.words}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Words</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-accent">{metrics.characters}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Chars</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-foreground">{metrics.sentences}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Sentences</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-foreground">{metrics.paragraphs}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Paragraphs</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-foreground">{metrics.readingTime}m</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Reading</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-foreground">{metrics.speakingTime}m</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Speaking</div>
            </div>
          </div>

          {/* Text Area */}
          <div className="relative flex-grow flex flex-col">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your document here..."
              className="flex-grow min-h-[400px] w-full resize-y rounded-xl border border-input-border bg-input p-5 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none shadow-sm"
              id="word-counter-input"
              aria-label="Text input for word counting"
            />
          </div>

          {/* Action Toolbar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-border rounded-xl bg-card p-3 shadow-sm">
            <div className="flex gap-2">
               <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors"
                  disabled={text.length === 0}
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
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 rounded-lg bg-muted px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted-hover transition-colors"
                  disabled={text.length === 0}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
                  Download .txt
                </button>
            </div>
            
            {text.length > 0 && (
              <button
                onClick={() => setText("")}
                className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/20 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="flex flex-col gap-6">
          
          {/* Readability & Advanced Stats */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">Readability & Analysis</h3>
            
            <div className="space-y-4">
               <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Flesch Reading Ease</span>
                    <span className="font-bold text-foreground">{metrics.readingEase} / 100</span>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                     <div 
                        className={`h-full ${metrics.readingEase > 60 ? 'bg-success' : metrics.readingEase > 30 ? 'bg-warning' : 'bg-danger'}`} 
                        style={{ width: `${metrics.readingEase}%` }}
                      ></div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 text-right">{metrics.gradeLevel}</p>
               </div>

               <div className="grid grid-cols-2 gap-4 pt-2">
                 <div className="bg-surface rounded-lg p-3 border border-border">
                    <div className="text-2xl font-bold text-foreground">{metrics.uniqueWords}</div>
                    <div className="text-xs text-muted-foreground">Unique Words</div>
                 </div>
                 <div className="bg-surface rounded-lg p-3 border border-border">
                    <div className="text-2xl font-bold text-foreground">{metrics.syllables}</div>
                    <div className="text-xs text-muted-foreground">Total Syllables</div>
                 </div>
               </div>

               {metrics.longSentences > 0 && (
                 <div className="mt-2 p-3 bg-warning/10 border border-warning/20 rounded-lg text-sm text-warning-foreground flex gap-2 items-start">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
                   <span><strong>{metrics.longSentences}</strong> long sentence(s) detected (≥20 words). Consider splitting them for better clarity.</span>
                 </div>
               )}
            </div>
          </div>

          {/* Social Media Limits */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
             <h3 className="mb-4 text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">Social Media Limits</h3>
             
             <div className="space-y-4">
                <div>
                   <div className="flex justify-between text-sm mb-1">
                     <span className="text-muted-foreground flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
                        X (Twitter)
                     </span>
                     <span className={`font-medium ${metrics.characters > 280 ? 'text-danger' : 'text-foreground'}`}>
                        {metrics.characters} / 280
                     </span>
                   </div>
                   <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                         className={`h-full ${metrics.characters > 280 ? 'bg-danger' : 'bg-[#1DA1F2]'}`} 
                         style={{ width: `${Math.min(100, (metrics.characters / 280) * 100)}%` }}
                       ></div>
                   </div>
                </div>

                <div>
                   <div className="flex justify-between text-sm mb-1">
                     <span className="text-muted-foreground flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
                        LinkedIn
                     </span>
                     <span className={`font-medium ${metrics.characters > 3000 ? 'text-danger' : 'text-foreground'}`}>
                        {metrics.characters} / 3000
                     </span>
                   </div>
                   <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                      <div 
                         className={`h-full ${metrics.characters > 3000 ? 'bg-danger' : 'bg-[#0077b5]'}`} 
                         style={{ width: `${Math.min(100, (metrics.characters / 3000) * 100)}%` }}
                       ></div>
                   </div>
                </div>
             </div>
          </div>

          {/* Keyword Density */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm flex-grow">
            <h3 className="mb-4 text-sm font-bold text-foreground uppercase tracking-wider border-b border-border pb-2">Keyword Density (Top 10)</h3>
            
            {keywordDensity.length > 0 ? (
               <div className="space-y-3">
                 {keywordDensity.map((kw, i) => (
                   <div key={i}>
                     <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-foreground truncate max-w-[150px]">{kw.word}</span>
                        <div className="flex gap-2 text-xs text-muted-foreground">
                          <span>{kw.count}x</span>
                          <span className="text-primary font-semibold w-8 text-right">{kw.percentage}%</span>
                        </div>
                     </div>
                     <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary/60 rounded-full" style={{ width: `${Math.min(100, parseFloat(kw.percentage) * 5)}%` }}></div>
                     </div>
                   </div>
                 ))}
               </div>
            ) : (
               <div className="text-sm text-muted-foreground text-center py-8">
                  Enter more text to generate keyword analysis.
               </div>
            )}
          </div>

        </div>
      </div>
    </ToolLayout>
  );
}
