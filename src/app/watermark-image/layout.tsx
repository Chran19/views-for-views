import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add Watermark to Image - Free Online Watermark Maker",
  description: "Protect your images by adding custom text or logo watermarks. Fully functional in your browser. Customize font, size, opacity, and color.",
  keywords: [
    "watermark maker",
    "add watermark",
    "protect image",
    "photo watermark",
    "free watermark online"
  ],
  alternates: {
    canonical: "https://toolpilot.site/watermark-image",
  },
  openGraph: {
    title: "Add Watermark to Image - Free Online Watermark Maker",
    description: "Protect your images by adding custom text or logo watermarks. Fully functional in your browser. Customize font, size, opacity, and color.",
    url: "https://toolpilot.site/watermark-image",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Add Watermark to Image - Free Online Watermark Maker",
    description: "Protect your images by adding custom text or logo watermarks. Fully functional in your browser. Customize font, size, opacity, and color.",
  }
};

export default function WatermarkImageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Add Watermark to Image",
    "url": "https://toolpilot.site/watermark-image",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Protect your images by adding custom text or logo watermarks. Fully functional in your browser. Customize font, size, opacity, and color.",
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
