import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flappy Bird Clone - Free Online Tool",
  description: "Navigate the bird through the endless pipes. Click or press spacebar to jump and avoid crashing.",
  keywords: ["flappy","bird","fly","jump","arcade","game"],
  alternates: {
    canonical: "https://kaizer.page/flappy-bird",
  },
  openGraph: {
    title: "Flappy Bird Clone - Free Online Tool",
    description: "Navigate the bird through the endless pipes. Click or press spacebar to jump and avoid crashing.",
    url: "https://kaizer.page/flappy-bird",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Flappy Bird Clone - Free Online Tool",
    description: "Navigate the bird through the endless pipes. Click or press spacebar to jump and avoid crashing.",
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
  "name": "Flappy Bird Clone",
  "url": "https://kaizer.page/flappy-bird",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Navigate the bird through the endless pipes. Click or press spacebar to jump and avoid crashing.",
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
