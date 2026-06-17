import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSS Box Shadow Generator - Create Neumorphic & Soft Shadows",
  description: "Visually generate CSS box-shadow properties. Create soft UI shadows, inset shadows, and neomorphic designs instantly and copy the CSS code.",
  keywords: [
    "box shadow generator",
    "css shadows",
    "neumorphism generator",
    "soft ui design",
    "css box-shadow"
  ],
  alternates: {
    canonical: "https://toolpilot.site/box-shadow-generator",
  },
  openGraph: {
    title: "CSS Box Shadow Generator - Create Neumorphic & Soft Shadows",
    description: "Visually generate CSS box-shadow properties. Create soft UI shadows, inset shadows, and neomorphic designs instantly and copy the CSS code.",
    url: "https://toolpilot.site/box-shadow-generator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "CSS Box Shadow Generator - Create Neumorphic & Soft Shadows",
    description: "Visually generate CSS box-shadow properties. Create soft UI shadows, inset shadows, and neomorphic designs instantly and copy the CSS code.",
  }
};

export default function BoxShadowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "CSS Box Shadow Generator",
    "url": "https://toolpilot.site/box-shadow-generator",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Visually generate CSS box-shadow properties. Create soft UI shadows, inset shadows, and neomorphic designs instantly and copy the CSS code.",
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
