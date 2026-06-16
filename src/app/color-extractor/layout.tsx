import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Extractor - Get HEX & RGB from Images",
  description: "Free online color extractor. Upload an image, click anywhere on the photo, and instantly get the exact HEX and RGB color codes.",
  keywords: [
    "color extractor",
    "image color picker",
    "extract hex from image",
    "photo palette",
    "find color from picture"
  ],
  alternates: {
    canonical: "https://toolpilot.site/color-extractor",
  },
  openGraph: {
    title: "Color Extractor - Get HEX & RGB from Images",
    description: "Free online color extractor. Upload an image, click anywhere on the photo, and instantly get the exact HEX and RGB color codes.",
    url: "https://toolpilot.site/color-extractor",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Extractor - Get HEX & RGB from Images",
    description: "Free online color extractor. Upload an image, click anywhere on the photo, and instantly get the exact HEX and RGB color codes.",
  }
};

export default function ColorExtractorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Color Extractor",
    "url": "https://toolpilot.site/color-extractor",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Free online color extractor. Upload an image, click anywhere on the photo, and instantly get the exact HEX and RGB color codes.",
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
