import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hangman - Free Online Tool",
  description: "Guess the hidden word letter by letter. Don't make too many mistakes or the man gets hung!",
  keywords: ["hangman","word","guess","puzzle","game"],
  alternates: {
    canonical: "https://kaizer.page/hangman",
  },
  openGraph: {
    title: "Hangman - Free Online Tool",
    description: "Guess the hidden word letter by letter. Don't make too many mistakes or the man gets hung!",
    url: "https://kaizer.page/hangman",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hangman - Free Online Tool",
    description: "Guess the hidden word letter by letter. Don't make too many mistakes or the man gets hung!",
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
  "name": "Hangman",
  "url": "https://kaizer.page/hangman",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Guess the hidden word letter by letter. Don't make too many mistakes or the man gets hung!",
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
