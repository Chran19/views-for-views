import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Anagram Game - Free Online Tool",
  description: "Unscramble the letters to find the hidden word before time runs out.",
  keywords: ["anagram","word","scramble","puzzle","game"],
  alternates: {
    canonical: "https://kaizer.page/anagram",
  },
  openGraph: {
    title: "Anagram Game - Free Online Tool",
    description: "Unscramble the letters to find the hidden word before time runs out.",
    url: "https://kaizer.page/anagram",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anagram Game - Free Online Tool",
    description: "Unscramble the letters to find the hidden word before time runs out.",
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
  "name": "Anagram Game",
  "url": "https://kaizer.page/anagram",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Unscramble the letters to find the hidden word before time runs out.",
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
