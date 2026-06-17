import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EXIF Data Viewer & Remover - Protect Photo Privacy",
  description: "View and remove hidden EXIF metadata from your photos instantly. Protect your privacy before sharing images online.",
  keywords: [
    "exif data",
    "photo metadata",
    "remove exif",
    "image privacy",
    "view exif data online"
  ],
  alternates: {
    canonical: "https://toolpilot.site/exif-data",
  },
  openGraph: {
    title: "EXIF Data Viewer & Remover - Protect Photo Privacy",
    description: "View and remove hidden EXIF metadata from your photos instantly. Protect your privacy before sharing images online.",
    url: "https://toolpilot.site/exif-data",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "EXIF Data Viewer & Remover - Protect Photo Privacy",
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
    "url": "https://toolpilot.site/exif-data",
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
