import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SIP Calculator - Systematic Investment Plan Returns",
  description: "Calculate compound interest and wealth accumulation over time for your Systematic Investment Plans (SIP). Plan your financial future visually.",
  keywords: [
    "sip calculator",
    "investment calculator",
    "compound interest",
    "mutual fund calculator",
    "wealth planner"
  ],
  alternates: {
    canonical: "https://toolpilot.site/sip-calculator",
  },
  openGraph: {
    title: "SIP Calculator - Systematic Investment Plan Returns",
    description: "Calculate compound interest and wealth accumulation over time for your Systematic Investment Plans (SIP). Plan your financial future visually.",
    url: "https://toolpilot.site/sip-calculator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "SIP Calculator - Systematic Investment Plan Returns",
    description: "Calculate compound interest and wealth accumulation over time for your Systematic Investment Plans (SIP). Plan your financial future visually.",
  }
};

export default function SipCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "SIP Calculator",
    "url": "https://toolpilot.site/sip-calculator",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "All",
    "description": "Calculate compound interest and wealth accumulation over time for your Systematic Investment Plans (SIP). Plan your financial future visually.",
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
