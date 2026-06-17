import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON to CSV Converter - Convert JSON Array to Excel | Kaizer",
  description: "Free online JSON to CSV converter. Instantly convert JSON arrays and nested objects into perfectly formatted CSV files for Excel. 100% private and secure.",
  keywords: [
    "json to csv",
    "convert json to csv",
    "json to excel",
    "json parser",
    "json to table"
  ],
  alternates: {
    canonical: "https://kaizer.page/json-to-csv",
  },
  openGraph: {
    title: "JSON to CSV Converter - Convert JSON Array to Excel | Kaizer",
    description: "Free online JSON to CSV converter. Instantly convert JSON arrays and nested objects into perfectly formatted CSV files for Excel. 100% private and secure.",
    url: "https://kaizer.page/json-to-csv",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "JSON to CSV Converter - Convert JSON Array to Excel | Kaizer",
    description: "Free online JSON to CSV converter. Instantly convert JSON arrays and nested objects into perfectly formatted CSV files for Excel. 100% private and secure.",
  }
};

export default function JsonToCsvLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "JSON to CSV",
    "url": "https://kaizer.page/json-to-csv",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online JSON to CSV converter. Instantly convert JSON arrays and nested objects into perfectly formatted CSV files for Excel. 100% private and secure.",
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
