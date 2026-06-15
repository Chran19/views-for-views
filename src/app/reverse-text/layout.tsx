import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reverse Text Generator - Backwards Text Maker",
  description: "Reverse text backwards, flip word order, or reverse the order of lines instantly. Supports emojis and complex characters. Free online tool.",
  keywords: ["reverse text", "backwards text", "text reverser", "flip text", "reverse string"],
  alternates: {
    canonical: "https://toolpilot.site/reverse-text",
  },
  openGraph: {
    title: "Reverse Text Generator - Backwards Text Maker",
    description: "Reverse text backwards, flip word order, or reverse the order of lines instantly. Supports emojis and complex characters.",
    url: "https://toolpilot.site/reverse-text",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Reverse Text Generator - Backwards Text Maker",
    description: "Reverse text backwards, flip word order, or reverse the order of lines instantly. Supports emojis and complex characters.",
  }
};

export default function ReverseTextLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Reverse Text Generator",
    "url": "https://toolpilot.site/reverse-text",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Reverse text backwards, flip word order, or reverse the order of lines instantly. Supports emojis and complex characters. Free online tool.",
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
