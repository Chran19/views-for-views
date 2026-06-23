import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SpellBee - Free Online Tool",
  description: "Make as many words as possible from 7 letters in a honeycomb grid.",
  keywords: ["game","spelling","bee","words","honeycomb"],
  alternates: {
    canonical: "https://kaizer.page/spellbee",
  },
  openGraph: {
    title: "SpellBee - Free Online Tool",
    description: "Make as many words as possible from 7 letters in a honeycomb grid.",
    url: "https://kaizer.page/spellbee",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "SpellBee - Free Online Tool",
    description: "Make as many words as possible from 7 letters in a honeycomb grid.",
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
  "name": "SpellBee",
  "url": "https://kaizer.page/spellbee",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Make as many words as possible from 7 letters in a honeycomb grid.",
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
