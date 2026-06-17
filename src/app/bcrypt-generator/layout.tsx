import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bcrypt Password Hash Generator - Free Online Security Tool",
  description: "Generate and verify Bcrypt password hashes securely directly in your browser. Perfect for testing authentication systems and database seeding.",
  keywords: [
    "bcrypt generator",
    "password hash",
    "bcrypt checker",
    "hash password online",
    "security tools"
  ],
  alternates: {
    canonical: "https://toolpilot.site/bcrypt-generator",
  },
  openGraph: {
    title: "Bcrypt Password Hash Generator - Free Online Security Tool",
    description: "Generate and verify Bcrypt password hashes securely directly in your browser. Perfect for testing authentication systems and database seeding.",
    url: "https://toolpilot.site/bcrypt-generator",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bcrypt Password Hash Generator - Free Online Security Tool",
    description: "Generate and verify Bcrypt password hashes securely directly in your browser. Perfect for testing authentication systems and database seeding.",
  }
};

export default function BcryptGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Bcrypt Hash Generator",
    "url": "https://toolpilot.site/bcrypt-generator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Generate and verify Bcrypt password hashes securely directly in your browser. Perfect for testing authentication systems and database seeding.",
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
