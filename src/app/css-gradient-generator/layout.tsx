import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSS Gradient Generator - Create Beautiful Gradients | Kaizer",
  description: "Visually create and customize beautiful linear and radial CSS gradients. Export the CSS code instantly for your web projects.",
  keywords: [
    "css gradient",
    "gradient generator",
    "linear gradient",
    "radial gradient",
    "css background color"
  ],
  alternates: {
    canonical: "https://kaizer.page/css-gradient-generator",
  },
  openGraph: {
    title: "CSS Gradient Generator - Create Beautiful Gradients | Kaizer",
    description: "Visually create and customize beautiful linear and radial CSS gradients. Export the CSS code instantly for your web projects.",
    url: "https://kaizer.page/css-gradient-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "CSS Gradient Generator - Create Beautiful Gradients | Kaizer",
    description: "Visually create and customize beautiful linear and radial CSS gradients. Export the CSS code instantly for your web projects.",
  }
};

export default function CssGradientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "CSS Gradient Generator",
    "url": "https://kaizer.page/css-gradient-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Visually create and customize beautiful linear and radial CSS gradients. Export the CSS code instantly for your web projects.",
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
