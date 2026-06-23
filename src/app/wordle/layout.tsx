import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wordle Clone - Free Online Tool",
  description: "A premium daily word puzzle game with unlimited modes and semantic hints.",
  keywords: ["game","wordle","puzzle","words","daily"],
  alternates: {
    canonical: "https://kaizer.page/wordle",
  },
  openGraph: {
    title: "Wordle Clone - Free Online Tool",
    description: "A premium daily word puzzle game with unlimited modes and semantic hints.",
    url: "https://kaizer.page/wordle",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Wordle Clone - Free Online Tool",
    description: "A premium daily word puzzle game with unlimited modes and semantic hints.",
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
  "name": "Wordle Clone",
  "url": "https://kaizer.page/wordle",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "A premium daily word puzzle game with unlimited modes and semantic hints.",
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
