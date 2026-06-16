import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dice Roller - Roll Virtual 3D Dice Online",
  description: "Free online virtual dice roller. Roll anywhere from 1 to 6 dice simultaneously with beautiful animations and instant total sum calculations.",
  keywords: [
    "dice roller",
    "roll a die",
    "virtual dice",
    "random dice generator",
    "d6 roller online"
  ],
  alternates: {
    canonical: "https://toolpilot.site/dice-roller",
  },
  openGraph: {
    title: "Dice Roller - Roll Virtual 3D Dice Online",
    description: "Free online virtual dice roller. Roll anywhere from 1 to 6 dice simultaneously with beautiful animations and instant total sum calculations.",
    url: "https://toolpilot.site/dice-roller",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dice Roller - Roll Virtual 3D Dice Online",
    description: "Free online virtual dice roller. Roll anywhere from 1 to 6 dice simultaneously with beautiful animations and instant total sum calculations.",
  }
};

export default function DiceRollerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Dice Roller",
    "url": "https://toolpilot.site/dice-roller",
    "applicationCategory": "EntertainmentApplication",
    "operatingSystem": "All",
    "description": "Free online virtual dice roller. Roll anywhere from 1 to 6 dice simultaneously with beautiful animations and instant total sum calculations.",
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
