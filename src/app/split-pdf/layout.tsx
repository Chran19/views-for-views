import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Split PDF Tool - Extract Pages from PDF | Kaizer",
  description: "Separate one page or a whole set for easy conversion into independent PDF files. Fast, free, and completely online.",
  keywords: [
    "split pdf",
    "extract pdf pages",
    "cut pdf",
    "pdf separator",
    "divide pdf"
  ],
  alternates: {
    canonical: "https://kaizer.page/split-pdf",
  },
  openGraph: {
    title: "Split PDF Tool - Extract Pages from PDF | Kaizer",
    description: "Separate one page or a whole set for easy conversion into independent PDF files. Fast, free, and completely online.",
    url: "https://kaizer.page/split-pdf",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Split PDF Tool - Extract Pages from PDF | Kaizer",
    description: "Separate one page or a whole set for easy conversion into independent PDF files. Fast, free, and completely online.",
  }
};

export default function SplitPDFLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Split PDF Tool",
    "url": "https://kaizer.page/split-pdf",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Separate one page or a whole set for easy conversion into independent PDF files. Fast, free, and completely online.",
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
