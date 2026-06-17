import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add Watermark to Image - Free Online Watermark Maker | Kaizer",
  description: "Protect your images by adding custom text or logo watermarks. Fully functional in your browser. Customize font, size, opacity, and color.",
  keywords: [
    "watermark maker",
    "add watermark",
    "protect image",
    "photo watermark",
    "free watermark online"
  ],
  alternates: {
    canonical: "https://kaizer.page/watermark-image",
  },
  openGraph: {
    title: "Add Watermark to Image - Free Online Watermark Maker | Kaizer",
    description: "Protect your images by adding custom text or logo watermarks. Fully functional in your browser. Customize font, size, opacity, and color.",
    url: "https://kaizer.page/watermark-image",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Add Watermark to Image - Free Online Watermark Maker | Kaizer",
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
    "url": "https://kaizer.page/watermark-image",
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
