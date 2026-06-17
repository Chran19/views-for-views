import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Robots.txt Generator - Free SEO Tool | Kaizer",
  description: "Easily generate a robots.txt file to control how search engines crawl your website. Create perfectly formatted directives instantly.",
  keywords: [
    "robots txt generator",
    "robots generator",
    "search engine crawling",
    "seo tools",
    "generate robots txt"
  ],
  alternates: {
    canonical: "https://kaizer.page/robots-txt-generator",
  },
  openGraph: {
    title: "Robots.txt Generator - Free SEO Tool | Kaizer",
    description: "Easily generate a robots.txt file to control how search engines crawl your website. Create perfectly formatted directives instantly.",
    url: "https://kaizer.page/robots-txt-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Robots.txt Generator - Free SEO Tool | Kaizer",
    description: "Easily generate a robots.txt file to control how search engines crawl your website. Create perfectly formatted directives instantly.",
  }
};

export default function RobotsTxtLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Robots.txt Generator",
    "url": "https://kaizer.page/robots-txt-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Easily generate a robots.txt file to control how search engines crawl your website. Create perfectly formatted directives instantly.",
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
