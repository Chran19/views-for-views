import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pong - Free Online Tool",
  description: "Classic 2D retro table tennis game. Play against the AI and try to score by hitting the ball past their paddle.",
  keywords: ["pong","tennis","retro","arcade","game"],
  alternates: {
    canonical: "https://kaizer.page/pong",
  },
  openGraph: {
    title: "Pong - Free Online Tool",
    description: "Classic 2D retro table tennis game. Play against the AI and try to score by hitting the ball past their paddle.",
    url: "https://kaizer.page/pong",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pong - Free Online Tool",
    description: "Classic 2D retro table tennis game. Play against the AI and try to score by hitting the ball past their paddle.",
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
  "name": "Pong",
  "url": "https://kaizer.page/pong",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Classic 2D retro table tennis game. Play against the AI and try to score by hitting the ball past their paddle.",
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
