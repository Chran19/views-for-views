import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PPF Calculator - Public Provident Fund Maturity Value | Kaizer",
  description: "Calculate your Public Provident Fund (PPF) maturity value, interest earned, and yearly balances over 15+ years. Plan your tax-free retirement corpus.",
  keywords: [
    "ppf calculator",
    "public provident fund",
    "retirement calculator",
    "tax saving",
    "ppf interest rate"
  ],
  alternates: {
    canonical: "https://kaizer.page/ppf-calculator",
  },
  openGraph: {
    title: "PPF Calculator - Public Provident Fund Maturity Value | Kaizer",
    description: "Calculate your Public Provident Fund (PPF) maturity value, interest earned, and yearly balances over 15+ years. Plan your tax-free retirement corpus.",
    url: "https://kaizer.page/ppf-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "PPF Calculator - Public Provident Fund Maturity Value | Kaizer",
    description: "Calculate your Public Provident Fund (PPF) maturity value, interest earned, and yearly balances over 15+ years. Plan your tax-free retirement corpus.",
  }
};

export default function PpfCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "PPF Calculator",
    "url": "https://kaizer.page/ppf-calculator",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "All",
    "description": "Calculate your Public Provident Fund (PPF) maturity value, interest earned, and yearly balances over 15+ years. Plan your tax-free retirement corpus.",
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
