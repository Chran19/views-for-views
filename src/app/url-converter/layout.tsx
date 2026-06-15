import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "URL Encoder & Decoder - Free Online Tool",
  description: "Safely encode URLs with percent-encoding or decode URL strings into readable text instantly online. Free, no signup required.",
  keywords: ["url encode", "url decode", "percent encoding", "online url encoder", "decode uri"],
  alternates: {
    canonical: "https://toolpilot.site/url-converter",
  },
  openGraph: {
    title: "URL Encoder & Decoder - Free Online Tool",
    description: "Safely encode URLs with percent-encoding or decode URL strings into readable text instantly online. Free, no signup required.",
    url: "https://toolpilot.site/url-converter",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "URL Encoder & Decoder - Free Online Tool",
    description: "Safely encode URLs with percent-encoding or decode URL strings into readable text instantly online.",
  }
};

export default function UrlConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "URL Encoder / Decoder",
    "url": "https://toolpilot.site/url-converter",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Safely encode URLs with percent-encoding or decode URL strings into readable text instantly online. Free, no signup required.",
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
