import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Unit Converter - Length, Weight, Temperature Online | Kaizer",
  description: "Free online unit converter. Instantly convert length, weight, temperature, and data storage metrics. Easy, fast, and secure client-side processing.",
  keywords: [
    "unit converter",
    "convert length online",
    "convert weight online",
    "temperature converter",
    "metric to imperial converter",
    "data storage converter"
  ],
  alternates: {
    canonical: "https://kaizer.page/unit-converter",
  },
  openGraph: {
    title: "Unit Converter - Length, Weight, Temperature Online | Kaizer",
    description: "Free online unit converter. Instantly convert length, weight, temperature, and data storage metrics. Easy, fast, and secure client-side processing.",
    url: "https://kaizer.page/unit-converter",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Unit Converter - Length, Weight, Temperature Online | Kaizer",
    description: "Free online unit converter. Instantly convert length, weight, temperature, and data storage metrics. Easy, fast, and secure client-side processing.",
  }
};

export default function UnitConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Unit Converter",
    "url": "https://kaizer.page/unit-converter",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Free online unit converter. Instantly convert length, weight, temperature, and data storage metrics. Easy, fast, and secure client-side processing.",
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
