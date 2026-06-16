import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Random Picker Wheel - Spin to Pick a Name Online",
  description: "Free online random picker. Paste a list of names or items and spin the wheel to randomly select a winner. Perfect for giveaways, teachers, and deciding what to eat.",
  keywords: [
    "random picker",
    "spin the wheel",
    "name picker wheel",
    "random name generator",
    "giveaway winner picker",
    "random choice generator"
  ],
  alternates: {
    canonical: "https://toolpilot.site/random-picker",
  },
  openGraph: {
    title: "Random Picker Wheel - Spin to Pick a Name Online",
    description: "Free online random picker. Paste a list of names or items and spin the wheel to randomly select a winner. Perfect for giveaways, teachers, and deciding what to eat.",
    url: "https://toolpilot.site/random-picker",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Random Picker Wheel - Spin to Pick a Name Online",
    description: "Free online random picker. Paste a list of names or items and spin the wheel to randomly select a winner. Perfect for giveaways, teachers, and deciding what to eat.",
  }
};

export default function RandomPickerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Random Picker Wheel",
    "url": "https://toolpilot.site/random-picker",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Free online random picker. Paste a list of names or items and spin the wheel to randomly select a winner. Perfect for giveaways, teachers, and deciding what to eat.",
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
