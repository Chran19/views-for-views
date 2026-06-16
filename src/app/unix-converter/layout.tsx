import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Unix Timestamp Converter - Epoch to Date Generator Online",
  description: "Free online Unix Epoch Timestamp Converter. Instantly convert epoch timestamps to human-readable dates, or human dates to Unix timestamps.",
  keywords: [
    "unix timestamp converter",
    "epoch converter",
    "timestamp to date",
    "date to epoch",
    "unix time calculator",
    "epoch time now"
  ],
  alternates: {
    canonical: "https://toolpilot.site/unix-converter",
  },
  openGraph: {
    title: "Unix Timestamp Converter - Epoch to Date Generator Online",
    description: "Free online Unix Epoch Timestamp Converter. Instantly convert epoch timestamps to human-readable dates, or human dates to Unix timestamps.",
    url: "https://toolpilot.site/unix-converter",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Unix Timestamp Converter - Epoch to Date Generator Online",
    description: "Free online Unix Epoch Timestamp Converter. Instantly convert epoch timestamps to human-readable dates, or human dates to Unix timestamps.",
  }
};

export default function UnixConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Unix Timestamp Converter",
    "url": "https://toolpilot.site/unix-converter",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online Unix Epoch Timestamp Converter. Instantly convert epoch timestamps to human-readable dates, or human dates to Unix timestamps.",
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
