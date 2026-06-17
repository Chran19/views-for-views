import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EMI Calculator - Calculate Home, Car & Personal Loan EMIs",
  description: "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Visualize principal vs interest breakdowns.",
  keywords: [
    "emi calculator",
    "loan calculator",
    "mortgage calculator",
    "home loan emi",
    "personal loan emi"
  ],
  alternates: {
    canonical: "https://toolpilot.site/emi-calculator",
  },
  openGraph: {
    title: "EMI Calculator - Calculate Home, Car & Personal Loan EMIs",
    description: "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Visualize principal vs interest breakdowns.",
    url: "https://toolpilot.site/emi-calculator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "EMI Calculator - Calculate Home, Car & Personal Loan EMIs",
    description: "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Visualize principal vs interest breakdowns.",
  }
};

export default function EmiCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "EMI Calculator",
    "url": "https://toolpilot.site/emi-calculator",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "All",
    "description": "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Visualize principal vs interest breakdowns.",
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
