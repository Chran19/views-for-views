import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SVG to PNG Converter - Convert Vectors to Images Free",
  description: "Convert infinitely scalable SVG vector images into standard PNG raster images with a specified transparent background. Free and runs entirely in your browser.",
  keywords: [
    "svg to png",
    "convert svg",
    "vector to raster",
    "svg converter",
    "transparent png generator"
  ],
  alternates: {
    canonical: "https://toolpilot.site/svg-to-png",
  },
  openGraph: {
    title: "SVG to PNG Converter - Convert Vectors to Images Free",
    description: "Convert infinitely scalable SVG vector images into standard PNG raster images with a specified transparent background. Free and runs entirely in your browser.",
    url: "https://toolpilot.site/svg-to-png",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "SVG to PNG Converter - Convert Vectors to Images Free",
    description: "Convert infinitely scalable SVG vector images into standard PNG raster images with a specified transparent background. Free and runs entirely in your browser.",
  }
};

export default function SvgToPngLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "SVG to PNG Converter",
    "url": "https://toolpilot.site/svg-to-png",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Convert infinitely scalable SVG vector images into standard PNG raster images with a specified transparent background. Free and runs entirely in your browser.",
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
