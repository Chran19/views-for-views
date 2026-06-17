import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON to XML Converter - Free Online Developer Tool | Kaizer",
  description: "Convert JSON objects into valid XML markup format instantly. Secure, fast, and purely client-side conversion.",
  keywords: [
    "json to xml",
    "json converter",
    "generate xml",
    "format xml",
    "json to xml online"
  ],
  alternates: {
    canonical: "https://kaizer.page/json-to-xml",
  },
  openGraph: {
    title: "JSON to XML Converter - Free Online Developer Tool | Kaizer",
    description: "Convert JSON objects into valid XML markup format instantly. Secure, fast, and purely client-side conversion.",
    url: "https://kaizer.page/json-to-xml",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "JSON to XML Converter - Free Online Developer Tool | Kaizer",
    description: "Convert JSON objects into valid XML markup format instantly. Secure, fast, and purely client-side conversion.",
  }
};

export default function JsonToXmlLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "JSON to XML Converter",
    "url": "https://kaizer.page/json-to-xml",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Convert JSON objects into valid XML markup format instantly. Secure, fast, and purely client-side conversion.",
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
