import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSS Grid Layout Generator - Visual Grid Builder | Kaizer",
  description: "Visually build CSS Grid layouts. Set rows, columns, and gaps to generate the perfect grid system instantly. Export the CSS code for your web projects.",
  keywords: [
    "css grid generator",
    "grid layout",
    "css grid",
    "web layout generator",
    "grid system builder"
  ],
  alternates: {
    canonical: "https://kaizer.page/grid-generator",
  },
  openGraph: {
    title: "CSS Grid Layout Generator - Visual Grid Builder | Kaizer",
    description: "Visually build CSS Grid layouts. Set rows, columns, and gaps to generate the perfect grid system instantly. Export the CSS code for your web projects.",
    url: "https://kaizer.page/grid-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "CSS Grid Layout Generator - Visual Grid Builder | Kaizer",
    description: "Visually build CSS Grid layouts. Set rows, columns, and gaps to generate the perfect grid system instantly. Export the CSS code for your web projects.",
  }
};

export default function GridGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "CSS Grid Generator",
    "url": "https://kaizer.page/grid-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Visually build CSS Grid layouts. Set rows, columns, and gaps to generate the perfect grid system instantly. Export the CSS code for your web projects.",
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
