import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Neumorphism CSS Generator - Soft UI Builder | Kaizer",
  description: "Create soft UI Neumorphic shadows and generate the CSS code. Perfect for modern, tactile web designs. Adjust size, radius, distance, and intensity.",
  keywords: [
    "neumorphism generator",
    "soft ui generator",
    "css shadows",
    "neumorphic design",
    "ui design tools"
  ],
  alternates: {
    canonical: "https://kaizer.page/neumorphism-generator",
  },
  openGraph: {
    title: "Neumorphism CSS Generator - Soft UI Builder | Kaizer",
    description: "Create soft UI Neumorphic shadows and generate the CSS code. Perfect for modern, tactile web designs. Adjust size, radius, distance, and intensity.",
    url: "https://kaizer.page/neumorphism-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Neumorphism CSS Generator - Soft UI Builder | Kaizer",
    description: "Create soft UI Neumorphic shadows and generate the CSS code. Perfect for modern, tactile web designs. Adjust size, radius, distance, and intensity.",
  }
};

export default function NeumorphismLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Neumorphism Generator",
    "url": "https://kaizer.page/neumorphism-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Create soft UI Neumorphic shadows and generate the CSS code. Perfect for modern, tactile web designs. Adjust size, radius, distance, and intensity.",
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
