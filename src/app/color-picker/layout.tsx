import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Picker - Free Online Tool | Kaizer",
  description: "Pick colors and convert between HEX, RGB, and HSL formats. Generate color palettes and check contrast ratios. Free, no signup required.",
  keywords: ["color picker", "hex to rgb", "color converter", "color palette", "contrast checker"],
  alternates: {
    canonical: "https://kaizer.page/color-picker",
  },
  openGraph: {
    title: "Color Picker - Free Online Tool | Kaizer",
    description: "Pick colors and convert between HEX, RGB, and HSL formats. Generate color palettes and check contrast ratios. Free, no signup required.",
    url: "https://kaizer.page/color-picker",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Picker - Free Online Tool | Kaizer",
    description: "Pick colors and convert between HEX, RGB, and HSL formats. Generate color palettes and check contrast ratios. Free, no signup required.",
  }
};

export default function ColorPickerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Color Picker",
    "url": "https://kaizer.page/color-picker",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Pick colors and convert between HEX, RGB, and HSL formats. Generate color palettes and check contrast ratios. Free, no signup required.",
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
