import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sort Lines Alphabetically - Online List Sorter | Kaizer",
  description: "Easily sort lists of text alphabetically or numerically (A-Z or Z-A). Supports natural number sorting and case-insensitivity. Free online tool.",
  keywords: ["sort lines", "alphabetical sorter", "sort list online", "order alphabetically", "sort a to z"],
  alternates: {
    canonical: "https://kaizer.page/sort-lines",
  },
  openGraph: {
    title: "Sort Lines Alphabetically - Online List Sorter | Kaizer",
    description: "Easily sort lists of text alphabetically or numerically (A-Z or Z-A). Supports natural number sorting and case-insensitivity.",
    url: "https://kaizer.page/sort-lines",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sort Lines Alphabetically - Online List Sorter | Kaizer",
    description: "Easily sort lists of text alphabetically or numerically (A-Z or Z-A). Supports natural number sorting and case-insensitivity.",
  }
};

export default function SortLinesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Sort Lines Alphabetically",
    "url": "https://kaizer.page/sort-lines",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Easily sort lists of text alphabetically or numerically (A-Z or Z-A). Supports natural number sorting and case-insensitivity. Free online tool.",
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
