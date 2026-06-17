import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Schema Markup Generator - Create JSON-LD Free | Kaizer",
  description: "Create JSON-LD schema markup for your website to get rich snippets in Google search results. Supports Article, Organization, and FAQ schemas.",
  keywords: [
    "schema markup",
    "json-ld generator",
    "rich snippets",
    "structured data",
    "seo schema generator"
  ],
  alternates: {
    canonical: "https://kaizer.page/schema-markup-generator",
  },
  openGraph: {
    title: "Schema Markup Generator - Create JSON-LD Free | Kaizer",
    description: "Create JSON-LD schema markup for your website to get rich snippets in Google search results. Supports Article, Organization, and FAQ schemas.",
    url: "https://kaizer.page/schema-markup-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Schema Markup Generator - Create JSON-LD Free | Kaizer",
    description: "Create JSON-LD schema markup for your website to get rich snippets in Google search results. Supports Article, Organization, and FAQ schemas.",
  }
};

export default function SchemaMarkupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Schema Markup Generator",
    "url": "https://kaizer.page/schema-markup-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Create JSON-LD schema markup for your website to get rich snippets in Google search results. Supports Article, Organization, and FAQ schemas.",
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
