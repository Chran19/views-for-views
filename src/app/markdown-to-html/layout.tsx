import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Markdown to HTML Converter - Free Online Developer Tool | Kaizer",
  description: "Convert Markdown syntax into clean HTML code instantly. Preview the formatted output live as you type. Secure, fast, and completely free.",
  keywords: [
    "markdown to html",
    "markdown converter",
    "parse markdown",
    "generate html",
    "md to html"
  ],
  alternates: {
    canonical: "https://kaizer.page/markdown-to-html",
  },
  openGraph: {
    title: "Markdown to HTML Converter - Free Online Developer Tool | Kaizer",
    description: "Convert Markdown syntax into clean HTML code instantly. Preview the formatted output live as you type. Secure, fast, and completely free.",
    url: "https://kaizer.page/markdown-to-html",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Markdown to HTML Converter - Free Online Developer Tool | Kaizer",
    description: "Convert Markdown syntax into clean HTML code instantly. Preview the formatted output live as you type. Secure, fast, and completely free.",
  }
};

export default function MarkdownToHtmlLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Markdown to HTML Converter",
    "url": "https://kaizer.page/markdown-to-html",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Convert Markdown syntax into clean HTML code instantly. Preview the formatted output live as you type. Secure, fast, and completely free.",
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
