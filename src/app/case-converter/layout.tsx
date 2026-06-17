import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Text Case Converter - UPPERCASE & lowercase | Kaizer",
  description: "Convert text instantly to UPPERCASE, lowercase, Title Case, camelCase, snake_case, and more. Free online tool with live character count.",
  keywords: ["text case converter", "online case converter", "change text case", "uppercase to lowercase", "title case converter", "camelcase converter"],
  alternates: {
    canonical: "https://kaizer.page/case-converter",
  },
  openGraph: {
    title: "Text Case Converter - UPPERCASE & lowercase | Kaizer",
    description: "Convert text instantly to UPPERCASE, lowercase, Title Case, camelCase, snake_case, and more. Free online tool with live character count.",
    url: "https://kaizer.page/case-converter",
    type: "website",
    siteName: "Kaizer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Text Case Converter - UPPERCASE & lowercase | Kaizer",
    description: "Convert text instantly to UPPERCASE, lowercase, Title Case, camelCase, snake_case, and more. Free online tool with live character count.",
  }
};

export default function CaseConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Text Case Converter",
    "url": "https://kaizer.page/case-converter",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "description": "Convert text instantly to UPPERCASE, lowercase, Title Case, camelCase, snake_case, and more. Free online tool with live character count.",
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
