import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Coin Flip - Heads or Tails Online | Kaizer",
  description: "Flip a virtual coin online. A simple, 3D-animated heads or tails coin flipper for making quick decisions or settling disputes.",
  keywords: [
    "coin flip",
    "flip a coin",
    "heads or tails",
    "random coin flipper",
    "virtual coin toss"
  ],
  alternates: {
    canonical: "https://kaizer.page/coin-flip",
  },
  openGraph: {
    title: "Coin Flip - Heads or Tails Online | Kaizer",
    description: "Flip a virtual coin online. A simple, 3D-animated heads or tails coin flipper for making quick decisions or settling disputes.",
    url: "https://kaizer.page/coin-flip",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Coin Flip - Heads or Tails Online | Kaizer",
    description: "Flip a virtual coin online. A simple, 3D-animated heads or tails coin flipper for making quick decisions or settling disputes.",
  }
};

export default function CoinFlipLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Coin Flip",
    "url": "https://kaizer.page/coin-flip",
    "applicationCategory": "EntertainmentApplication",
    "operatingSystem": "All",
    "description": "Flip a virtual coin online. A simple, 3D-animated heads or tails coin flipper for making quick decisions or settling disputes.",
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
