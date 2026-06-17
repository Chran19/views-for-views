import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CSS Minifier - Compress CSS Code Online | Kaizer",
  description: "Free online CSS Minifier. Instantly compress your CSS code by removing comments and whitespace to improve your website's load speed and SEO.",
  keywords: [
    "css minifier",
    "compress css",
    "css compressor",
    "minify css online",
    "reduce css size"
  ],
  alternates: {
    canonical: "https://kaizer.page/css-minifier",
  },
  openGraph: {
    title: "CSS Minifier - Compress CSS Code Online | Kaizer",
    description: "Free online CSS Minifier. Instantly compress your CSS code by removing comments and whitespace to improve your website's load speed and SEO.",
    url: "https://kaizer.page/css-minifier",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "CSS Minifier - Compress CSS Code Online | Kaizer",
    description: "Free online CSS Minifier. Instantly compress your CSS code by removing comments and whitespace to improve your website's load speed and SEO.",
  }
};

export default function CssMinifierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "CSS Minifier",
    "url": "https://kaizer.page/css-minifier",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Free online CSS Minifier. Instantly compress your CSS code by removing comments and whitespace to improve your website's load speed and SEO.",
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
