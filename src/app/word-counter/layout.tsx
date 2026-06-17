import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word Counter - Free Online Tool | Kaizer",
  description: "Count words, characters, sentences, and paragraphs instantly online. Get reading time and speaking time estimates. Free, no signup required.",
  keywords: [
    "word counter",
    "character counter",
    "text counter",
    "word count online",
    "letter count",
  ],
  alternates: {
    canonical: "https://kaizer.page/word-counter",
  },
  openGraph: {
    title: "Word Counter - Free Online Tool | Kaizer",
    description: "Count words, characters, sentences, and paragraphs instantly online. Get reading time and speaking time estimates. Free, no signup required.",
    url: "https://kaizer.page/word-counter",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Word Counter - Free Online Tool | Kaizer",
    description: "Count words, characters, sentences, and paragraphs instantly online. Get reading time and speaking time estimates. Free, no signup required.",
  }
};

export default function WordCounterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Word Counter",
    "url": "https://kaizer.page/word-counter",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Count words, characters, sentences, and paragraphs instantly online. Get reading time and speaking time estimates. Free, no signup required.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
