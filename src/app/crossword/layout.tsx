import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crossword Puzzle - Free Online Tool",
  description: "Solve a fun mini crossword puzzle right in your browser. Features a clean interactive grid.",
  keywords: ["crossword","puzzle","word","game"],
  alternates: {
    canonical: "https://kaizer.page/crossword",
  },
  openGraph: {
    title: "Crossword Puzzle - Free Online Tool",
    description: "Solve a fun mini crossword puzzle right in your browser. Features a clean interactive grid.",
    url: "https://kaizer.page/crossword",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crossword Puzzle - Free Online Tool",
    description: "Solve a fun mini crossword puzzle right in your browser. Features a clean interactive grid.",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Crossword Puzzle",
  "url": "https://kaizer.page/crossword",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Solve a fun mini crossword puzzle right in your browser. Features a clean interactive grid.",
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
