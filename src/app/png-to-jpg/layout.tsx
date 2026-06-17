import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PNG to JPG Converter - Convert PNGs Online | Kaizer",
  description: "Free online PNG to JPG converter. Instantly convert transparent PNG images to solid JPG format directly in your browser. Fast, free, and 100% private.",
  keywords: [
    "png to jpg",
    "convert png to jpg",
    "png converter",
    "image format converter",
    "png to jpeg"
  ],
  alternates: {
    canonical: "https://kaizer.page/png-to-jpg",
  },
  openGraph: {
    title: "PNG to JPG Converter - Convert PNGs Online | Kaizer",
    description: "Free online PNG to JPG converter. Instantly convert transparent PNG images to solid JPG format directly in your browser. Fast, free, and 100% private.",
    url: "https://kaizer.page/png-to-jpg",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "PNG to JPG Converter - Convert PNGs Online | Kaizer",
    description: "Free online PNG to JPG converter. Instantly convert transparent PNG images to solid JPG format directly in your browser. Fast, free, and 100% private.",
  }
};

export default function PngToJpgLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "PNG to JPG Converter",
    "url": "https://kaizer.page/png-to-jpg",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "description": "Free online PNG to JPG converter. Instantly convert transparent PNG images to solid JPG format directly in your browser. Fast, free, and 100% private.",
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
