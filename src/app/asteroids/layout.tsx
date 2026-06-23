import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Asteroids - Free Online Tool",
  description: "Navigate your ship through an asteroid field. Shoot and destroy rocks to survive.",
  keywords: ["asteroids","space","ship","shooter","arcade","game"],
  alternates: {
    canonical: "https://kaizer.page/asteroids",
  },
  openGraph: {
    title: "Asteroids - Free Online Tool",
    description: "Navigate your ship through an asteroid field. Shoot and destroy rocks to survive.",
    url: "https://kaizer.page/asteroids",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Asteroids - Free Online Tool",
    description: "Navigate your ship through an asteroid field. Shoot and destroy rocks to survive.",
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
  "name": "Asteroids",
  "url": "https://kaizer.page/asteroids",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Navigate your ship through an asteroid field. Shoot and destroy rocks to survive.",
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
