import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compound Interest Calculator - Visualize Your Wealth Growth | Kaizer",
  description: "Calculate how your money grows over time with the power of compound interest. Factor in regular contributions and compounding frequencies.",
  keywords: [
    "compound interest",
    "interest calculator",
    "savings calculator",
    "wealth planner",
    "finance"
  ],
  alternates: {
    canonical: "https://kaizer.page/compound-interest",
  },
  openGraph: {
    title: "Compound Interest Calculator - Visualize Your Wealth Growth | Kaizer",
    description: "Calculate how your money grows over time with the power of compound interest. Factor in regular contributions and compounding frequencies.",
    url: "https://kaizer.page/compound-interest",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compound Interest Calculator - Visualize Your Wealth Growth | Kaizer",
    description: "Calculate how your money grows over time with the power of compound interest. Factor in regular contributions and compounding frequencies.",
  }
};

export default function CompoundInterestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Compound Interest Calculator",
    "url": "https://kaizer.page/compound-interest",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "All",
    "description": "Calculate how your money grows over time with the power of compound interest. Factor in regular contributions and compounding frequencies.",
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
