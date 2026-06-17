import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "XML to JSON Converter - Free Online Developer Tool | Kaizer",
  description: "Parse XML documents and convert them to standard JSON object format for easy API integration. Fast, secure, and runs entirely in your browser.",
  keywords: [
    "xml to json",
    "xml converter",
    "parse xml",
    "xml formatter",
    "api tools",
    "xml to json online"
  ],
  alternates: {
    canonical: "https://kaizer.page/xml-to-json",
  },
  openGraph: {
    title: "XML to JSON Converter - Free Online Developer Tool | Kaizer",
    description: "Parse XML documents and convert them to standard JSON object format for easy API integration. Fast, secure, and runs entirely in your browser.",
    url: "https://kaizer.page/xml-to-json",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "XML to JSON Converter - Free Online Developer Tool | Kaizer",
    description: "Parse XML documents and convert them to standard JSON object format for easy API integration. Fast, secure, and runs entirely in your browser.",
  }
};

export default function XmlToJsonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "XML to JSON Converter",
    "url": "https://kaizer.page/xml-to-json",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Parse XML documents and convert them to standard JSON object format for easy API integration. Fast, secure, and runs entirely in your browser.",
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
