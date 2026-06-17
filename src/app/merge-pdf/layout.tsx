import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Merge PDF Tool - Combine PDF Files Online",
  description: "Combine multiple PDF files into one single document. Easily reorder pages and merge PDFs directly in your browser for free.",
  keywords: [
    "merge pdf",
    "combine pdf",
    "join pdf files",
    "pdf merger",
    "free pdf merger online"
  ],
  alternates: {
    canonical: "https://toolpilot.site/merge-pdf",
  },
  openGraph: {
    title: "Merge PDF Tool - Combine PDF Files Online",
    description: "Combine multiple PDF files into one single document. Easily reorder pages and merge PDFs directly in your browser for free.",
    url: "https://toolpilot.site/merge-pdf",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Merge PDF Tool - Combine PDF Files Online",
    description: "Combine multiple PDF files into one single document. Easily reorder pages and merge PDFs directly in your browser for free.",
  }
};

export default function MergePDFLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Merge PDF Tool",
    "url": "https://toolpilot.site/merge-pdf",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Combine multiple PDF files into one single document. Easily reorder pages and merge PDFs directly in your browser for free.",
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
