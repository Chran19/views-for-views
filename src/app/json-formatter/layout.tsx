import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON Formatter - Free Online Tool",
  description: "Format, validate, and beautify JSON data online. Minify or prettify JSON with error detection. Free, no signup required.",
  keywords: [
    "json formatter",
    "json validator",
    "json beautifier",
    "json prettify",
    "json minify",
  ],
  alternates: {
    canonical: "https://toolpilot.site/json-formatter",
  },
  openGraph: {
    title: "JSON Formatter - Free Online Tool",
    description: "Format, validate, and beautify JSON data online. Minify or prettify JSON with error detection. Free, no signup required.",
    url: "https://toolpilot.site/json-formatter",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "JSON Formatter - Free Online Tool",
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
    "url": "https://toolpilot.site/json-formatter",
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
