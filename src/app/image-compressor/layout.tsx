import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image Compressor - Compress JPG, PNG, WEBP Online | Kaizer",
  description: "Free online image compressor. Reduce file size of JPG, PNG, and WEBP images locally in your browser. 100% private, no server uploads.",
  keywords: [
    "image compressor",
    "compress image online",
    "reduce image size",
    "compress jpg",
    "compress png",
    "image size reducer"
  ],
  alternates: {
    canonical: "https://kaizer.page/image-compressor",
  },
  openGraph: {
    title: "Image Compressor - Compress JPG, PNG, WEBP Online | Kaizer",
    description: "Free online image compressor. Reduce file size of JPG, PNG, and WEBP images locally in your browser. 100% private, no server uploads.",
    url: "https://kaizer.page/image-compressor",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Image Compressor - Compress JPG, PNG, WEBP Online | Kaizer",
    description: "Free online image compressor. Reduce file size of JPG, PNG, and WEBP images locally in your browser. 100% private, no server uploads.",
  }
};

export default function ImageCompressorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Image Compressor",
    "url": "https://kaizer.page/image-compressor",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "description": "Free online image compressor. Reduce file size of JPG, PNG, and WEBP images locally in your browser. 100% private, no server uploads.",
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
