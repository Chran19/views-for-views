import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Percentage Calculator - Free Online Tool | Kaizer",
  description: "Calculate percentages easily — find X% of Y, percentage increase/decrease, and more. Free, no signup required.",
  keywords: ["percentage calculator", "percent calculator", "percentage increase", "discount calculator"],
  alternates: {
    canonical: "https://kaizer.page/percentage-calculator",
  },
  openGraph: {
    title: "Percentage Calculator - Free Online Tool | Kaizer",
    description: "Calculate percentages easily — find X% of Y, percentage increase/decrease, and more. Free, no signup required.",
    url: "https://kaizer.page/percentage-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Percentage Calculator - Free Online Tool | Kaizer",
    description: "Calculate percentages easily — find X% of Y, percentage increase/decrease, and more. Free, no signup required.",
  }
};

export default function PercentageCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Percentage Calculator",
    "url": "https://kaizer.page/percentage-calculator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Calculate percentages easily — find X% of Y, percentage increase/decrease, and more. Free, no signup required.",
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
