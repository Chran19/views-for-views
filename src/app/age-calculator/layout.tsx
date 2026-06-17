import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Age Calculator - Free Online Tool | Kaizer",
  description: "Calculate your exact age in years, months, and days. Find your next birthday countdown, day of birth, and zodiac sign. Free, no signup required.",
  keywords: [
    "age calculator",
    "birthday calculator",
    "how old am i",
    "date of birth calculator",
  ],
  alternates: {
    canonical: "https://kaizer.page/age-calculator",
  },
  openGraph: {
    title: "Age Calculator - Free Online Tool | Kaizer",
    description: "Calculate your exact age in years, months, and days. Find your next birthday countdown, day of birth, and zodiac sign. Free, no signup required.",
    url: "https://kaizer.page/age-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Age Calculator - Free Online Tool | Kaizer",
    description: "Calculate your exact age in years, months, and days. Find your next birthday countdown, day of birth, and zodiac sign. Free, no signup required.",
  }
};

export default function AgeCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Age Calculator",
    "url": "https://kaizer.page/age-calculator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Calculate your exact age in years, months, and days. Find your next birthday countdown, day of birth, and zodiac sign. Free, no signup required.",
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
