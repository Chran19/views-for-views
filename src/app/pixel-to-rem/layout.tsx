import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pixel to REM Converter - CSS Units Calculator | Kaizer",
  description: "Instantly convert Pixel (px) values to REM values based on your project's root font size. Essential for responsive CSS design.",
  keywords: [
    "px to rem",
    "pixel converter",
    "css units",
    "rem calculator",
    "responsive design"
  ],
  alternates: {
    canonical: "https://kaizer.page/pixel-to-rem",
  },
  openGraph: {
    title: "Pixel to REM Converter - CSS Units Calculator | Kaizer",
    description: "Instantly convert Pixel (px) values to REM values based on your project's root font size. Essential for responsive CSS design.",
    url: "https://kaizer.page/pixel-to-rem",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pixel to REM Converter - CSS Units Calculator | Kaizer",
    description: "Instantly convert Pixel (px) values to REM values based on your project's root font size. Essential for responsive CSS design.",
  }
};

export default function PxToRemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Pixel to REM Converter",
    "url": "https://kaizer.page/pixel-to-rem",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Instantly convert Pixel (px) values to REM values based on your project's root font size. Essential for responsive CSS design.",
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
