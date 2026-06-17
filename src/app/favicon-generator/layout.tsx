import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Favicon Generator - Create Web Icons Free | Kaizer",
  description: "Convert your logo into web-ready favicons for all devices, including modern PNG icons, Apple Touch icons, and Android sizes.",
  keywords: [
    "favicon generator",
    "icon converter",
    "apple touch icon",
    "website icon",
    "png favicon"
  ],
  alternates: {
    canonical: "https://kaizer.page/favicon-generator",
  },
  openGraph: {
    title: "Favicon Generator - Create Web Icons Free | Kaizer",
    description: "Convert your logo into web-ready favicons for all devices, including modern PNG icons, Apple Touch icons, and Android sizes.",
    url: "https://kaizer.page/favicon-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Favicon Generator - Create Web Icons Free | Kaizer",
    description: "Convert your logo into web-ready favicons for all devices, including modern PNG icons, Apple Touch icons, and Android sizes.",
  }
};

export default function FaviconGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Favicon Generator",
    "url": "https://kaizer.page/favicon-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Convert your logo into web-ready favicons for all devices, including modern PNG icons, Apple Touch icons, and Android sizes.",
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
