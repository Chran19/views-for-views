import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "UUID Generator - Free Online Tool",
  description: "Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs and copy them with one click. Free, no signup required.",
  keywords: ["uuid generator", "guid generator", "random uuid", "unique id generator"],
  alternates: {
    canonical: "https://toolpilot.site/uuid-generator",
  },
  openGraph: {
    title: "UUID Generator - Free Online Tool",
    description: "Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs and copy them with one click. Free, no signup required.",
    url: "https://toolpilot.site/uuid-generator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "UUID Generator - Free Online Tool",
    description: "Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs and copy them with one click. Free, no signup required.",
  }
};

export default function UuidGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "UUID Generator",
    "url": "https://toolpilot.site/uuid-generator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Generate random UUID v4 identifiers instantly. Bulk generate up to 100 UUIDs and copy them with one click. Free, no signup required.",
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
