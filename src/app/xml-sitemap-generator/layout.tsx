import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "XML Sitemap Generator - Create Sitemaps Free Online",
  description: "Create an XML sitemap for your website instantly from a list of URLs. Help search engines discover and index your pages faster.",
  keywords: [
    "xml sitemap",
    "sitemap generator",
    "website indexing",
    "seo tools",
    "create sitemap"
  ],
  alternates: {
    canonical: "https://toolpilot.site/xml-sitemap-generator",
  },
  openGraph: {
    title: "XML Sitemap Generator - Create Sitemaps Free Online",
    description: "Create an XML sitemap for your website instantly from a list of URLs. Help search engines discover and index your pages faster.",
    url: "https://toolpilot.site/xml-sitemap-generator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "XML Sitemap Generator - Create Sitemaps Free Online",
    description: "Create an XML sitemap for your website instantly from a list of URLs. Help search engines discover and index your pages faster.",
  }
};

export default function XmlSitemapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "XML Sitemap Generator",
    "url": "https://toolpilot.site/xml-sitemap-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Create an XML sitemap for your website instantly from a list of URLs. Help search engines discover and index your pages faster.",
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
