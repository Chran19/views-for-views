import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Password Generator - Free Secure Tool",
  description: "Generate strong, secure passwords instantly. Customizable length, character types, and bulk generation. Uses cryptographic randomness. Free, no signup.",
  keywords: [
    "password generator",
    "random password",
    "secure password",
    "strong password generator",
  ],
  alternates: {
    canonical: "https://toolpilot.site/password-generator",
  },
  openGraph: {
    title: "Password Generator - Free Secure Tool",
    description: "Generate strong, secure passwords instantly. Customizable length, character types, and bulk generation. Uses cryptographic randomness. Free, no signup.",
    url: "https://toolpilot.site/password-generator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Password Generator - Free Secure Tool",
    description: "Generate strong, secure passwords instantly. Customizable length, character types, and bulk generation. Uses cryptographic randomness. Free, no signup.",
  }
};

export default function PasswordGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Password Generator",
    "url": "https://toolpilot.site/password-generator",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Generate strong, secure passwords instantly. Customizable length, character types, and bulk generation. Uses cryptographic randomness. Free, no signup.",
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
