import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Breakout - Free Online Tool",
  description: "Classic paddle and ball arcade game. Break all the bricks to clear the level and earn a high score.",
  keywords: ["breakout","arkanoid","brick","breaker","arcade","game"],
  alternates: {
    canonical: "https://kaizer.page/breakout",
  },
  openGraph: {
    title: "Breakout - Free Online Tool",
    description: "Classic paddle and ball arcade game. Break all the bricks to clear the level and earn a high score.",
    url: "https://kaizer.page/breakout",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Breakout - Free Online Tool",
    description: "Classic paddle and ball arcade game. Break all the bricks to clear the level and earn a high score.",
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
  "name": "Breakout",
  "url": "https://kaizer.page/breakout",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Classic paddle and ball arcade game. Break all the bricks to clear the level and earn a high score.",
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
