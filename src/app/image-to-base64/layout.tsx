import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image to Base64 Converter - Encode Images Online | Kaizer",
  description: "Free online Image to Base64 encoder. Instantly convert JPG, PNG, SVG, and WEBP images into Base64 strings or Data URIs for HTML and CSS embedding.",
  keywords: [
    "image to base64",
    "base64 image encoder",
    "convert image to string",
    "data uri generator",
    "encode image"
  ],
  alternates: {
    canonical: "https://kaizer.page/image-to-base64",
  },
  openGraph: {
    title: "Image to Base64 Converter - Encode Images Online | Kaizer",
    description: "Free online Image to Base64 encoder. Instantly convert JPG, PNG, SVG, and WEBP images into Base64 strings or Data URIs for HTML and CSS embedding.",
    url: "https://kaizer.page/image-to-base64",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Image to Base64 Converter - Encode Images Online | Kaizer",
    description: "Free online Image to Base64 encoder. Instantly convert JPG, PNG, SVG, and WEBP images into Base64 strings or Data URIs for HTML and CSS embedding.",
  }
};

export default function ImageToBase64Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Image to Base64 Converter",
    "url": "https://kaizer.page/image-to-base64",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online Image to Base64 encoder. Instantly convert JPG, PNG, SVG, and WEBP images into Base64 strings or Data URIs for HTML and CSS embedding.",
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
