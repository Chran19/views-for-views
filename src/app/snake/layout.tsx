import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Snake Game - Free Online Tool",
  description: "Play the classic arcade game with a modern twist. Enjoy multiple game modes, power-ups, difficulties, and custom cosmetics.",
  keywords: ["snake","game","arcade","retro","classic"],
  alternates: {
    canonical: "https://kaizer.page/snake",
  },
  openGraph: {
    title: "Snake Game - Free Online Tool",
    description: "Play the classic arcade game with a modern twist. Enjoy multiple game modes, power-ups, difficulties, and custom cosmetics.",
    url: "https://kaizer.page/snake",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Snake Game - Free Online Tool",
    description: "Play the classic arcade game with a modern twist. Enjoy multiple game modes, power-ups, difficulties, and custom cosmetics.",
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
  "name": "Snake Game",
  "url": "https://kaizer.page/snake",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Play the classic arcade game with a modern twist. Enjoy multiple game modes, power-ups, difficulties, and custom cosmetics.",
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
