import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Love Calculator - Check Your Name Compatibility",
  description: "Free online love calculator. Enter two names to instantly test your compatibility and get a fun relationship percentage score.",
  keywords: [
    "love calculator",
    "name compatibility test",
    "love tester",
    "relationship calculator",
    "crush calculator"
  ],
  alternates: {
    canonical: "https://toolpilot.site/love-calculator",
  },
  openGraph: {
    title: "Love Calculator - Check Your Name Compatibility",
    description: "Free online love calculator. Enter two names to instantly test your compatibility and get a fun relationship percentage score.",
    url: "https://toolpilot.site/love-calculator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Love Calculator - Check Your Name Compatibility",
    description: "Free online love calculator. Enter two names to instantly test your compatibility and get a fun relationship percentage score.",
  }
};

export default function LoveCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Love Calculator",
    "url": "https://toolpilot.site/love-calculator",
    "applicationCategory": "EntertainmentApplication",
    "operatingSystem": "All",
    "description": "Free online love calculator. Enter two names to instantly test your compatibility and get a fun relationship percentage score.",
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
