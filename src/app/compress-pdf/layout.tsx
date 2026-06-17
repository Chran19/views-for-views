import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compress PDF Tool - Reduce PDF File Size Online | Kaizer",
  description: "Reduce the file size of your PDF documents while maintaining the best possible quality. Perfect for optimizing PDFs for email attachments.",
  keywords: [
    "compress pdf",
    "reduce pdf size",
    "shrink pdf",
    "pdf optimizer",
    "make pdf smaller"
  ],
  alternates: {
    canonical: "https://kaizer.page/compress-pdf",
  },
  openGraph: {
    title: "Compress PDF Tool - Reduce PDF File Size Online | Kaizer",
    description: "Reduce the file size of your PDF documents while maintaining the best possible quality. Perfect for optimizing PDFs for email attachments.",
    url: "https://kaizer.page/compress-pdf",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compress PDF Tool - Reduce PDF File Size Online | Kaizer",
    description: "Reduce the file size of your PDF documents while maintaining the best possible quality. Perfect for optimizing PDFs for email attachments.",
  }
};

export default function CompressPDFLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Compress PDF Tool",
    "url": "https://kaizer.page/compress-pdf",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Reduce the file size of your PDF documents while maintaining the best possible quality. Perfect for optimizing PDFs for email attachments.",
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
