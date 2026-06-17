import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SQL Formatter - Beautify SQL Queries Online",
  description: "Beautify and format messy SQL queries instantly. Add syntax highlighting and proper indentation to your database scripts. Free and secure.",
  keywords: [
    "sql formatter",
    "format sql",
    "beautify sql",
    "sql syntax",
    "sql pretty print"
  ],
  alternates: {
    canonical: "https://toolpilot.site/sql-formatter",
  },
  openGraph: {
    title: "SQL Formatter - Beautify SQL Queries Online",
    description: "Beautify and format messy SQL queries instantly. Add syntax highlighting and proper indentation to your database scripts. Free and secure.",
    url: "https://toolpilot.site/sql-formatter",
    type: "website",
    siteName: "ToolPilot",
  },
  twitter: {
    card: "summary_large_image",
    title: "SQL Formatter - Beautify SQL Queries Online",
    description: "Beautify and format messy SQL queries instantly. Add syntax highlighting and proper indentation to your database scripts. Free and secure.",
  }
};

export default function SqlFormatterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "SQL Formatter",
    "url": "https://toolpilot.site/sql-formatter",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "All",
    "description": "Beautify and format messy SQL queries instantly. Add syntax highlighting and proper indentation to your database scripts. Free and secure.",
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
