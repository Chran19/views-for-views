import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON to YAML Converter - Free Online Developer Tool | Kaizer",
  description: "Convert JSON objects into readable YAML configuration format instantly. Runs securely in your browser with formatting options.",
  keywords: [
    "json to yaml",
    "json converter",
    "yaml generator",
    "format yaml",
    "json to yaml online"
  ],
  alternates: {
    canonical: "https://kaizer.page/json-to-yaml",
  },
  openGraph: {
    title: "JSON to YAML Converter - Free Online Developer Tool | Kaizer",
    description: "Convert JSON objects into readable YAML configuration format instantly. Runs securely in your browser with formatting options.",
    url: "https://kaizer.page/json-to-yaml",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "JSON to YAML Converter - Free Online Developer Tool | Kaizer",
    description: "Convert JSON objects into readable YAML configuration format instantly. Runs securely in your browser with formatting options.",
  }
};

export default function JsonToYamlLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "JSON to YAML Converter",
    "url": "https://kaizer.page/json-to-yaml",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Convert JSON objects into readable YAML configuration format instantly. Runs securely in your browser with formatting options.",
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
