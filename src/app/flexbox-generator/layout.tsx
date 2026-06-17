import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSS Flexbox Layout Generator - Visual Flexbox Builder | Kaizer",
  description: "Visually build CSS Flexbox layouts. Adjust alignment, direction, and spacing in real-time, then copy the CSS code.",
  keywords: [
    "flexbox generator",
    "css flexbox",
    "flex layout",
    "web layout generator",
    "flexbox builder"
  ],
  alternates: {
    canonical: "https://kaizer.page/flexbox-generator",
  },
  openGraph: {
    title: "CSS Flexbox Layout Generator - Visual Flexbox Builder | Kaizer",
    description: "Visually build CSS Flexbox layouts. Adjust alignment, direction, and spacing in real-time, then copy the CSS code.",
    url: "https://kaizer.page/flexbox-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "CSS Flexbox Layout Generator - Visual Flexbox Builder | Kaizer",
    description: "Visually build CSS Flexbox layouts. Adjust alignment, direction, and spacing in real-time, then copy the CSS code.",
  }
};

export default function FlexboxGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "CSS Flexbox Generator",
    "url": "https://kaizer.page/flexbox-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Visually build CSS Flexbox layouts. Adjust alignment, direction, and spacing in real-time, then copy the CSS code.",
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
