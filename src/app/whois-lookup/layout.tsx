import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "WHOIS Domain Lookup - Check Domain Registration Info | Kaizer",
  description: "Find out who owns a domain name, registration details, expiration dates, and nameservers. Free WHOIS lookup tool.",
  keywords: [
    "whois",
    "domain lookup",
    "domain owner",
    "registration info",
    "domain expiration"
  ],
  alternates: {
    canonical: "https://kaizer.page/whois-lookup",
  },
  openGraph: {
    title: "WHOIS Domain Lookup - Check Domain Registration Info | Kaizer",
    description: "Find out who owns a domain name, registration details, expiration dates, and nameservers. Free WHOIS lookup tool.",
    url: "https://kaizer.page/whois-lookup",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "WHOIS Domain Lookup - Check Domain Registration Info | Kaizer",
    description: "Find out who owns a domain name, registration details, expiration dates, and nameservers. Free WHOIS lookup tool.",
  }
};

export default function WhoisLookupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "WHOIS Domain Lookup",
    "url": "https://kaizer.page/whois-lookup",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Find out who owns a domain name, registration details, expiration dates, and nameservers. Free WHOIS lookup tool.",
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
