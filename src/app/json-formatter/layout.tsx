import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON Formatter - Free Online Tool | Kaizer",
  description: "Format, validate, and beautify JSON data online. Minify or prettify JSON with error detection. Free, no signup required.",
  keywords: [
    "json formatter",
    "json validator",
    "json beautifier",
    "json prettify",
    "json minify",
  ],
  alternates: {
    canonical: "https://kaizer.page/json-formatter",
  },
  openGraph: {
    title: "JSON Formatter - Free Online Tool | Kaizer",
    description: "Format, validate, and beautify JSON data online. Minify or prettify JSON with error detection. Free, no signup required.",
    url: "https://kaizer.page/json-formatter",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "JSON Formatter - Free Online Tool | Kaizer",
    description: "Format, validate, and beautify JSON data online. Minify or prettify JSON with error detection. Free, no signup required.",
  }
};

export default function JsonFormatterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "JSON Formatter",
    "url": "https://kaizer.page/json-formatter",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Format, validate, and beautify JSON data online. Minify or prettify JSON with error detection. Free, no signup required.",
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
