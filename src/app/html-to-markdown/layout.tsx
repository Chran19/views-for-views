import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HTML to Markdown Converter - Free Online Developer Tool | Kaizer",
  description: "Convert HTML markup back into clean, readable Markdown syntax. Useful for migrating content to modern static site generators. Free and secure.",
  keywords: [
    "html to markdown",
    "html converter",
    "generate markdown",
    "parse html",
    "turndown"
  ],
  alternates: {
    canonical: "https://kaizer.page/html-to-markdown",
  },
  openGraph: {
    title: "HTML to Markdown Converter - Free Online Developer Tool | Kaizer",
    description: "Convert HTML markup back into clean, readable Markdown syntax. Useful for migrating content to modern static site generators. Free and secure.",
    url: "https://kaizer.page/html-to-markdown",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "HTML to Markdown Converter - Free Online Developer Tool | Kaizer",
    description: "Convert HTML markup back into clean, readable Markdown syntax. Useful for migrating content to modern static site generators. Free and secure.",
  }
};

export default function HtmlToMarkdownLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "HTML to Markdown Converter",
    "url": "https://kaizer.page/html-to-markdown",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Convert HTML markup back into clean, readable Markdown syntax. Useful for migrating content to modern static site generators. Free and secure.",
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
