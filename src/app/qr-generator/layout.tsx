import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Code Generator - Free Online Tool | Kaizer",
  description: "Generate QR codes from any text or URL for free. Customize colors and size, download as PNG. Free, no signup required.",
  keywords: ["qr code generator", "qr generator", "qr code maker", "free qr code"],
  alternates: {
    canonical: "https://kaizer.page/qr-generator",
  },
  openGraph: {
    title: "QR Code Generator - Free Online Tool | Kaizer",
    description: "Generate QR codes from any text or URL for free. Customize colors and size, download as PNG. Free, no signup required.",
    url: "https://kaizer.page/qr-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "QR Code Generator - Free Online Tool | Kaizer",
    description: "Generate QR codes from any text or URL for free. Customize colors and size, download as PNG. Free, no signup required.",
  }
};

export default function QrGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "QR Code Generator",
    "url": "https://kaizer.page/qr-generator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Generate QR codes from any text or URL for free. Customize colors and size, download as PNG. Free, no signup required.",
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
