import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Ruler - Free Screen Measurement Tool",
  description: "Measure objects on your screen with an accurate online ruler. Supports cm, inches with calibration. Free, no signup required.",
  keywords: ["online ruler", "screen ruler", "cm ruler", "inch ruler", "pixel ruler"],
  alternates: {
    canonical: "https://toolpilot.site/online-ruler",
  },
  openGraph: {
    title: "Online Ruler - Free Screen Measurement Tool",
    description: "Measure objects on your screen with an accurate online ruler. Supports cm, inches with calibration. Free, no signup required.",
    url: "https://toolpilot.site/online-ruler",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Ruler - Free Screen Measurement Tool",
    description: "Measure objects on your screen with an accurate online ruler. Supports cm, inches with calibration. Free, no signup required.",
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
    "url": "https://toolpilot.site/online-ruler",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Measure objects on your screen with an accurate online ruler. Supports cm, inches with calibration. Free, no signup required.",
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
