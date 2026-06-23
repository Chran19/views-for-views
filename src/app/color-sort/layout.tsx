import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Color Sort Puzzle - Free Online Tool",
  description: "A highly addictive, visual logic puzzle where you sort neon colored balls into glass tubes.",
  keywords: ["game","color","sort","puzzle","tubes","logic"],
  alternates: {
    canonical: "https://kaizer.page/color-sort",
  },
  openGraph: {
    title: "Color Sort Puzzle - Free Online Tool",
    description: "A highly addictive, visual logic puzzle where you sort neon colored balls into glass tubes.",
    url: "https://kaizer.page/color-sort",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Color Sort Puzzle - Free Online Tool",
    description: "A highly addictive, visual logic puzzle where you sort neon colored balls into glass tubes.",
  }
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Color Sort Puzzle",
  "url": "https://kaizer.page/color-sort",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "A highly addictive, visual logic puzzle where you sort neon colored balls into glass tubes.",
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
