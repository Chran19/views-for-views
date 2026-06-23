import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Idle Clicker (Capitalist) - Free Online Tool",
  description: "A terrifyingly addictive idle game where you click a cookie, buy grandmas, and build an industrial clicking empire.",
  keywords: ["game","idle","clicker","incremental","capitalist"],
  alternates: {
    canonical: "https://kaizer.page/idle-clicker",
  },
  openGraph: {
    title: "Idle Clicker (Capitalist) - Free Online Tool",
    description: "A terrifyingly addictive idle game where you click a cookie, buy grandmas, and build an industrial clicking empire.",
    url: "https://kaizer.page/idle-clicker",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Idle Clicker (Capitalist) - Free Online Tool",
    description: "A terrifyingly addictive idle game where you click a cookie, buy grandmas, and build an industrial clicking empire.",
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
  "name": "Idle Clicker (Capitalist)",
  "url": "https://kaizer.page/idle-clicker",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "A terrifyingly addictive idle game where you click a cookie, buy grandmas, and build an industrial clicking empire.",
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
