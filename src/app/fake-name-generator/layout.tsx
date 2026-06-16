import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fake Name Generator - Random Identity Creator",
  description: "Free online Fake Name Generator. Instantly generate completely random, realistic fake identities including name, age, gender, and profession.",
  keywords: [
    "fake name generator",
    "random identity",
    "fake person generator",
    "random name generator",
    "fake profile creator"
  ],
  alternates: {
    canonical: "https://toolpilot.site/fake-name-generator",
  },
  openGraph: {
    title: "Fake Name Generator - Random Identity Creator",
    description: "Free online Fake Name Generator. Instantly generate completely random, realistic fake identities including name, age, gender, and profession.",
    url: "https://toolpilot.site/fake-name-generator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fake Name Generator - Random Identity Creator",
    description: "Free online Fake Name Generator. Instantly generate completely random, realistic fake identities including name, age, gender, and profession.",
  }
};

export default function FakeNameGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Fake Name Generator",
    "url": "https://toolpilot.site/fake-name-generator",
    "applicationCategory": "EntertainmentApplication",
    "operatingSystem": "All",
    "description": "Free online Fake Name Generator. Instantly generate completely random, realistic fake identities including name, age, gender, and profession.",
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
