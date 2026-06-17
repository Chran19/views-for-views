import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Zodiac Compatibility Test - Astrological Love Match | Kaizer",
  description: "Free online zodiac compatibility calculator. Select your star sign and your partner's sign to instantly discover your astrological love score and relationship dynamic.",
  keywords: [
    "zodiac compatibility",
    "astrology love match",
    "star sign calculator",
    "horoscope compatibility",
    "relationship astrology"
  ],
  alternates: {
    canonical: "https://kaizer.page/zodiac-compatibility",
  },
  openGraph: {
    title: "Zodiac Compatibility Test - Astrological Love Match | Kaizer",
    description: "Free online zodiac compatibility calculator. Select your star sign and your partner's sign to instantly discover your astrological love score and relationship dynamic.",
    url: "https://kaizer.page/zodiac-compatibility",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zodiac Compatibility Test - Astrological Love Match | Kaizer",
    description: "Free online zodiac compatibility calculator. Select your star sign and your partner's sign to instantly discover your astrological love score and relationship dynamic.",
  }
};

export default function ZodiacLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Zodiac Compatibility Test",
    "url": "https://kaizer.page/zodiac-compatibility",
    "applicationCategory": "EntertainmentApplication",
    "operatingSystem": "All",
    "description": "Free online zodiac compatibility calculator. Select your star sign and your partner's sign to instantly discover your astrological love score and relationship dynamic.",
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
