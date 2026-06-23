import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "2048 Game - Free Online Tool",
  description: "Play the addictive 2048 sliding puzzle game online. Merge tiles to reach 2048 and beat your high score.",
  keywords: ["2048","puzzle game","sliding tile","math game"],
  alternates: {
    canonical: "https://kaizer.page/2048-game",
  },
  openGraph: {
    title: "2048 Game - Free Online Tool",
    description: "Play the addictive 2048 sliding puzzle game online. Merge tiles to reach 2048 and beat your high score.",
    url: "https://kaizer.page/2048-game",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "2048 Game - Free Online Tool",
    description: "Play the addictive 2048 sliding puzzle game online. Merge tiles to reach 2048 and beat your high score.",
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
  "name": "2048 Game",
  "url": "https://kaizer.page/2048-game",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Play the addictive 2048 sliding puzzle game online. Merge tiles to reach 2048 and beat your high score.",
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
