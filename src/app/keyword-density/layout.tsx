import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Keyword Density Analyzer - Free SEO Tool",
  description: "Analyze the keyword density of your text to optimize your content for search engines. Find 1-word, 2-word, and 3-word phrase frequencies instantly.",
  keywords: [
    "keyword density",
    "seo analyzer",
    "keyword frequency",
    "seo optimization",
    "content analysis"
  ],
  alternates: {
    canonical: "https://toolpilot.site/keyword-density",
  },
  openGraph: {
    title: "Keyword Density Analyzer - Free SEO Tool",
    description: "Analyze the keyword density of your text to optimize your content for search engines. Find 1-word, 2-word, and 3-word phrase frequencies instantly.",
    url: "https://toolpilot.site/keyword-density",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Keyword Density Analyzer - Free SEO Tool",
    description: "Analyze the keyword density of your text to optimize your content for search engines. Find 1-word, 2-word, and 3-word phrase frequencies instantly.",
  }
};

export default function KeywordDensityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Keyword Density Analyzer",
    "url": "https://toolpilot.site/keyword-density",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Analyze the keyword density of your text to optimize your content for search engines. Find 1-word, 2-word, and 3-word phrase frequencies instantly.",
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
