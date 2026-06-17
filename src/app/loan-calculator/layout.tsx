import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Loan Calculator - Free Auto & Personal Loan Tool | Kaizer",
  description: "Calculate loan payments, total interest, and see exactly how much your loan will cost you over time. Good for auto and personal loans.",
  keywords: ["loan calculator", "auto loan calculator", "personal loan calculator", "interest calculator"],
  alternates: {
    canonical: "https://kaizer.page/loan-calculator",
  },
  openGraph: {
    title: "Loan Calculator - Free Auto & Personal Loan Tool | Kaizer",
    description: "Calculate loan payments, total interest, and see exactly how much your loan will cost you over time. Good for auto and personal loans.",
    url: "https://kaizer.page/loan-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Loan Calculator - Free Auto & Personal Loan Tool | Kaizer",
    description: "Calculate loan payments, total interest, and see exactly how much your loan will cost you over time. Good for auto and personal loans.",
  }
};

export default function LoanCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Loan Calculator",
    "url": "https://kaizer.page/loan-calculator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Calculate loan payments, total interest, and see exactly how much your loan will cost you over time. Good for auto and personal loans.",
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
