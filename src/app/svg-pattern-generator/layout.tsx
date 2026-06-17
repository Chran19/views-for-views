import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SVG Pattern Generator - Create Seamless Backgrounds",
  description: "Create beautiful, repeatable, and seamless SVG background patterns. Adjust colors, scale, and spacing, then export the SVG or CSS code.",
  keywords: [
    "svg pattern generator",
    "seamless pattern",
    "background generator",
    "css background pattern",
    "svg background"
  ],
  alternates: {
    canonical: "https://toolpilot.site/svg-pattern-generator",
  },
  openGraph: {
    title: "SVG Pattern Generator - Create Seamless Backgrounds",
    description: "Create beautiful, repeatable, and seamless SVG background patterns. Adjust colors, scale, and spacing, then export the SVG or CSS code.",
    url: "https://toolpilot.site/svg-pattern-generator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "SVG Pattern Generator - Create Seamless Backgrounds",
    description: "Create beautiful, repeatable, and seamless SVG background patterns. Adjust colors, scale, and spacing, then export the SVG or CSS code.",
  }
};

export default function SvgPatternLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "SVG Pattern Generator",
    "url": "https://toolpilot.site/svg-pattern-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Create beautiful, repeatable, and seamless SVG background patterns. Adjust colors, scale, and spacing, then export the SVG or CSS code.",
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
