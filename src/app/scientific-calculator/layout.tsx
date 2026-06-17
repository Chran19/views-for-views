import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scientific Calculator - Free Online Math Tool | Kaizer",
  description: "A free online scientific calculator with advanced mathematical functions including trigonometry, logarithms, and exponents.",
  keywords: ["scientific calculator", "math calculator", "trigonometry calculator", "advanced calculator"],
  alternates: {
    canonical: "https://kaizer.page/scientific-calculator",
  },
  openGraph: {
    title: "Scientific Calculator - Free Online Math Tool | Kaizer",
    description: "A free online scientific calculator with advanced mathematical functions including trigonometry, logarithms, and exponents.",
    url: "https://kaizer.page/scientific-calculator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Scientific Calculator - Free Online Math Tool | Kaizer",
    description: "A free online scientific calculator with advanced mathematical functions including trigonometry, logarithms, and exponents.",
  }
};

export default function ScientificCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Scientific Calculator",
    "url": "https://kaizer.page/scientific-calculator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "A free online scientific calculator with advanced mathematical functions including trigonometry, logarithms, and exponents.",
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
