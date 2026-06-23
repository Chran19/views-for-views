import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Typing Speed Test - Free Online Tool",
  description: "Test your typing speed with an ultra-minimalist, Monkeytype-inspired interface. Includes WPM, accuracy, and detailed charts.",
  keywords: ["typing test","typing speed","wpm test","typing game"],
  alternates: {
    canonical: "https://kaizer.page/typing-speed-test",
  },
  openGraph: {
    title: "Typing Speed Test - Free Online Tool",
    description: "Test your typing speed with an ultra-minimalist, Monkeytype-inspired interface. Includes WPM, accuracy, and detailed charts.",
    url: "https://kaizer.page/typing-speed-test",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Typing Speed Test - Free Online Tool",
    description: "Test your typing speed with an ultra-minimalist, Monkeytype-inspired interface. Includes WPM, accuracy, and detailed charts.",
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
  "name": "Typing Speed Test",
  "url": "https://kaizer.page/typing-speed-test",
  "applicationCategory": "GameApplication",
  "operatingSystem": "All",
  "description": "Test your typing speed with an ultra-minimalist, Monkeytype-inspired interface. Includes WPM, accuracy, and detailed charts.",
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
