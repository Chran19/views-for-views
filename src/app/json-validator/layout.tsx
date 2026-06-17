import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON Validator - Check & Format JSON Online | Kaizer",
  description: "Free online JSON Validator. Instantly check JSON syntax, find exact error locations, and format your JSON data. Secure, fast, client-side processing.",
  keywords: [
    "json validator",
    "json checker",
    "validate json online",
    "check json syntax",
    "json formatter",
    "json error finder"
  ],
  alternates: {
    canonical: "https://kaizer.page/json-validator",
  },
  openGraph: {
    title: "JSON Validator - Check & Format JSON Online | Kaizer",
    description: "Free online JSON Validator. Instantly check JSON syntax, find exact error locations, and format your JSON data. Secure, fast, client-side processing.",
    url: "https://kaizer.page/json-validator",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "JSON Validator - Check & Format JSON Online | Kaizer",
    description: "Free online JSON Validator. Instantly check JSON syntax, find exact error locations, and format your JSON data. Secure, fast, client-side processing.",
  }
};

export default function JsonValidatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "JSON Validator",
    "url": "https://kaizer.page/json-validator",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online JSON Validator. Instantly check JSON syntax, find exact error locations, and format your JSON data. Secure, fast, client-side processing.",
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
