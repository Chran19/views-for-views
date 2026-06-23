import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tic-Tac-Toe - Free Online Tool",
  description: "Play the classic Tic-Tac-Toe game. Challenge a friend locally or test your skills against our Unbeatable AI.",
  keywords: ["tic tac toe","game","minimax","noughts and crosses"],
  alternates: {
    canonical: "https://kaizer.page/tic-tac-toe",
  },
  openGraph: {
    title: "Tic-Tac-Toe - Free Online Tool",
    description: "Play the classic Tic-Tac-Toe game. Challenge a friend locally or test your skills against our Unbeatable AI.",
    url: "https://kaizer.page/tic-tac-toe",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tic-Tac-Toe - Free Online Tool",
    description: "Play the classic Tic-Tac-Toe game. Challenge a friend locally or test your skills against our Unbeatable AI.",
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
  "name": "Tic-Tac-Toe",
  "url": "https://kaizer.page/tic-tac-toe",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Play the classic Tic-Tac-Toe game. Challenge a friend locally or test your skills against our Unbeatable AI.",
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
