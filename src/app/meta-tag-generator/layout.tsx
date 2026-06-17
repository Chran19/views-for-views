import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meta Tag Generator - Create SEO HTML Tags Online | Kaizer",
  description: "Free online Meta Tag Generator. Instantly generate standard HTML meta tags and Open Graph (OG) tags to improve your website's SEO and social media sharing.",
  keywords: [
    "meta tag generator",
    "seo tag creator",
    "open graph generator",
    "html meta tags",
    "generate seo tags online",
    "website meta tags"
  ],
  alternates: {
    canonical: "https://kaizer.page/meta-tag-generator",
  },
  openGraph: {
    title: "Meta Tag Generator - Create SEO HTML Tags Online | Kaizer",
    description: "Free online Meta Tag Generator. Instantly generate standard HTML meta tags and Open Graph (OG) tags to improve your website's SEO and social media sharing.",
    url: "https://kaizer.page/meta-tag-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Meta Tag Generator - Create SEO HTML Tags Online | Kaizer",
    description: "Free online Meta Tag Generator. Instantly generate standard HTML meta tags and Open Graph (OG) tags to improve your website's SEO and social media sharing.",
  }
};

export default function MetaTagGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Meta Tag Generator",
    "url": "https://kaizer.page/meta-tag-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online Meta Tag Generator. Instantly generate standard HTML meta tags and Open Graph (OG) tags to improve your website's SEO and social media sharing.",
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
