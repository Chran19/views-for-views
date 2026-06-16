import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compound Interest Calculator - Investment Growth Tool",
  description: "Calculate how your money can grow over time with compound interest. See the magic of compounding on your investments.",
  keywords: ["compound interest calculator", "investment calculator", "apy calculator", "savings calculator"],
  alternates: {
    canonical: "https://toolpilot.site/compound-interest-calculator",
  },
  openGraph: {
    title: "Compound Interest Calculator - Investment Growth Tool",
    description: "Calculate how your money can grow over time with compound interest. See the magic of compounding on your investments.",
    url: "https://toolpilot.site/compound-interest-calculator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compound Interest Calculator - Investment Growth Tool",
    description: "Calculate how your money can grow over time with compound interest. See the magic of compounding on your investments.",
  }
};

export default function CompoundInterestCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Compound Interest Calculator",
    "url": "https://toolpilot.site/compound-interest-calculator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Calculate how your money can grow over time with compound interest. See the magic of compounding on your investments.",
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
