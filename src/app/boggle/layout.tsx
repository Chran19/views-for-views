import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word Grid Game - Free Online Tool",
  description: "Find as many words as you can in the grid of adjacent letters before the timer runs out.",
  keywords: ["boggle","word","grid","search","puzzle","game"],
  alternates: {
    canonical: "https://kaizer.page/boggle",
  },
  openGraph: {
    title: "Word Grid Game - Free Online Tool",
    description: "Find as many words as you can in the grid of adjacent letters before the timer runs out.",
    url: "https://kaizer.page/boggle",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Word Grid Game - Free Online Tool",
    description: "Find as many words as you can in the grid of adjacent letters before the timer runs out.",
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
  "name": "Word Grid Game",
  "url": "https://kaizer.page/boggle",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Find as many words as you can in the grid of adjacent letters before the timer runs out.",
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
