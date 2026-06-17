import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "UTM Link Builder - Create Tracking URLs for Google Analytics | Kaizer",
  description: "Generate properly formatted UTM tracking links for your Google Analytics campaigns. Free, fast, and secure URL builder.",
  keywords: [
    "utm builder",
    "utm generator",
    "link tracking",
    "campaign url",
    "google analytics tracking url"
  ],
  alternates: {
    canonical: "https://kaizer.page/utm-builder",
  },
  openGraph: {
    title: "UTM Link Builder - Create Tracking URLs | Kaizer",
    description: "Generate properly formatted UTM tracking links for your Google Analytics campaigns. Free, fast, and secure URL builder.",
    url: "https://kaizer.page/utm-builder",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "UTM Link Builder - Create Tracking URLs | Kaizer",
    description: "Generate properly formatted UTM tracking links for your Google Analytics campaigns. Free, fast, and secure URL builder.",
  }
};

export default function UtmBuilderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "UTM Link Builder",
    "url": "https://kaizer.page/utm-builder",
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "All",
    "description": "Generate properly formatted UTM tracking links for your Google Analytics campaigns. Free, fast, and secure URL builder.",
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
