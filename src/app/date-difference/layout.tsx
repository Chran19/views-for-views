import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Date Difference Calculator - Calculate Days Between Dates",
  description: "Free online date difference calculator. Find out exactly how many years, months, and days are between two dates. Fast, private, and easy to use.",
  keywords: [
    "date difference calculator",
    "days between dates",
    "calculate days",
    "time between two dates",
    "duration calculator",
    "years months days calculator"
  ],
  alternates: {
    canonical: "https://toolpilot.site/date-difference",
  },
  openGraph: {
    title: "Date Difference Calculator - Calculate Days Between Dates",
    description: "Free online date difference calculator. Find out exactly how many years, months, and days are between two dates. Fast, private, and easy to use.",
    url: "https://toolpilot.site/date-difference",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Date Difference Calculator - Calculate Days Between Dates",
    description: "Free online date difference calculator. Find out exactly how many years, months, and days are between two dates. Fast, private, and easy to use.",
  }
};

export default function DateDifferenceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Date Difference Calculator",
    "url": "https://toolpilot.site/date-difference",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Free online date difference calculator. Find out exactly how many years, months, and days are between two dates. Fast, private, and easy to use.",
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
