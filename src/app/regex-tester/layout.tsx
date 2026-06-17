import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Regex Tester - Test & Debug Regular Expressions Online | Kaizer",
  description: "Free online Regex tester. Test, debug, and learn Regular Expressions (RegEx) in real-time with instant match highlighting. 100% client-side and secure.",
  keywords: [
    "regex tester",
    "regular expression online",
    "regex matcher",
    "regex debug",
    "regex playground"
  ],
  alternates: {
    canonical: "https://kaizer.page/regex-tester",
  },
  openGraph: {
    title: "Regex Tester - Test & Debug Regular Expressions Online | Kaizer",
    description: "Free online Regex tester. Test, debug, and learn Regular Expressions (RegEx) in real-time with instant match highlighting. 100% client-side and secure.",
    url: "https://kaizer.page/regex-tester",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Regex Tester - Test & Debug Regular Expressions Online | Kaizer",
    description: "Free online Regex tester. Test, debug, and learn Regular Expressions (RegEx) in real-time with instant match highlighting. 100% client-side and secure.",
  }
};

export default function RegexTesterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Regex Tester",
    "url": "https://kaizer.page/regex-tester",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online Regex tester. Test, debug, and learn Regular Expressions (RegEx) in real-time with instant match highlighting. 100% client-side and secure.",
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
