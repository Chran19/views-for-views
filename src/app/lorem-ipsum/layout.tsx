import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lorem Ipsum Generator - Dummy Text Online | Kaizer",
  description: "Generate standard dummy text for your designs. Choose between paragraphs, words, or sentences, with HTML wrapping support. Free online tool.",
  keywords: ["lorem ipsum generator", "dummy text generator", "placeholder text", "random text generator", "lipsum"],
  alternates: {
    canonical: "https://kaizer.page/lorem-ipsum",
  },
  openGraph: {
    title: "Lorem Ipsum Generator - Dummy Text Online | Kaizer",
    description: "Generate standard dummy text for your designs. Choose between paragraphs, words, or sentences, with HTML wrapping support. Free online tool.",
    url: "https://kaizer.page/lorem-ipsum",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lorem Ipsum Generator - Dummy Text Online | Kaizer",
    description: "Generate standard dummy text for your designs. Choose between paragraphs, words, or sentences, with HTML wrapping support.",
  }
};

export default function LoremIpsumLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Lorem Ipsum Generator",
    "url": "https://kaizer.page/lorem-ipsum",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Generate standard dummy text for your designs. Choose between paragraphs, words, or sentences, with HTML wrapping support. Free online tool.",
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
