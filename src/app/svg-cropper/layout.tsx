import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SVG Cropper - Crop Vector Graphics Online for Free",
  description: "Free online SVG cropper. Easily cut out unwanted parts of your vector graphics, update viewBox, and perfectly reframe SVG images without losing quality.",
  keywords: [
    "svg cropper",
    "crop svg online",
    "cut vector graphic",
    "reframe svg",
    "svg editor"
  ],
  alternates: {
    canonical: "https://kaizer.page/svg-cropper",
  },
  openGraph: {
    title: "SVG Cropper - Crop Vector Graphics Online for Free",
    description: "Free online SVG cropper. Easily cut out unwanted parts of your vector graphics, update viewBox, and perfectly reframe SVG images without losing quality.",
    url: "https://kaizer.page/svg-cropper",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "SVG Cropper - Crop Vector Graphics Online for Free",
    description: "Free online SVG cropper. Easily cut out unwanted parts of your vector graphics, update viewBox, and perfectly reframe SVG images without losing quality.",
  }
};

export default function SvgCropperLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "SVG Cropper",
    "url": "https://kaizer.page/svg-cropper",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "description": "Free online SVG cropper. Easily cut out unwanted parts of your vector graphics, update viewBox, and perfectly reframe SVG images without losing quality.",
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
