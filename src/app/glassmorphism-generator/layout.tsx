import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Glassmorphism CSS Generator - Frosted Glass UI Builder | Kaizer",
  description: "Visually generate CSS for the popular Glassmorphism design trend. Adjust blur, transparency, and borders to create the perfect frosted glass effect.",
  keywords: [
    "glassmorphism generator",
    "css glass effect",
    "backdrop-filter",
    "frosted glass css",
    "ui design tools"
  ],
  alternates: {
    canonical: "https://kaizer.page/glassmorphism-generator",
  },
  openGraph: {
    title: "Glassmorphism CSS Generator - Frosted Glass UI Builder | Kaizer",
    description: "Visually generate CSS for the popular Glassmorphism design trend. Adjust blur, transparency, and borders to create the perfect frosted glass effect.",
    url: "https://kaizer.page/glassmorphism-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Glassmorphism CSS Generator - Frosted Glass UI Builder | Kaizer",
    description: "Visually generate CSS for the popular Glassmorphism design trend. Adjust blur, transparency, and borders to create the perfect frosted glass effect.",
  }
};

export default function GlassmorphismLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Glassmorphism Generator",
    "url": "https://kaizer.page/glassmorphism-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Visually generate CSS for the popular Glassmorphism design trend. Adjust blur, transparency, and borders to create the perfect frosted glass effect.",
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
