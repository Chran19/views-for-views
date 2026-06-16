import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HTML Encoder & Decoder - Escape HTML Entities Online",
  description: "Free online HTML encoder and decoder. Instantly escape dangerous characters to prevent XSS attacks, or decode HTML entities back to raw text.",
  keywords: [
    "html encoder",
    "html decoder",
    "encode html entities",
    "xss prevent",
    "html escape",
    "decode html"
  ],
  alternates: {
    canonical: "https://toolpilot.site/html-encoder",
  },
  openGraph: {
    title: "HTML Encoder & Decoder - Escape HTML Entities Online",
    description: "Free online HTML encoder and decoder. Instantly escape dangerous characters to prevent XSS attacks, or decode HTML entities back to raw text.",
    url: "https://toolpilot.site/html-encoder",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "HTML Encoder & Decoder - Escape HTML Entities Online",
    description: "Free online HTML encoder and decoder. Instantly escape dangerous characters to prevent XSS attacks, or decode HTML entities back to raw text.",
  }
};

export default function HtmlEncoderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "HTML Encoder / Decoder",
    "url": "https://toolpilot.site/html-encoder",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online HTML encoder and decoder. Instantly escape dangerous characters to prevent XSS attacks, or decode HTML entities back to raw text.",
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
