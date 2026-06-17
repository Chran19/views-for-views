import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hreflang Tags Generator - Multilingual SEO Tool | Kaizer",
  description: "Generate hreflang tags to tell Google which language and regional URL it should serve to users. Free online international SEO tool.",
  keywords: [
    "hreflang",
    "language tags",
    "international seo",
    "seo generator",
    "hreflang tags generator"
  ],
  alternates: {
    canonical: "https://kaizer.page/hreflang-tags",
  },
  openGraph: {
    title: "Hreflang Tags Generator - Multilingual SEO Tool | Kaizer",
    description: "Generate hreflang tags to tell Google which language and regional URL it should serve to users. Free online international SEO tool.",
    url: "https://kaizer.page/hreflang-tags",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hreflang Tags Generator - Multilingual SEO Tool | Kaizer",
    description: "Generate hreflang tags to tell Google which language and regional URL it should serve to users. Free online international SEO tool.",
  }
};

export default function HreflangTagsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Hreflang Tags Generator",
    "url": "https://kaizer.page/hreflang-tags",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Generate hreflang tags to tell Google which language and regional URL it should serve to users. Free online international SEO tool.",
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
