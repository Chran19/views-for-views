import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Connect Game - Free Online Tool",
  description: "Group words that share a common thread. Find the 4 secret categories in this viral puzzle clone.",
  keywords: ["game","connections","words","groups","puzzle"],
  alternates: {
    canonical: "https://kaizer.page/connections",
  },
  openGraph: {
    title: "Connect Game - Free Online Tool",
    description: "Group words that share a common thread. Find the 4 secret categories in this viral puzzle clone.",
    url: "https://kaizer.page/connections",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Connect Game - Free Online Tool",
    description: "Group words that share a common thread. Find the 4 secret categories in this viral puzzle clone.",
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
  "name": "Connect Game",
  "url": "https://kaizer.page/connections",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Group words that share a common thread. Find the 4 secret categories in this viral puzzle clone.",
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
