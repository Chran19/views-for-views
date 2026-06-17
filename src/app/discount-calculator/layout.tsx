import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discount Calculator - Find Sale Price & Savings | Kaizer",
  description: "Calculate the final price after a percentage discount and optionally apply tax. Find out exactly how much you're saving.",
  keywords: ["discount calculator", "percent off calculator", "sale price calculator", "markup calculator"],
  alternates: {
    canonical: "https://kaizer.page/discount-calculator",
  },
  openGraph: {
    title: "Discount Calculator - Find Sale Price & Savings | Kaizer",
    description: "Calculate the final price after a percentage discount and optionally apply tax. Find out exactly how much you're saving.",
    url: "https://kaizer.page/discount-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Discount Calculator - Find Sale Price & Savings | Kaizer",
    description: "Calculate the final price after a percentage discount and optionally apply tax. Find out exactly how much you're saving.",
  }
};

export default function DiscountCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Discount Calculator",
    "url": "https://kaizer.page/discount-calculator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Calculate the final price after a percentage discount and optionally apply tax. Find out exactly how much you're saving.",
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
