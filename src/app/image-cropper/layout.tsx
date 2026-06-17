import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image Cropper - Crop Photos Online for Free | Kaizer",
  description: "Free online image cropper. Easily cut out unwanted parts of your photos or reframe your images to perfect dimensions without losing quality.",
  keywords: [
    "image cropper",
    "crop photo online",
    "cut image online",
    "reframe photo",
    "picture cropper"
  ],
  alternates: {
    canonical: "https://kaizer.page/image-cropper",
  },
  openGraph: {
    title: "Image Cropper - Crop Photos Online for Free | Kaizer",
    description: "Free online image cropper. Easily cut out unwanted parts of your photos or reframe your images to perfect dimensions without losing quality.",
    url: "https://kaizer.page/image-cropper",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Image Cropper - Crop Photos Online for Free | Kaizer",
    description: "Free online image cropper. Easily cut out unwanted parts of your photos or reframe your images to perfect dimensions without losing quality.",
  }
};

export default function ImageCropperLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Image Cropper",
    "url": "https://kaizer.page/image-cropper",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "description": "Free online image cropper. Easily cut out unwanted parts of your photos or reframe your images to perfect dimensions without losing quality.",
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
