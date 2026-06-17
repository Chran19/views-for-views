import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Word to PDF Converter - Convert DOCX to PDF Free | Kaizer",
  description: "Convert your Word documents (.doc, .docx) to high-quality PDF files instantly. Secure and fast conversion.",
  keywords: [
    "word to pdf",
    "docx to pdf",
    "word converter",
    "document converter",
    "free word to pdf"
  ],
  alternates: {
    canonical: "https://kaizer.page/word-to-pdf",
  },
  openGraph: {
    title: "Word to PDF Converter - Convert DOCX to PDF Free | Kaizer",
    description: "Convert your Word documents (.doc, .docx) to high-quality PDF files instantly. Secure and fast conversion.",
    url: "https://kaizer.page/word-to-pdf",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Word to PDF Converter - Convert DOCX to PDF Free | Kaizer",
    description: "Convert your Word documents (.doc, .docx) to high-quality PDF files instantly. Secure and fast conversion.",
  }
};

export default function WordToPDFLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Word to PDF Converter",
    "url": "https://kaizer.page/word-to-pdf",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Convert your Word documents (.doc, .docx) to high-quality PDF files instantly. Secure and fast conversion.",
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
