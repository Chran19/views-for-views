import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Palette Generator - Create Beautiful UI Colors | Kaizer",
  description: "Generate cohesive color palettes for your web and app designs. Explore complementary, analogous, and triadic colors instantly.",
  keywords: [
    "color palette generator",
    "color scheme",
    "design colors",
    "theme generator",
    "color combination"
  ],
  alternates: {
    canonical: "https://kaizer.page/color-palette-generator",
  },
  openGraph: {
    title: "Color Palette Generator - Create Beautiful UI Colors | Kaizer",
    description: "Generate cohesive color palettes for your web and app designs. Explore complementary, analogous, and triadic colors instantly.",
    url: "https://kaizer.page/color-palette-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Palette Generator - Create Beautiful UI Colors | Kaizer",
    description: "Generate cohesive color palettes for your web and app designs. Explore complementary, analogous, and triadic colors instantly.",
  }
};

export default function ColorPaletteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Color Palette Generator",
    "url": "https://kaizer.page/color-palette-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Generate cohesive color palettes for your web and app designs. Explore complementary, analogous, and triadic colors instantly.",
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
