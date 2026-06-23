import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trivia Quiz - Free Online Tool",
  description: "Test your general knowledge with a fast-paced trivia quiz.",
  keywords: ["trivia","quiz","knowledge","questions","game"],
  alternates: {
    canonical: "https://kaizer.page/trivia-quiz",
  },
  openGraph: {
    title: "Trivia Quiz - Free Online Tool",
    description: "Test your general knowledge with a fast-paced trivia quiz.",
    url: "https://kaizer.page/trivia-quiz",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trivia Quiz - Free Online Tool",
    description: "Test your general knowledge with a fast-paced trivia quiz.",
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
  "name": "Trivia Quiz",
  "url": "https://kaizer.page/trivia-quiz",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Test your general knowledge with a fast-paced trivia quiz.",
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
