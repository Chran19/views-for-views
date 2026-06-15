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
        "Type or paste your text into the text area below.",
        "View real-time word, character, sentence, and paragraph counts.",
        "Check the estimated reading and speaking times.",
        "Use the clear button to reset and start over.",
      ]}
      features={[
        "Real-time word counting",
        "Character count with and without spaces",
        "Sentence and paragraph counting",
        "Reading time estimation (225 wpm)",
        "Speaking time estimation (150 wpm)",
        "Works completely offline",
        "No data sent to any server",
        "Mobile-friendly interface",
      ]}
      faqs={[
        {
          question: "How does the word counter work?",
          answer:
            "The word counter splits your text by whitespace to count words. Characters are counted individually, sentences are split by period, exclamation, and question marks, and paragraphs are separated by blank lines.",
        },
        {
          question: "Is my text stored or sent anywhere?",
          answer:
            "No. All processing happens entirely in your browser. Your text never leaves your device.",
        },
        {
          question: "How is reading time calculated?",
          answer:
            "Reading time is calculated based on an average reading speed of 225 words per minute, which is the standard for adult readers.",
        },
        {
          question: "Can I use this for essays and assignments?",
          answer:
            "Yes! This tool is perfect for checking word counts for essays, blog posts, social media content, and any other writing.",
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
