"use client";

import { useState } from "react";
import ToolLayout from "@/components/ToolLayout";
import type { Metadata } from "next";

export default function WordCounterPage() {
  const [text, setText] = useState("");

  const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const sentences =
    text.trim() === "" ? 0 : text.split(/[.!?]+/).filter((s) => s.trim()).length;
  const paragraphs =
    text.trim() === ""
      ? 0
      : text.split(/\n\n+/).filter((p) => p.trim()).length;
  const readingTime = Math.ceil(words / 225);
  const speakingTime = Math.ceil(words / 150);

  // Keyword Density
  const getKeywordDensity = () => {
    if (text.trim() === "") return [];
    const stopWords = new Set(["the", "and", "a", "an", "in", "to", "of", "is", "it", "that", "on", "for", "with", "as", "was", "at", "by", "this", "but", "from"]);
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
      .slice(0, 5)
      .map(([word, count]) => ({
        word,
        count,
        percentage: ((count / validWordsCount) * 100).toFixed(1)
      }));
  };

  const topKeywords = getKeywordDensity();

  const stats = [
    { label: "Words", value: words, color: "text-primary" },
    { label: "Characters", value: characters, color: "text-accent" },
    {
      label: "No Spaces",
      value: charactersNoSpaces,
      color: "text-success",
    },
    { label: "Sentences", value: sentences, color: "text-warning" },
    { label: "Paragraphs", value: paragraphs, color: "text-danger" },
    {
      label: "Reading Time",
      value: `${readingTime} min`,
      color: "text-primary",
    },
    {
      label: "Speaking Time",
      value: `${speakingTime} min`,
      color: "text-accent",
    },
  ];

  return (
    <ToolLayout
      title="Word Counter"
      description="Count words, characters, sentences, and paragraphs instantly. Get reading time and speaking time estimates for your text."
      slug="word-counter"
      howToUse={[
        "Type or paste your text directly into the main text area below.",
        "View real-time word, character, sentence, and paragraph counts updated instantly as you type.",
        "Check the estimated reading time (based on 225 words per minute) to see how long it takes to read your article.",
        "Check the speaking time (based on 150 words per minute) which is perfect for speech writing or presentations.",
        "Use the Keyword Density tool automatically generated at the bottom to optimize your SEO content.",
        "Click the clear button to instantly reset all metrics and start a new document.",
      ]}
      features={[
        "Real-time word counting without any delay or page reloads",
        "Character count with and without spaces for strict social media limits (X/Twitter, LinkedIn)",
        "Sentence and paragraph counting for readability analysis",
        "Accurate Reading time estimation (225 wpm average adult speed)",
        "Speaking time estimation (150 wpm average presentation speed)",
        "Built-in Keyword Density analyzer to help you avoid keyword stuffing",
        "Works completely offline - no internet connection required after loading",
        "100% Privacy - your text is processed in your browser and never sent to any server",
        "Mobile-friendly interface that works perfectly on iOS and Android devices",
      ]}
      faqs={[
        {
          question: "Does word count matter for SEO?",
          answer:
            "While Google has stated that word count is not a direct ranking factor, comprehensive, high-quality content tends to rank better. The ideal word count depends on user intent; if a topic requires 2,000 words to be fully answered, longer is better. If it can be answered in 300 words, don't pad it with fluff.",
        },
        {
          question: "How does the word counter work?",
          answer:
            "Our word counter uses advanced JavaScript algorithms to split your text by whitespace and punctuation to count words. Characters are counted individually, sentences are detected by periods, exclamation, and question marks, and paragraphs are separated by blank lines.",
        },
        {
          question: "Is my text stored or sent anywhere?",
          answer:
            "Absolutely not. All text processing happens entirely within your local browser. Your data never leaves your device, ensuring complete privacy for sensitive documents or proprietary content.",
        },
        {
          question: "How is reading time calculated?",
          answer:
            "Reading time is calculated based on the widely accepted average reading speed of 225 words per minute for adult readers. Speaking time uses a slower metric of 150 words per minute to account for pauses and articulation.",
        },
        {
          question: "Can I use this for essays and assignments?",
          answer:
            "Yes! This tool is perfect for students checking essay word counts, bloggers optimizing SEO content, authors tracking manuscript progress, and social media managers checking character limits.",
        },
        {
          question: "What is keyword density?",
          answer:
            "Keyword density is the percentage of times a specific word appears in your text compared to the total word count. It helps SEO professionals ensure they are targeting the right terms without engaging in spammy 'keyword stuffing'.",
        },
      ]}
    >
      {/* Stats Grid */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-surface p-3 text-center"
          >
            <div className={`text-2xl font-bold ${stat.color}`}>
              {stat.value}
            </div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Text Area */}
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here..."
          className="min-h-[300px] w-full resize-y rounded-xl border border-input-border bg-input p-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          id="word-counter-input"
          aria-label="Text input for word counting"
        />
        {text.length > 0 && (
          <button
            onClick={() => setText("")}
            className="absolute right-3 top-3 rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-border hover:text-foreground"
          >
            Clear
          </button>
        )}
      </div>

      {/* Keyword Density */}
      {topKeywords.length > 0 && (
        <div className="mt-6 rounded-xl border border-border bg-surface p-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Top Keywords</h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {topKeywords.map((kw, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2">
                <span className="font-medium text-foreground">{kw.word}</span>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <span>{kw.count}x</span>
                  <span className="text-primary">{kw.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </ToolLayout>
  );
}
