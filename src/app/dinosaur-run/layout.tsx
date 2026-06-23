import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dinosaur Run - Free Online Tool",
  description: "Endless running game. Jump over obstacles and survive as long as you can.",
  keywords: ["dinosaur","run","trex","runner","arcade","game"],
  alternates: {
    canonical: "https://kaizer.page/dinosaur-run",
  },
  openGraph: {
    title: "Dinosaur Run - Free Online Tool",
    description: "Endless running game. Jump over obstacles and survive as long as you can.",
    url: "https://kaizer.page/dinosaur-run",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dinosaur Run - Free Online Tool",
    description: "Endless running game. Jump over obstacles and survive as long as you can.",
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
  "name": "Dinosaur Run",
  "url": "https://kaizer.page/dinosaur-run",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Endless running game. Jump over obstacles and survive as long as you can.",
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
