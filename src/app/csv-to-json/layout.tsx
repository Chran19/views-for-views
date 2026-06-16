import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSV to JSON Converter - Excel to JSON Array",
  description: "Free online CSV to JSON converter. Instantly convert CSV data from Excel or Google Sheets into a structured JSON array. 100% private and secure.",
  keywords: [
    "csv to json",
    "convert csv to json",
    "excel to json",
    "csv parser",
    "json formatter"
  ],
  alternates: {
    canonical: "https://toolpilot.site/csv-to-json",
  },
  openGraph: {
    title: "CSV to JSON Converter - Excel to JSON Array",
    description: "Free online CSV to JSON converter. Instantly convert CSV data from Excel or Google Sheets into a structured JSON array. 100% private and secure.",
    url: "https://toolpilot.site/csv-to-json",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "CSV to JSON Converter - Excel to JSON Array",
    description: "Free online CSV to JSON converter. Instantly convert CSV data from Excel or Google Sheets into a structured JSON array. 100% private and secure.",
  }
};

export default function CsvToJsonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "CSV to JSON",
    "url": "https://toolpilot.site/csv-to-json",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online CSV to JSON converter. Instantly convert CSV data from Excel or Google Sheets into a structured JSON array. 100% private and secure.",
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
