import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Space Invaders - Free Online Tool",
  description: "Defend the earth from an alien invasion! Shoot down the descending aliens before they reach the ground.",
  keywords: ["space","invaders","alien","shooter","arcade","game"],
  alternates: {
    canonical: "https://kaizer.page/space-invaders",
  },
  openGraph: {
    title: "Space Invaders - Free Online Tool",
    description: "Defend the earth from an alien invasion! Shoot down the descending aliens before they reach the ground.",
    url: "https://kaizer.page/space-invaders",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Space Invaders - Free Online Tool",
    description: "Defend the earth from an alien invasion! Shoot down the descending aliens before they reach the ground.",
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
  "name": "Space Invaders",
  "url": "https://kaizer.page/space-invaders",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Defend the earth from an alien invasion! Shoot down the descending aliens before they reach the ground.",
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
