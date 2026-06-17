import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SSL Certificate Checker - Verify HTTPS Security",
  description: "Verify the installation and validity of an SSL certificate. Check expiration dates, issuer details, and encryption strength.",
  keywords: [
    "ssl checker",
    "tls certificate",
    "https check",
    "certificate expiration",
    "ssl verify"
  ],
  alternates: {
    canonical: "https://toolpilot.site/ssl-checker",
  },
  openGraph: {
    title: "SSL Certificate Checker - Verify HTTPS Security",
    description: "Verify the installation and validity of an SSL certificate. Check expiration dates, issuer details, and encryption strength.",
    url: "https://toolpilot.site/ssl-checker",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "SSL Certificate Checker - Verify HTTPS Security",
    description: "Verify the installation and validity of an SSL certificate. Check expiration dates, issuer details, and encryption strength.",
  }
};

export default function SslCheckerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "SSL Certificate Checker",
    "url": "https://toolpilot.site/ssl-checker",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Verify the installation and validity of an SSL certificate. Check expiration dates, issuer details, and encryption strength.",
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
