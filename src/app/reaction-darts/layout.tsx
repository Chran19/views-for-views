import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reaction Darts (Aim Trainer) - Free Online Tool",
  description: "Test your cognitive reaction speed and physical mouse precision in this highly addictive hybrid aim trainer.",
  keywords: ["game","reaction","aim","darts","trainer","reflexes"],
  alternates: {
    canonical: "https://kaizer.page/reaction-darts",
  },
  openGraph: {
    title: "Reaction Darts (Aim Trainer) - Free Online Tool",
    description: "Test your cognitive reaction speed and physical mouse precision in this highly addictive hybrid aim trainer.",
    url: "https://kaizer.page/reaction-darts",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Reaction Darts (Aim Trainer) - Free Online Tool",
    description: "Test your cognitive reaction speed and physical mouse precision in this highly addictive hybrid aim trainer.",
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
  "name": "Reaction Darts (Aim Trainer)",
  "url": "https://kaizer.page/reaction-darts",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Test your cognitive reaction speed and physical mouse precision in this highly addictive hybrid aim trainer.",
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
