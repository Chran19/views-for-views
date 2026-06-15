import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text Diff Checker - Compare Text & Code Differences Online",
  description: "Free online text diff checker. Compare two text files, code snippets, or documents line-by-line or word-by-word instantly to find differences.",
  keywords: [
    "text diff checker",
    "compare text online",
    "diff tool",
    "code difference checker",
    "find differences in text",
    "file comparison tool online"
  ],
  alternates: {
    canonical: "https://toolpilot.site/text-diff-checker",
  },
  openGraph: {
    title: "Text Diff Checker - Compare Text & Code Differences Online",
    description: "Free online text diff checker. Compare two text files, code snippets, or documents line-by-line or word-by-word instantly to find differences.",
    url: "https://toolpilot.site/text-diff-checker",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Text Diff Checker - Compare Text & Code Differences Online",
    description: "Free online text diff checker. Compare two text files, code snippets, or documents line-by-line or word-by-word instantly to find differences.",
  }
};

export default function TextDiffCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Text Diff Checker",
    "url": "https://toolpilot.site/text-diff-checker",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Free online text diff checker. Compare two text files, code snippets, or documents line-by-line or word-by-word instantly to find differences.",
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
