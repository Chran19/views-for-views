import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "IP Address Lookup - Trace Any IP Location | Kaizer",
  description: "Find out your public IP address and trace the geographical location, ISP, and network details of any IPv4 or IPv6 address instantly.",
  keywords: [
    "ip lookup",
    "what is my ip",
    "ip location",
    "trace ip",
    "ip locator"
  ],
  alternates: {
    canonical: "https://kaizer.page/ip-lookup",
  },
  openGraph: {
    title: "IP Address Lookup - Trace Any IP Location | Kaizer",
    description: "Find out your public IP address and trace the geographical location, ISP, and network details of any IPv4 or IPv6 address instantly.",
    url: "https://kaizer.page/ip-lookup",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "IP Address Lookup - Trace Any IP Location | Kaizer",
    description: "Find out your public IP address and trace the geographical location, ISP, and network details of any IPv4 or IPv6 address instantly.",
  }
};

export default function IpLookupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "IP Address Lookup",
    "url": "https://kaizer.page/ip-lookup",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Find out your public IP address and trace the geographical location, ISP, and network details of any IPv4 or IPv6 address instantly.",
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
