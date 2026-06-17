import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EXIF Data Viewer & Remover - Protect Photo Privacy | Kaizer",
  description: "View and remove hidden EXIF metadata from your photos instantly. Protect your privacy before sharing images online.",
  keywords: [
    "exif data",
    "photo metadata",
    "remove exif",
    "image privacy",
    "view exif data online"
  ],
  alternates: {
    canonical: "https://kaizer.page/exif-data",
  },
  openGraph: {
    title: "EXIF Data Viewer & Remover - Protect Photo Privacy | Kaizer",
    description: "View and remove hidden EXIF metadata from your photos instantly. Protect your privacy before sharing images online.",
    url: "https://kaizer.page/exif-data",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "EXIF Data Viewer & Remover - Protect Photo Privacy | Kaizer",
    description: "View and remove hidden EXIF metadata from your photos instantly. Protect your privacy before sharing images online.",
  }
};

export default function ExifDataLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "EXIF Data Viewer",
    "url": "https://kaizer.page/exif-data",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "View and remove hidden EXIF metadata from your photos instantly. Protect your privacy before sharing images online.",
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
