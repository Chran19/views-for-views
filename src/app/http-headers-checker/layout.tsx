import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HTTP Headers Checker - Analyze Server Responses",
  description: "Inspect the HTTP response headers returned by a web server. Check redirects, content types, server details, and security headers instantly.",
  keywords: [
    "http headers",
    "response headers",
    "check redirects",
    "server headers",
    "http status code"
  ],
  alternates: {
    canonical: "https://toolpilot.site/http-headers-checker",
  },
  openGraph: {
    title: "HTTP Headers Checker - Analyze Server Responses",
    description: "Inspect the HTTP response headers returned by a web server. Check redirects, content types, server details, and security headers instantly.",
    url: "https://toolpilot.site/http-headers-checker",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "HTTP Headers Checker - Analyze Server Responses",
    description: "Inspect the HTTP response headers returned by a web server. Check redirects, content types, server details, and security headers instantly.",
  }
};

export default function HttpHeadersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "HTTP Headers Checker",
    "url": "https://toolpilot.site/http-headers-checker",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Inspect the HTTP response headers returned by a web server. Check redirects, content types, server details, and security headers instantly.",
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
