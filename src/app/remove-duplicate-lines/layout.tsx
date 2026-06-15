import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Remove Duplicate Lines - Free Online Tool",
  description: "Clean up your text lists by instantly removing duplicate lines. Supports case-insensitivity, trimming whitespace, and removing empty lines. Free online tool.",
  keywords: ["remove duplicate lines", "delete duplicate text", "remove duplicates online", "unique lines", "text cleaner"],
  alternates: {
    canonical: "https://toolpilot.site/remove-duplicate-lines",
  },
  openGraph: {
    title: "Remove Duplicate Lines - Free Online Tool",
    description: "Clean up your text lists by instantly removing duplicate lines. Supports case-insensitivity, trimming whitespace, and removing empty lines.",
    url: "https://toolpilot.site/remove-duplicate-lines",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Remove Duplicate Lines - Free Online Tool",
    description: "Clean up your text lists by instantly removing duplicate lines. Supports case-insensitivity, trimming whitespace, and removing empty lines.",
  }
};

export default function RemoveDuplicateLinesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Remove Duplicate Lines",
    "url": "https://toolpilot.site/remove-duplicate-lines",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Clean up your text lists by instantly removing duplicate lines. Supports case-insensitivity, trimming whitespace, and removing empty lines. Free online tool.",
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
