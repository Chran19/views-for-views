import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EMI Calculator - Free Online Loan EMI Tool",
  description: "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Free, no signup required.",
  keywords: ["emi calculator", "loan emi", "monthly installment", "mortgage calculator"],
  alternates: {
    canonical: "https://toolpilot.site/emi-calculator",
  },
  openGraph: {
    title: "EMI Calculator - Free Online Loan EMI Tool",
    description: "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Free, no signup required.",
    url: "https://toolpilot.site/emi-calculator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "EMI Calculator - Free Online Loan EMI Tool",
    description: "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Free, no signup required.",
  }
};

export default function EMICalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "EMI Calculator",
    "url": "https://toolpilot.site/emi-calculator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Calculate your Equated Monthly Installment (EMI) for home, car, or personal loans instantly. Free, no signup required.",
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
