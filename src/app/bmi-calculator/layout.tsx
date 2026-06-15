import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BMI Calculator - Free Online Tool",
  description: "Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range. Free, no signup required.",
  keywords: [
    "bmi calculator",
    "body mass index",
    "weight calculator",
    "health calculator",
    "bmi chart",
  ],
  alternates: {
    canonical: "https://toolpilot.site/bmi-calculator",
  },
  openGraph: {
    title: "BMI Calculator - Free Online Tool",
    description: "Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range. Free, no signup required.",
    url: "https://toolpilot.site/bmi-calculator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "BMI Calculator - Free Online Tool",
    description: "Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range. Free, no signup required.",
  }
};

export default function BmiCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "BMI Calculator",
    "url": "https://toolpilot.site/bmi-calculator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range. Free, no signup required.",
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
