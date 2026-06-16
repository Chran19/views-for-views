import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JWT Decoder - Decode JSON Web Tokens Online",
  description: "Free online JWT Decoder. Instantly decode and inspect the Header and Payload of your JSON Web Tokens securely directly in your browser. 100% private.",
  keywords: [
    "jwt decoder",
    "decode jwt",
    "json web token",
    "jwt viewer",
    "jwt tool",
    "parse jwt"
  ],
  alternates: {
    canonical: "https://toolpilot.site/jwt-decoder",
  },
  openGraph: {
    title: "JWT Decoder - Decode JSON Web Tokens Online",
    description: "Free online JWT Decoder. Instantly decode and inspect the Header and Payload of your JSON Web Tokens securely directly in your browser. 100% private.",
    url: "https://toolpilot.site/jwt-decoder",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "JWT Decoder - Decode JSON Web Tokens Online",
    description: "Free online JWT Decoder. Instantly decode and inspect the Header and Payload of your JSON Web Tokens securely directly in your browser. 100% private.",
  }
};

export default function JwtDecoderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "JWT Decoder",
    "url": "https://toolpilot.site/jwt-decoder",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online JWT Decoder. Instantly decode and inspect the Header and Payload of your JSON Web Tokens securely directly in your browser. 100% private.",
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
