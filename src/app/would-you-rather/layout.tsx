import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Would You Rather? - Play the Game Online | Kaizer",
  description: "Play the classic 'Would You Rather' game online. Over 50 fun, crazy, and difficult scenarios to choose from. See what other people voted!",
  keywords: [
    "would you rather",
    "would you rather game",
    "hard questions",
    "fun game online",
    "this or that"
  ],
  alternates: {
    canonical: "https://kaizer.page/would-you-rather",
  },
  openGraph: {
    title: "Would You Rather? - Play the Game Online | Kaizer",
    description: "Play the classic 'Would You Rather' game online. Over 50 fun, crazy, and difficult scenarios to choose from. See what other people voted!",
    url: "https://kaizer.page/would-you-rather",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Would You Rather? - Play the Game Online | Kaizer",
    description: "Play the classic 'Would You Rather' game online. Over 50 fun, crazy, and difficult scenarios to choose from. See what other people voted!",
  }
};

export default function WouldYouRatherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Would You Rather Game",
    "url": "https://kaizer.page/would-you-rather",
    "applicationCategory": "EntertainmentApplication",
    "operatingSystem": "All",
    "description": "Play the classic 'Would You Rather' game online. Over 50 fun, crazy, and difficult scenarios to choose from. See what other people voted!",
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
