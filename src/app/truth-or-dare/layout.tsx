import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Truth or Dare Generator - Random Questions & Challenges | Kaizer",
  description: "Free online truth or dare generator. Play the classic party game with hundreds of curated, fun, and safe truths and dares. Perfect for sleepovers, parties, and friends.",
  keywords: [
    "truth or dare",
    "truth or dare generator",
    "random truth questions",
    "fun dares",
    "party games online"
  ],
  alternates: {
    canonical: "https://kaizer.page/truth-or-dare",
  },
  openGraph: {
    title: "Truth or Dare Generator - Random Questions & Challenges | Kaizer",
    description: "Free online truth or dare generator. Play the classic party game with hundreds of curated, fun, and safe truths and dares. Perfect for sleepovers, parties, and friends.",
    url: "https://kaizer.page/truth-or-dare",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Truth or Dare Generator - Random Questions & Challenges | Kaizer",
    description: "Free online truth or dare generator. Play the classic party game with hundreds of curated, fun, and safe truths and dares. Perfect for sleepovers, parties, and friends.",
  }
};

export default function TruthDareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Truth or Dare Generator",
    "url": "https://kaizer.page/truth-or-dare",
    "applicationCategory": "EntertainmentApplication",
    "operatingSystem": "All",
    "description": "Free online truth or dare generator. Play the classic party game with hundreds of curated, fun, and safe truths and dares. Perfect for sleepovers, parties, and friends.",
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
