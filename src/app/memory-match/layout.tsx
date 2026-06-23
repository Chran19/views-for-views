import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Memory Match - Free Online Tool",
  description: "Test your memory in this premium card matching game featuring beautiful 3D animations.",
  keywords: ["game","memory","match","cards","flip"],
  alternates: {
    canonical: "https://kaizer.page/memory-match",
  },
  openGraph: {
    title: "Memory Match - Free Online Tool",
    description: "Test your memory in this premium card matching game featuring beautiful 3D animations.",
    url: "https://kaizer.page/memory-match",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Memory Match - Free Online Tool",
    description: "Test your memory in this premium card matching game featuring beautiful 3D animations.",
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
  "name": "Memory Match",
  "url": "https://kaizer.page/memory-match",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Test your memory in this premium card matching game featuring beautiful 3D animations.",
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
