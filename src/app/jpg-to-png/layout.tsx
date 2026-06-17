import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JPG to PNG Converter - Convert JPGs Online Losslessly | Kaizer",
  description: "Free online JPG to PNG converter. Instantly convert standard JPEG images into the high-quality PNG format online. Fast, free, and 100% private.",
  keywords: [
    "jpg to png",
    "convert jpg to png",
    "jpeg to png converter",
    "image format converter"
  ],
  alternates: {
    canonical: "https://kaizer.page/jpg-to-png",
  },
  openGraph: {
    title: "JPG to PNG Converter - Convert JPGs Online | Kaizer",
    description: "Free online JPG to PNG converter. Instantly convert standard JPEG images into the high-quality PNG format online. Fast, free, and 100% private.",
    url: "https://kaizer.page/jpg-to-png",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "JPG to PNG Converter - Convert JPGs Online | Kaizer",
    description: "Free online JPG to PNG converter. Instantly convert standard JPEG images into the high-quality PNG format online. Fast, free, and 100% private.",
  }
};

export default function JpgToPngLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "JPG to PNG Converter",
    "url": "https://kaizer.page/jpg-to-png",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "description": "Free online JPG to PNG converter. Instantly convert standard JPEG images into the high-quality PNG format online. Fast, free, and 100% private.",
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
