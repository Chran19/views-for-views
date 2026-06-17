import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Base64 Encoder & Decoder - Free Online Tool | Kaizer",
  description: "Encode text to Base64 format or decode Base64 back into readable text instantly. Supports UTF-8 and file uploads. Free online tool.",
  keywords: ["base64 encode", "base64 decode", "base64 converter", "online base64", "encode string to base64"],
  alternates: {
    canonical: "https://kaizer.page/base64-converter",
  },
  openGraph: {
    title: "Base64 Encoder & Decoder - Free Online Tool | Kaizer",
    description: "Encode text to Base64 format or decode Base64 back into readable text instantly. Supports UTF-8 and file uploads. Free online tool.",
    url: "https://kaizer.page/base64-converter",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Base64 Encoder & Decoder - Free Online Tool | Kaizer",
    description: "Encode text to Base64 format or decode Base64 back into readable text instantly. Supports UTF-8 and file uploads.",
  }
};

export default function Base64ConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Base64 Encoder / Decoder",
    "url": "https://kaizer.page/base64-converter",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Encode text to Base64 format or decode Base64 back into readable text instantly. Supports UTF-8 and file uploads. Free online tool.",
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
