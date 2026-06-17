import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Open Graph Generator - Create Social Media OG Meta Tags | Kaizer",
  description: "Generate Open Graph (OG) meta tags to make your shared links look perfect on Facebook, Twitter, and LinkedIn. Free OG tag builder.",
  keywords: [
    "open graph",
    "og tags",
    "social media tags",
    "meta tag generator",
    "twitter card generator"
  ],
  alternates: {
    canonical: "https://kaizer.page/open-graph-generator",
  },
  openGraph: {
    title: "Open Graph Generator - Create Social Media OG Meta Tags | Kaizer",
    description: "Generate Open Graph (OG) meta tags to make your shared links look perfect on Facebook, Twitter, and LinkedIn. Free OG tag builder.",
    url: "https://kaizer.page/open-graph-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Open Graph Generator - Create Social Media OG Meta Tags | Kaizer",
    description: "Generate Open Graph (OG) meta tags to make your shared links look perfect on Facebook, Twitter, and LinkedIn. Free OG tag builder.",
  }
};

export default function OpenGraphLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Open Graph Tag Generator",
    "url": "https://kaizer.page/open-graph-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Generate Open Graph (OG) meta tags to make your shared links look perfect on Facebook, Twitter, and LinkedIn. Free OG tag builder.",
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
