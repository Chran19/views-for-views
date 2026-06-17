import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Convert to WEBP - Modernize Your Images Online | Kaizer",
  description: "Free online WEBP converter. Instantly convert JPG and PNG images into the next-gen WEBP format for massive file size savings and better SEO.",
  keywords: [
    "webp converter",
    "convert to webp",
    "png to webp",
    "jpg to webp",
    "next gen image format"
  ],
  alternates: {
    canonical: "https://kaizer.page/webp-converter",
  },
  openGraph: {
    title: "Convert to WEBP - Modernize Your Images Online | Kaizer",
    description: "Free online WEBP converter. Instantly convert JPG and PNG images into the next-gen WEBP format for massive file size savings and better SEO.",
    url: "https://kaizer.page/webp-converter",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Convert to WEBP - Modernize Your Images Online | Kaizer",
    description: "Free online WEBP converter. Instantly convert JPG and PNG images into the next-gen WEBP format for massive file size savings and better SEO.",
  }
};

export default function WebpConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "WEBP Converter",
    "url": "https://kaizer.page/webp-converter",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "description": "Free online WEBP converter. Instantly convert JPG and PNG images into the next-gen WEBP format for massive file size savings and better SEO.",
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
