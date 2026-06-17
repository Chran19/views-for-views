import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JavaScript Minifier - Compress JS Code Online | Kaizer",
  description: "Free online JS Minifier. Instantly compress your JavaScript code by removing comments and whitespace to optimize your scripts for faster website performance.",
  keywords: [
    "js minifier",
    "compress javascript",
    "javascript minifier",
    "minify js online",
    "reduce js size"
  ],
  alternates: {
    canonical: "https://kaizer.page/js-minifier",
  },
  openGraph: {
    title: "JavaScript Minifier - Compress JS Code Online | Kaizer",
    description: "Free online JS Minifier. Instantly compress your JavaScript code by removing comments and whitespace to optimize your scripts for faster website performance.",
    url: "https://kaizer.page/js-minifier",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "JavaScript Minifier - Compress JS Code Online | Kaizer",
    description: "Free online JS Minifier. Instantly compress your JavaScript code by removing comments and whitespace to optimize your scripts for faster website performance.",
  }
};

export default function JsMinifierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "JS Minifier",
    "url": "https://kaizer.page/js-minifier",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online JS Minifier. Instantly compress your JavaScript code by removing comments and whitespace to optimize your scripts for faster website performance.",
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
