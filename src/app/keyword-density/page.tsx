"use client";

import React, { useState, useMemo } from "react";
import ToolLayout from "@/components/ToolLayout";

// A basic list of English stop words to filter out
const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "if", "in", "into", "is", "it",
  "no", "not", "of", "on", "or", "such", "that", "the", "their", "then", "there", "these",
  "they", "this", "to", "was", "will", "with", "we", "you", "your", "i", "my", "mine", "he",
  "his", "she", "her", "hers", "it", "its", "our", "ours", "them", "who", "which", "where",
  "when", "why", "how", "all", "any", "both", "each", "few", "more", "most", "other", "some",
  "such", "than", "too", "very", "can", "could", "may", "might", "must", "shall", "should", "would",
  "am", "has", "have", "had", "do", "does", "did", "from", "about", "above", "below", "up", "down"
]);

type KeywordStat = {
  phrase: string;
  count: number;
  density: number;
};

export default function KeywordDensityTool() {
  const [text, setText] = useState("");
  const [ignoreStopWords, setIgnoreStopWords] = useState(true);

  const stats = useMemo(() => {
    if (!text.trim()) return { words: 0, chars: 0, oneWord: [], twoWord: [], threeWord: [] };

    // Clean text and split into words
    const cleanText = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    if (!cleanText) return { words: 0, chars: 0, oneWord: [], twoWord: [], threeWord: [] };

    let rawWords = cleanText.split(" ");
    const totalWords = rawWords.length;
    const totalChars = text.length;

    if (ignoreStopWords) {
      rawWords = rawWords.filter(w => !STOP_WORDS.has(w));
    }
    
    // We base density on the TOTAL words including stop words (industry standard),
    // but we only display the phrases that don't consist entirely of stop words.

    const getPhrases = (n: number): KeywordStat[] => {
      const counts: Record<string, number> = {};
      
      for (let i = 0; i <= rawWords.length - n; i++) {
        const phraseWords = rawWords.slice(i, i + n);
        // Basic check: skip phrases that might cross sentence boundaries (simplified since we removed punctuation)
        const phrase = phraseWords.join(" ");
        counts[phrase] = (counts[phrase] || 0) + 1;
      }

      return Object.entries(counts)
        .map(([phrase, count]) => ({
          phrase,
          count,
          density: (count * n / totalWords) * 100 // Density = (Count * Length of Phrase) / Total Words
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
    };

    return {
      words: totalWords,
      chars: totalChars,
      oneWord: getPhrases(1),
      twoWord: getPhrases(2),
      threeWord: getPhrases(3)
    };
  }, [text, ignoreStopWords]);

  return (
    <ToolLayout
      title="Keyword Density Analyzer"
      description="Analyze the keyword density of your text to optimize your content for search engines. Find 1-word, 2-word, and 3-word phrase frequencies instantly."
      slug="keyword-density"
      howToUse={[
        "Paste your article, blog post, or web page content into the text area.",
        "Toggle the 'Ignore Stop Words' setting to filter out common words like 'the', 'and', 'is'.",
        "Review your top keywords and their density percentages.",
        "Adjust your content to maintain an optimal density (usually 1-3%)."
      ]}
      features={[
        "Real-time analysis as you type or paste",
        "Calculates 1-word, 2-word, and 3-word phrases",
        "Option to filter out common English stop words",
        "100% secure client-side processing"
      ]}
      faqs={[
        {
          question: "What is keyword density?",
          answer: "Keyword density is the percentage of times a keyword or phrase appears on a web page compared to the total number of words on the page. In the context of SEO, it can be used to determine whether a web page is relevant to a specified keyword."
        },
        {
          question: "What is the ideal keyword density?",
          answer: "While there is no strict rule, most SEO experts recommend a keyword density of 1% to 3%. Keyword stuffing (density over 5%) can lead to search engine penalties."
        },
        {
          question: "Why ignore stop words?",
          answer: "Stop words are the most common words in a language (like 'the', 'is', 'at'). Search engines often ignore these when indexing pages, so filtering them out gives you a clearer picture of your actual targeted keywords."
        }
      ]}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-4">
          <div className="flex gap-4 text-sm">
            <div className="flex flex-col">
              <span className="text-muted-foreground">Total Words</span>
              <span className="font-bold text-foreground text-xl">{stats.words.toLocaleString()}</span>
            </div>
            <div className="w-px bg-border"></div>
            <div className="flex flex-col">
              <span className="text-muted-foreground">Characters</span>
              <span className="font-bold text-foreground text-xl">{stats.chars.toLocaleString()}</span>
            </div>
          </div>
          
          <label className="flex items-center gap-2 cursor-pointer bg-surface border border-border px-4 py-2 rounded-xl hover:bg-muted transition-colors">
            <input
              type="checkbox"
              checked={ignoreStopWords}
              onChange={(e) => setIgnoreStopWords(e.target.checked)}
              className="w-4 h-4 text-primary rounded border-border focus:ring-primary"
            />
            <span className="text-sm font-medium text-foreground">Ignore Stop Words</span>
          </label>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <label className="text-sm font-semibold text-foreground">Paste Content Here:</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-[500px] rounded-xl border border-border bg-surface p-4 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none transition-colors"
              placeholder="Paste your article or web content here to analyze its keyword density..."
            ></textarea>
            {text && (
              <div className="flex justify-end">
                <button
                  onClick={() => setText("")}
                  className="text-sm text-muted-foreground hover:text-destructive transition-colors"
                >
                  Clear Text
                </button>
              </div>
            )}
          </div>

          <div className="space-y-8">
            {/* 1 Word Phrases */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs">1</span>
                Top 1-Word Phrases
              </h3>
              <div className="rounded-xl border border-border overflow-hidden bg-surface">
                {stats.oneWord.length > 0 ? (
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 font-medium">Keyword</th>
                        <th className="px-4 py-3 font-medium text-right">Count</th>
                        <th className="px-4 py-3 font-medium text-right">Density</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {stats.oneWord.map((stat, i) => (
                        <tr key={i} className="hover:bg-muted/20">
                          <td className="px-4 py-2 font-medium text-foreground">{stat.phrase}</td>
                          <td className="px-4 py-2 text-right">{stat.count}</td>
                          <td className="px-4 py-2 text-right">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                              stat.density > 5 ? 'bg-destructive/10 text-destructive' :
                              stat.density > 2.5 ? 'bg-warning/10 text-warning' :
                              'bg-success/10 text-success'
                            }`}>
                              {stat.density.toFixed(2)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-4 text-center text-sm text-muted-foreground">Not enough text to analyze.</div>
                )}
              </div>
            </div>

            {/* 2 Word Phrases */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs">2</span>
                Top 2-Word Phrases
              </h3>
              <div className="rounded-xl border border-border overflow-hidden bg-surface">
                {stats.twoWord.length > 0 ? (
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 font-medium">Keyword Phrase</th>
                        <th className="px-4 py-3 font-medium text-right">Count</th>
                        <th className="px-4 py-3 font-medium text-right">Density</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {stats.twoWord.map((stat, i) => (
                        <tr key={i} className="hover:bg-muted/20">
                          <td className="px-4 py-2 font-medium text-foreground">{stat.phrase}</td>
                          <td className="px-4 py-2 text-right">{stat.count}</td>
                          <td className="px-4 py-2 text-right text-muted-foreground">{stat.density.toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-4 text-center text-sm text-muted-foreground">Not enough text to analyze.</div>
                )}
              </div>
            </div>

            {/* 3 Word Phrases */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs">3</span>
                Top 3-Word Phrases
              </h3>
              <div className="rounded-xl border border-border overflow-hidden bg-surface">
                {stats.threeWord.length > 0 ? (
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 font-medium">Keyword Phrase</th>
                        <th className="px-4 py-3 font-medium text-right">Count</th>
                        <th className="px-4 py-3 font-medium text-right">Density</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {stats.threeWord.map((stat, i) => (
                        <tr key={i} className="hover:bg-muted/20">
                          <td className="px-4 py-2 font-medium text-foreground">{stat.phrase}</td>
                          <td className="px-4 py-2 text-right">{stat.count}</td>
                          <td className="px-4 py-2 text-right text-muted-foreground">{stat.density.toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-4 text-center text-sm text-muted-foreground">Not enough text to analyze.</div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
