import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hash Generator - Create MD5, SHA-1, SHA-256 Hashes Online | Kaizer",
  description: "Free online hash generator. Instantly encrypt and convert your text into MD5, SHA-1, SHA-256, and SHA-512 hashes. 100% secure client-side hashing.",
  keywords: [
    "hash generator",
    "md5 hash generator",
    "sha256 generator",
    "sha1 converter",
    "online hash calculator",
    "text to hash online"
  ],
  alternates: {
    canonical: "https://kaizer.page/hash-generator",
  },
  openGraph: {
    title: "Hash Generator - Create MD5, SHA-1, SHA-256 Hashes Online | Kaizer",
    description: "Free online hash generator. Instantly encrypt and convert your text into MD5, SHA-1, SHA-256, and SHA-512 hashes. 100% secure client-side hashing.",
    url: "https://kaizer.page/hash-generator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hash Generator - Create MD5, SHA-1, SHA-256 Hashes Online | Kaizer",
    description: "Free online hash generator. Instantly encrypt and convert your text into MD5, SHA-1, SHA-256, and SHA-512 hashes. 100% secure client-side hashing.",
  }
};

export default function HashGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Hash Generator",
    "url": "https://kaizer.page/hash-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online hash generator. Instantly encrypt and convert your text into MD5, SHA-1, SHA-256, and SHA-512 hashes. 100% secure client-side hashing.",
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
