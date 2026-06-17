import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "URL Redirect Checker - Trace Redirect Chains",
  description: "Trace the path of a redirected URL to see all hops and status codes along the way. Useful for SEO and debugging.",
  keywords: [
    "url redirect",
    "redirect checker",
    "301 redirect",
    "trace url",
    "seo redirect"
  ],
  alternates: {
    canonical: "https://toolpilot.site/url-redirect-checker",
  },
  openGraph: {
    title: "URL Redirect Checker - Trace Redirect Chains",
    description: "Trace the path of a redirected URL to see all hops and status codes along the way. Useful for SEO and debugging.",
    url: "https://toolpilot.site/url-redirect-checker",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "URL Redirect Checker - Trace Redirect Chains",
    description: "Trace the path of a redirected URL to see all hops and status codes along the way. Useful for SEO and debugging.",
  }
};

export default function UrlRedirectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "URL Redirect Checker",
    "url": "https://toolpilot.site/url-redirect-checker",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Trace the path of a redirected URL to see all hops and status codes along the way. Useful for SEO and debugging.",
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
