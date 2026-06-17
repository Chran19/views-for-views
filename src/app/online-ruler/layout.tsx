import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Ruler – Actual Size in CM, MM & Inches | Kaizer",
  description: "Measure objects directly on your screen with this highly accurate online ruler. Features full-screen mode, draggable floating ruler, and precise monitor calibration.",
  keywords: [
    "online ruler",
    "actual size ruler",
    "online ruler cm",
    "ruler in inches",
    "measure on screen",
    "real size ruler",
    "screen ruler"
  ],
  alternates: {
    canonical: "https://kaizer.page/online-ruler",
  },
  openGraph: {
    title: "Online Ruler – Actual Size in CM, MM & Inches | Kaizer",
    description: "Measure objects directly on your screen with this highly accurate online ruler. Features full-screen mode, draggable floating ruler, and precise monitor calibration.",
    url: "https://kaizer.page/online-ruler",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Ruler – Actual Size in CM, MM & Inches | Kaizer",
    description: "Measure objects directly on your screen with this highly accurate online ruler. Features full-screen mode, draggable floating ruler, and precise monitor calibration.",
  }
};

export default function OnlineRulerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Online Ruler",
    "url": "https://kaizer.page/online-ruler",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Measure objects directly on your screen with this highly accurate online ruler. Features full-screen mode, draggable floating ruler, and precise monitor calibration.",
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
