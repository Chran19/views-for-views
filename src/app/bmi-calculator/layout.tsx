import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BMI Calculator - Free Online Tool | Kaizer",
  description: "Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range. Free, no signup required.",
  keywords: [
    "bmi calculator",
    "body mass index",
    "weight calculator",
    "health calculator",
    "bmi chart",
  ],
  alternates: {
    canonical: "https://kaizer.page/bmi-calculator",
  },
  openGraph: {
    title: "BMI Calculator - Free Online Tool | Kaizer",
    description: "Calculate your Body Mass Index (BMI) with metric or imperial units. Get your BMI category and healthy weight range. Free, no signup required.",
    url: "https://kaizer.page/bmi-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "BMI Calculator - Free Online Tool | Kaizer",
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
    "url": "https://kaizer.page/bmi-calculator",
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
