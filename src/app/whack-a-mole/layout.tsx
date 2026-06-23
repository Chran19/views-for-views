import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Whack-a-Mole - Free Online Tool",
  description: "Test your reflexes! Click the moles as they pop up before the time runs out.",
  keywords: ["whack","mole","click","reaction","arcade","game"],
  alternates: {
    canonical: "https://kaizer.page/whack-a-mole",
  },
  openGraph: {
    title: "Whack-a-Mole - Free Online Tool",
    description: "Test your reflexes! Click the moles as they pop up before the time runs out.",
    url: "https://kaizer.page/whack-a-mole",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Whack-a-Mole - Free Online Tool",
    description: "Test your reflexes! Click the moles as they pop up before the time runs out.",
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
  "name": "Whack-a-Mole",
  "url": "https://kaizer.page/whack-a-mole",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Test your reflexes! Click the moles as they pop up before the time runs out.",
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
