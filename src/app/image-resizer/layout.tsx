import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image Resizer - Resize Images Online for Free | Kaizer",
  description: "Free online image resizer. Change the dimensions of any JPG, PNG, or WEBP image instantly in your browser. 100% private and secure.",
  keywords: [
    "image resizer",
    "resize image online",
    "change image dimensions",
    "scale image",
    "photo resizer"
  ],
  alternates: {
    canonical: "https://kaizer.page/image-resizer",
  },
  openGraph: {
    title: "Image Resizer - Resize Images Online for Free | Kaizer",
    description: "Free online image resizer. Change the dimensions of any JPG, PNG, or WEBP image instantly in your browser. 100% private and secure.",
    url: "https://kaizer.page/image-resizer",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Image Resizer - Resize Images Online for Free | Kaizer",
    description: "Free online image resizer. Change the dimensions of any JPG, PNG, or WEBP image instantly in your browser. 100% private and secure.",
  }
};

export default function ImageResizerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Image Resizer",
    "url": "https://kaizer.page/image-resizer",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "description": "Free online image resizer. Change the dimensions of any JPG, PNG, or WEBP image instantly in your browser. 100% private and secure.",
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
