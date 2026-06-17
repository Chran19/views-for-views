import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Google Fonts Pairing - Typography Combinations",
  description: "Preview perfect typography combinations from Google Fonts. Compare headings and body text pairings visually to find the best fonts for your website.",
  keywords: [
    "font pairing",
    "google fonts",
    "typography",
    "font combinations",
    "web fonts"
  ],
  alternates: {
    canonical: "https://toolpilot.site/google-fonts-pairing",
  },
  openGraph: {
    title: "Google Fonts Pairing - Typography Combinations",
    description: "Preview perfect typography combinations from Google Fonts. Compare headings and body text pairings visually to find the best fonts for your website.",
    url: "https://toolpilot.site/google-fonts-pairing",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Google Fonts Pairing - Typography Combinations",
    description: "Preview perfect typography combinations from Google Fonts. Compare headings and body text pairings visually to find the best fonts for your website.",
  }
};

export default function GoogleFontsPairingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Google Fonts Pairing",
    "url": "https://toolpilot.site/google-fonts-pairing",
    "applicationCategory": "DesignApplication",
    "operatingSystem": "All",
    "description": "Preview perfect typography combinations from Google Fonts. Compare headings and body text pairings visually to find the best fonts for your website.",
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
