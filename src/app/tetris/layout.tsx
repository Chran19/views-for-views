import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tetris - Free Online Tool",
  description: "The classic falling block puzzle game. Clear lines, score points, and survive as the speed increases. Features Ghost Pieces and Hold queue.",
  keywords: ["tetris","puzzle","blocks","game","arcade"],
  alternates: {
    canonical: "https://kaizer.page/tetris",
  },
  openGraph: {
    title: "Tetris - Free Online Tool",
    description: "The classic falling block puzzle game. Clear lines, score points, and survive as the speed increases. Features Ghost Pieces and Hold queue.",
    url: "https://kaizer.page/tetris",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tetris - Free Online Tool",
    description: "The classic falling block puzzle game. Clear lines, score points, and survive as the speed increases. Features Ghost Pieces and Hold queue.",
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
  "name": "Tetris",
  "url": "https://kaizer.page/tetris",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "The classic falling block puzzle game. Clear lines, score points, and survive as the speed increases. Features Ghost Pieces and Hold queue.",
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
