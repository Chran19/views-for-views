import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Random Number Generator - Free Online Tool",
  description: "Generate random numbers instantly. Set your minimum and maximum limits, pick multiple numbers at once, and optionally prevent duplicates.",
  keywords: ["random number generator", "rng", "random picker", "generate random numbers", "random digit"],
  alternates: {
    canonical: "https://toolpilot.site/random-number",
  },
  openGraph: {
    title: "Random Number Generator - Free Online Tool",
    description: "Generate random numbers instantly. Set your minimum and maximum limits, pick multiple numbers at once, and optionally prevent duplicates.",
    url: "https://toolpilot.site/random-number",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Random Number Generator - Free Online Tool",
    description: "Generate random numbers instantly. Set your minimum and maximum limits, pick multiple numbers at once, and optionally prevent duplicates.",
  }
};

export default function RandomNumberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Random Number Generator",
    "url": "https://toolpilot.site/random-number",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Generate random numbers instantly. Set your minimum and maximum limits, pick multiple numbers at once, and optionally prevent duplicates.",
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
