import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Age Calculator - Free Online Tool",
  description: "Calculate your exact age in years, months, and days. Find your next birthday countdown, day of birth, and zodiac sign. Free, no signup required.",
  keywords: [
    "age calculator",
    "birthday calculator",
    "how old am i",
    "date of birth calculator",
  ],
  alternates: {
    canonical: "https://toolpilot.site/age-calculator",
  },
  openGraph: {
    title: "Age Calculator - Free Online Tool",
    description: "Calculate your exact age in years, months, and days. Find your next birthday countdown, day of birth, and zodiac sign. Free, no signup required.",
    url: "https://toolpilot.site/age-calculator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Age Calculator - Free Online Tool",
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
    "url": "https://toolpilot.site/age-calculator",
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
