import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "URL Redirect Checker - Trace Redirect Chains | Kaizer",
  description: "Trace the path of a redirected URL to see all hops and status codes along the way. Useful for SEO and debugging.",
  keywords: [
    "url redirect",
    "redirect checker",
    "301 redirect",
    "trace url",
    "seo redirect"
  ],
  alternates: {
    canonical: "https://kaizer.page/url-redirect-checker",
  },
  openGraph: {
    title: "URL Redirect Checker - Trace Redirect Chains | Kaizer",
    description: "Trace the path of a redirected URL to see all hops and status codes along the way. Useful for SEO and debugging.",
    url: "https://kaizer.page/url-redirect-checker",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "URL Redirect Checker - Trace Redirect Chains | Kaizer",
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
    "url": "https://kaizer.page/url-redirect-checker",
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
