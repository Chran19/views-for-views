import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RSA Key Pair Generator - Generate Public & Private Keys | Kaizer",
  description: "Generate secure RSA public and private key pairs instantly in your browser. Supports 1024, 2048, and 4096-bit keys for encryption and SSH authentication.",
  keywords: [
    "rsa generator",
    "rsa keys",
    "ssh key generator",
    "public key",
    "private key"
  ],
  alternates: {
    canonical: "https://kaizer.page/rsa-key-generator",
  },
  openGraph: {
    title: "RSA Key Pair Generator - Generate Public & Private Keys | Kaizer",
    description: "Generate secure RSA public and private key pairs instantly in your browser. Supports 1024, 2048, and 4096-bit keys for encryption and SSH authentication.",
    url: "https://kaizer.page/rsa-key-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "RSA Key Pair Generator - Generate Public & Private Keys | Kaizer",
    description: "Generate secure RSA public and private key pairs instantly in your browser. Supports 1024, 2048, and 4096-bit keys for encryption and SSH authentication.",
  }
};

export default function RsaGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "RSA Key Pair Generator",
    "url": "https://kaizer.page/rsa-key-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Generate secure RSA public and private key pairs instantly in your browser. Supports 1024, 2048, and 4096-bit keys for encryption and SSH authentication.",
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
