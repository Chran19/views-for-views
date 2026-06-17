import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "YAML to JSON Converter - Free Online Developer Tool | Kaizer",
  description: "Convert YAML configurations into standard JSON format instantly. Validates syntax, highlights errors, and formats the output perfectly in your browser.",
  keywords: [
    "yaml to json",
    "yaml converter",
    "parse yaml",
    "yaml formatter",
    "yaml to json online"
  ],
  alternates: {
    canonical: "https://kaizer.page/yaml-to-json",
  },
  openGraph: {
    title: "YAML to JSON Converter - Free Online Developer Tool | Kaizer",
    description: "Convert YAML configurations into standard JSON format instantly. Validates syntax, highlights errors, and formats the output perfectly in your browser.",
    url: "https://kaizer.page/yaml-to-json",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "YAML to JSON Converter - Free Online Developer Tool | Kaizer",
    description: "Convert YAML configurations into standard JSON format instantly. Validates syntax, highlights errors, and formats the output perfectly in your browser.",
  }
};

export default function YamlToJsonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "YAML to JSON Converter",
    "url": "https://kaizer.page/yaml-to-json",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Convert YAML configurations into standard JSON format instantly. Validates syntax, highlights errors, and formats the output perfectly in your browser.",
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
