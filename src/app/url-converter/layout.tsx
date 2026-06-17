import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "URL Encoder & Decoder - Free Online Tool | Kaizer",
  description: "Safely encode URLs with percent-encoding or decode URL strings into readable text instantly online. Free, no signup required.",
  keywords: ["url encode", "url decode", "percent encoding", "online url encoder", "decode uri"],
  alternates: {
    canonical: "https://kaizer.page/url-converter",
  },
  openGraph: {
    title: "URL Encoder & Decoder - Free Online Tool | Kaizer",
    description: "Safely encode URLs with percent-encoding or decode URL strings into readable text instantly online. Free, no signup required.",
    url: "https://kaizer.page/url-converter",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "URL Encoder & Decoder - Free Online Tool | Kaizer",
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
    "url": "https://kaizer.page/url-converter",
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
