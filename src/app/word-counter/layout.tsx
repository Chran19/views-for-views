import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word Counter - Free Online Tool",
  description:
    "Count words, characters, sentences, and paragraphs instantly online. Get reading time and speaking time estimates. Free, no signup required.",
  keywords: [
    "word counter",
    "character counter",
    "text counter",
    "word count online",
    "letter count",
  ],
};

export default function WordCounterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
