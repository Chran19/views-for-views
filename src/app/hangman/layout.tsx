import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hangman Hero - Interactive Anime & Cyber Guessing Game",
  description: "Play Hangman Hero! Choose between Anime Ninja, Cyber Mecha, and Astro Balloonist themes. Guess the word before time runs out in this rich interactive puzzle game.",
  keywords: ["hangman","word","guess","puzzle","game","anime","ninja","mecha","astronaut","interactive","hero"],
  alternates: {
    canonical: "https://kaizer.page/hangman",
  },
  openGraph: {
    title: "Hangman Hero - Interactive Anime & Cyber Guessing Game",
    description: "Play Hangman Hero! Choose between Anime Ninja, Cyber Mecha, and Astro Balloonist themes. Guess the word before time runs out in this rich interactive puzzle game.",
    url: "https://kaizer.page/hangman",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hangman Hero - Interactive Anime & Cyber Guessing Game",
    description: "Play Hangman Hero! Choose between Anime Ninja, Cyber Mecha, and Astro Balloonist themes. Guess the word before time runs out in this rich interactive puzzle game.",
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
  "name": "Hangman Hero",
  "url": "https://kaizer.page/hangman",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Play Hangman Hero! Choose between Anime Ninja, Cyber Mecha, and Astro Balloonist themes. Guess the word before time runs out in this rich interactive puzzle game.",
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
