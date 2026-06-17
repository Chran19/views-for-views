import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF to Word Converter - Convert PDF to DOCX Free | Kaizer",
  description: "Convert your PDF files to editable Word documents (.docx) seamlessly while preserving original formatting.",
  keywords: [
    "pdf to word",
    "pdf converter",
    "convert pdf to docx",
    "document converter",
    "free pdf to word"
  ],
  alternates: {
    canonical: "https://kaizer.page/pdf-to-word",
  },
  openGraph: {
    title: "PDF to Word Converter - Convert PDF to DOCX Free | Kaizer",
    description: "Convert your PDF files to editable Word documents (.docx) seamlessly while preserving original formatting.",
    url: "https://kaizer.page/pdf-to-word",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "PDF to Word Converter - Convert PDF to DOCX Free | Kaizer",
    description: "Convert your PDF files to editable Word documents (.docx) seamlessly while preserving original formatting.",
  }
};

export default function PDFToWordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "PDF to Word Converter",
    "url": "https://kaizer.page/pdf-to-word",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Convert your PDF files to editable Word documents (.docx) seamlessly while preserving original formatting.",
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
